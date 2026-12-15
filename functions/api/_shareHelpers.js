/**
 * Share link helpers:
 * - Short 8-character opaque IDs stored in Cloudflare KV (env.SHARE_LINKS) with native TTL expiry.
 * - Backward-compatible HMAC-SHA256 signed token verification fallback.
 * - Project-to-Kobo-asset allowlist so share-mode proxy requests can only fetch that project's data.
 */

export const ALLOWED_PROJECT_IDS = ['akrsp', 'cfi', 'swayampurna_goa', 'agnat_c3'];
export const ALLOWED_TABS = ['both', 'surveyor', 'villages'];

// Maps each project to the Kobo asset UIDs it is permitted to fetch via /api/proxy-fetch in share mode
export const PROJECT_KOBO_ASSETS = {
  akrsp: ['a9r723sH7QLnZtPkPjZQNe', 'aC78hLMhpR5vcNivF4MDjf'],
  cfi: ['aFYRkB6AeqgWdtW4bDeiQY'],
  swayampurna_goa: ['athpjqC54XQxa3vpy2T43D'],
  agnat_c3: [],
};

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SHORT_ID_RE = /^[a-z0-9]{6,16}$/;
const SHORT_ID_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';
const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function generateShortId(length = 8) {
  const bytes = new Uint8Array(length);
  globalThis.crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += SHORT_ID_ALPHABET[bytes[i] % SHORT_ID_ALPHABET.length];
  }
  return out;
}

export function isUrlAllowedForProject(urlString, projectId) {
  const allowedUids = PROJECT_KOBO_ASSETS[projectId];
  if (!Array.isArray(allowedUids) || allowedUids.length === 0) return false;
  try {
    const parsed = new URL(urlString);
    if (!parsed.hostname.includes('kobotoolbox.org') && !parsed.hostname.includes('kobo')) {
      return false;
    }
    const match = parsed.pathname.match(/\/api\/v2\/assets\/([A-Za-z0-9]+)\/data\/?/i);
    if (!match) return false;
    return allowedUids.includes(match[1]);
  } catch {
    return false;
  }
}

function bytesToBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(str) {
  if (typeof str !== 'string' || !/^[A-Za-z0-9_-]+$/.test(str)) {
    throw new Error('Invalid base64url encoding');
  }
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (str.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function getHmacKey(secretInput) {
  const rawSecret = String(secretInput || '').trim() || 'ikaai-local-dev-share-secret';
  const keyMaterial = await globalThis.crypto.subtle.digest(
    'SHA-256',
    encoder.encode(`${rawSecret}:ikaai-surveyor-share-v1`)
  );
  return globalThis.crypto.subtle.importKey(
    'raw',
    keyMaterial,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

export function resolveShareSecret(env) {
  return (
    (env?.SHARE_SECRET && String(env.SHARE_SECRET).trim()) ||
    (env?.KOBO_TOKEN && String(env.KOBO_TOKEN).trim()) ||
    ''
  );
}

function sanitizeShortText(value, maxLen = 100) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeDate(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  return DATE_RE.test(trimmed) ? trimmed : '';
}

export function normalizeShareInput(body = {}) {
  const projectId = sanitizeShortText(body.projectId, 40);
  if (!ALLOWED_PROJECT_IDS.includes(projectId)) {
    throw new Error('Invalid project selected.');
  }

  const tabs = ALLOWED_TABS.includes(body.tabs) ? body.tabs : 'both';
  const state = sanitizeShortText(body.state, 80);
  const district = sanitizeShortText(body.district, 100);
  const startDate = sanitizeDate(body.startDate);
  const endDate = sanitizeDate(body.endDate);
  const allowExport = body.allowExport !== false;

  let ttlSeconds = null;
  if (body.expiresInSeconds !== null && body.expiresInSeconds !== undefined && body.expiresInSeconds !== '') {
    const secs = Number(body.expiresInSeconds);
    if (!Number.isFinite(secs) || secs < 60 || secs > 3650 * 86400) {
      throw new Error('Expiry duration must be at least 1 minute and at most 10 years.');
    }
    ttlSeconds = Math.round(secs);
  } else if (body.expiresInDays !== null && body.expiresInDays !== undefined && body.expiresInDays !== '') {
    const days = Number(body.expiresInDays);
    if (!Number.isFinite(days) || days <= 0 || days > 3650) {
      throw new Error('Expiry days must be between 1 and 3650.');
    }
    ttlSeconds = Math.max(60, Math.round(days * 86400));
  }

  const exp = ttlSeconds ? Math.floor(Date.now() / 1000) + ttlSeconds : null;

  return {
    payload: {
      v: 1,
      p: projectId,
      t: tabs,
      ...(state ? { st: state } : {}),
      ...(district ? { d: district } : {}),
      ...(startDate ? { sd: startDate } : {}),
      ...(endDate ? { ed: endDate } : {}),
      ex: allowExport,
      ...(exp ? { exp } : {}),
    },
    ttlSeconds,
  };
}

export function payloadToConfig(payload) {
  return {
    projectId: payload.p,
    tabs: ALLOWED_TABS.includes(payload.t) ? payload.t : 'both',
    state: typeof payload.st === 'string' ? payload.st : '',
    district: typeof payload.d === 'string' ? payload.d : '',
    startDate: typeof payload.sd === 'string' ? payload.sd : '',
    endDate: typeof payload.ed === 'string' ? payload.ed : '',
    allowExport: payload.ex !== false,
    expiresAt: typeof payload.exp === 'number' ? new Date(payload.exp * 1000).toISOString() : null,
  };
}

/**
 * Create a short share link stored in KV (preferred), or fall back to signed token if KV is unavailable.
 */
export async function createShareLink(body, env, createdBy = '') {
  const { payload, ttlSeconds } = normalizeShareInput(body);
  const record = {
    ...payload,
    createdAt: new Date().toISOString(),
    ...(createdBy ? { createdBy } : {}),
  };

  if (env?.SHARE_LINKS && typeof env.SHARE_LINKS.put === 'function') {
    let id = generateShortId(8);
    // Avoid rare collision
    const existing = await env.SHARE_LINKS.get(id);
    if (existing) id = generateShortId(10);

    const putOptions = ttlSeconds ? { expirationTtl: ttlSeconds } : undefined;
    await env.SHARE_LINKS.put(id, JSON.stringify(record), putOptions);

    return {
      token: id,
      config: payloadToConfig(record),
    };
  }

  // Fallback for environments without KV
  const payloadB64 = bytesToBase64Url(encoder.encode(JSON.stringify(payload)));
  const key = await getHmacKey(resolveShareSecret(env));
  const sigBuf = await globalThis.crypto.subtle.sign('HMAC', key, encoder.encode(payloadB64));
  const sigB64 = bytesToBase64Url(new Uint8Array(sigBuf));

  return {
    token: `${payloadB64}.${sigB64}`,
    config: payloadToConfig(payload),
  };
}

/**
 * Verify either a short KV ID (e.g. "k7m2p9x4") or a legacy signed token ("<b64>.<sig>").
 */
export async function verifyShareLink(rawToken, env) {
  if (typeof rawToken !== 'string') {
    return { ok: false, error: 'Invalid share link.' };
  }
  const token = rawToken.trim();
  if (!token || token.length > 2048) {
    return { ok: false, error: 'Invalid share link.' };
  }

  // 1. Short KV ID path
  if (SHORT_ID_RE.test(token)) {
    if (!env?.SHARE_LINKS || typeof env.SHARE_LINKS.get !== 'function') {
      return { ok: false, error: 'Share link store is not configured.' };
    }
    const raw = await env.SHARE_LINKS.get(token);
    if (!raw) {
      return { ok: false, expired: true, error: 'This share link is invalid or has expired.' };
    }
    let payload;
    try {
      payload = JSON.parse(raw);
    } catch {
      return { ok: false, error: 'Corrupted share link record.' };
    }
    if (!payload || !ALLOWED_PROJECT_IDS.includes(payload.p)) {
      return { ok: false, error: 'Invalid share link.' };
    }
    if (typeof payload.exp === 'number' && Math.floor(Date.now() / 1000) > payload.exp) {
      return { ok: false, expired: true, error: 'This share link has expired.' };
    }
    return { ok: true, config: payloadToConfig(payload) };
  }

  // 2. Legacy HMAC-signed token fallback
  const parts = token.split('.');
  if (parts.length !== 2) {
    return { ok: false, error: 'Invalid share link format.' };
  }

  const [payloadB64, sigB64] = parts;
  let sigBytes;
  try {
    sigBytes = base64UrlToBytes(sigB64);
  } catch {
    return { ok: false, error: 'Invalid share link signature.' };
  }

  const key = await getHmacKey(resolveShareSecret(env));
  const validSig = await globalThis.crypto.subtle.verify('HMAC', key, sigBytes, encoder.encode(payloadB64));
  if (!validSig) {
    return { ok: false, error: 'This share link is invalid or has been tampered with.' };
  }

  let payload;
  try {
    payload = JSON.parse(decoder.decode(base64UrlToBytes(payloadB64)));
  } catch {
    return { ok: false, error: 'Corrupted share link payload.' };
  }

  if (!payload || payload.v !== 1 || !ALLOWED_PROJECT_IDS.includes(payload.p)) {
    return { ok: false, error: 'Unsupported or invalid share link.' };
  }

  if (typeof payload.exp === 'number' && Math.floor(Date.now() / 1000) > payload.exp) {
    return { ok: false, expired: true, error: 'This share link has expired.' };
  }

  return { ok: true, config: payloadToConfig(payload) };
}
