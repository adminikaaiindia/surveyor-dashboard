/**
 * Authentication & Session Helpers for IKAAI Surveyor Dashboard.
 * - Allowlist of Attendance Portal team emails (overridable via env.ALLOWED_EMAILS).
 * - HMAC-SHA256 signed HttpOnly session cookie (ikaai_sd_session).
 * - Supabase token verification (Google OAuth & Email OTP).
 */

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export const SESSION_COOKIE_NAME = 'ikaai_sd_session';
export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days

// All active emails listed in IKAAI Attendance Portal
export const DEFAULT_ALLOWED_EMAILS = [
  'aditya.ikaaiindia@gmail.com',
  'admin.ikaaiindia@gmail.com',
  'akshayikaai@gmail.com',
  'amolikaai@gmail.com',
  'devashish_chauhan1@outlook.com',
  'devashish_chauhan@outlook.com',
  'gehna.sahni@ikaaiindia.in',
  'neha@ikaaiindia.in',
  'research.ikaai01@gmail.com',
  'ritika.miglani18@gmail.com',
  'vartikaa.ikaai@gmail.com',
];

export function getAllowedEmails(env) {
  const fromEnv = (env?.ALLOWED_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  const merged = fromEnv.length > 0 ? fromEnv : DEFAULT_ALLOWED_EMAILS;
  return new Set(merged.map((e) => e.toLowerCase()));
}

export function isEmailAllowed(email, env) {
  if (typeof email !== 'string') return false;
  const normalized = email.trim().toLowerCase();
  if (!normalized || !normalized.includes('@')) return false;
  return getAllowedEmails(env).has(normalized);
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
    throw new Error('Invalid base64url');
  }
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (str.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function getSessionKey(env) {
  const rawSecret =
    (env?.SESSION_SECRET && String(env.SESSION_SECRET).trim()) ||
    (env?.SHARE_SECRET && String(env.SHARE_SECRET).trim()) ||
    (env?.KOBO_TOKEN && String(env.KOBO_TOKEN).trim()) ||
    'ikaai-local-dev-session-secret';

  const keyMaterial = await globalThis.crypto.subtle.digest(
    'SHA-256',
    encoder.encode(`${rawSecret}:ikaai-sd-session-v1`)
  );
  return globalThis.crypto.subtle.importKey(
    'raw',
    keyMaterial,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

export async function createSessionToken(user, env) {
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    v: 1,
    email: user.email.trim().toLowerCase(),
    name: String(user.name || user.email.split('@')[0]).slice(0, 80),
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };
  const payloadB64 = bytesToBase64Url(encoder.encode(JSON.stringify(payload)));
  const key = await getSessionKey(env);
  const sig = await globalThis.crypto.subtle.sign('HMAC', key, encoder.encode(payloadB64));
  return `${payloadB64}.${bytesToBase64Url(new Uint8Array(sig))}`;
}

export async function verifySessionToken(token, env) {
  if (typeof token !== 'string' || token.length < 16 || token.length > 2048) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;

  let sigBytes;
  try {
    sigBytes = base64UrlToBytes(sigB64);
  } catch {
    return null;
  }

  const key = await getSessionKey(env);
  const valid = await globalThis.crypto.subtle.verify('HMAC', key, sigBytes, encoder.encode(payloadB64));
  if (!valid) return null;

  let payload;
  try {
    payload = JSON.parse(decoder.decode(base64UrlToBytes(payloadB64)));
  } catch {
    return null;
  }

  if (!payload || payload.v !== 1 || typeof payload.email !== 'string') return null;
  if (typeof payload.exp !== 'number' || Math.floor(Date.now() / 1000) > payload.exp) return null;
  if (!isEmailAllowed(payload.email, env)) return null;

  return {
    email: payload.email,
    name: payload.name || payload.email.split('@')[0],
  };
}

export function parseCookieHeader(cookieHeader, name) {
  if (!cookieHeader || typeof cookieHeader !== 'string') return '';
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const k = pair.slice(0, idx).trim();
    if (k === name) {
      return decodeURIComponent(pair.slice(idx + 1).trim());
    }
  }
  return '';
}

export async function getSessionFromRequest(request, env) {
  const cookieHeader =
    typeof request?.headers?.get === 'function'
      ? request.headers.get('cookie')
      : request?.headers?.cookie || '';
  const token = parseCookieHeader(cookieHeader, SESSION_COOKIE_NAME);
  if (!token) return null;
  return verifySessionToken(token, env);
}

export function buildSessionCookieHeader(token, requestUrl) {
  const isHttps = String(requestUrl || '').startsWith('https://');
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (isHttps) parts.push('Secure');
  return parts.join('; ');
}

export function buildClearSessionCookieHeader(requestUrl) {
  const isHttps = String(requestUrl || '').startsWith('https://');
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0',
  ];
  if (isHttps) parts.push('Secure');
  return parts.join('; ');
}

export async function verifySupabaseAccessToken(accessToken, env) {
  const supabaseUrl = (env?.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const supabaseAnonKey = (env?.SUPABASE_ANON_KEY || '').trim();
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Authentication service is not configured on the server.');
  }

  const res = await fetch(`${supabaseUrl}/auth/v1/user`, {
    method: 'GET',
    headers: {
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!res.ok) {
    throw new Error('Invalid or expired sign-in token. Please try signing in again.');
  }

  const user = await res.json();
  if (user?.aud !== 'authenticated' || !(user?.email_confirmed_at || user?.confirmed_at)) {
    throw new Error('Account email is not verified.');
  }
  const email = (user?.email || '').trim().toLowerCase();
  if (!email) {
    throw new Error('No email address was returned by the sign-in provider.');
  }
  const name =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    email.split('@')[0];

  return { email, name };
}
