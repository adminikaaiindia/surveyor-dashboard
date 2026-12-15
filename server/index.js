import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { applyKoboQueryParams, isKoboHost } from '../functions/api/_helpers.js';
import { createShareLink, verifyShareLink, isUrlAllowedForProject } from '../functions/api/_shareHelpers.js';
import {
  getSessionFromRequest,
  isEmailAllowed,
  createSessionToken,
  buildSessionCookieHeader,
  buildClearSessionCookieHeader,
  verifySupabaseAccessToken,
} from '../functions/api/_authHelpers.js';

// In-memory KV shim for local development
const localShareStore = new Map();
const localShareKv = {
  async get(key) {
    const entry = localShareStore.get(key);
    if (!entry) return null;
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      localShareStore.delete(key);
      return null;
    }
    return entry.value;
  },
  async put(key, value, opts) {
    const expiresAt = opts?.expirationTtl ? Date.now() + opts.expirationTtl * 1000 : null;
    localShareStore.set(key, { value, expiresAt });
  },
};
const localEnv = () => ({ ...process.env, SHARE_LINKS: localShareKv });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load local .env file if present (never committed to git)
const envPath = path.resolve(__dirname, '../.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
    }
  }
}

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

/**
 * Build request headers based on auth configuration
 */
function buildHeaders({ authType, token, username, password, customHeaderName, customHeaderValue }) {
  const headers = {
    Accept: 'application/json',
  };
  const effectiveToken = (token && token.trim()) || (process.env.KOBO_TOKEN && process.env.KOBO_TOKEN.trim()) || '';

  if (authType === 'kobo_token' && effectiveToken) {
    const clean = effectiveToken.replace(/^Token\s+/i, '');
    headers.Authorization = `Token ${clean}`;
  } else if (authType === 'bearer' && effectiveToken) {
    const clean = effectiveToken.replace(/^Bearer\s+/i, '');
    headers.Authorization = `Bearer ${clean}`;
  } else if (authType === 'basic' && (username || password)) {
    const encoded = Buffer.from(`${username || ''}:${password || ''}`).toString('base64');
    headers.Authorization = `Basic ${encoded}`;
  } else if (authType === 'api_key' && customHeaderName && customHeaderValue) {
    headers[customHeaderName.trim()] = customHeaderValue.trim();
  }

  return headers;
}

/**
 * Normalize KoboToolbox URLs so they reliably return JSON
 */
function normalizeUrl(rawUrl, preset) {
  let trimmed = (rawUrl || '').trim();
  if (!trimmed) throw new Error('API URL is required.');
  if (trimmed.startsWith('ttps://')) trimmed = `h${trimmed}`;
  if (trimmed.startsWith('ttp://')) trimmed = `h${trimmed}`;

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Invalid URL format. Include https:// or http://');
  }

  // Convert KoboToolbox UI links (/#/forms/<UID>/...) or export-settings links into v2 JSON data API
  if (parsed.hostname.includes('kobotoolbox.org') || parsed.hostname.includes('kobo')) {
    const hashFormMatch = parsed.hash.match(/\/forms\/([A-Za-z0-9]+)/);
    const exportMatch = parsed.pathname.match(/\/api\/v2\/assets\/([A-Za-z0-9]+)\/export-settings\//);
    const assetUid = hashFormMatch?.[1] || exportMatch?.[1];
    if (assetUid) {
      return `${parsed.origin}/api/v2/assets/${assetUid}/data/?format=json`;
    }
  }

  if (
    (preset === 'kobo' || parsed.hostname.includes('kobotoolbox.org') || parsed.hostname.includes('kobo')) &&
    !parsed.pathname.endsWith('.json') &&
    !parsed.searchParams.has('format')
  ) {
    parsed.searchParams.set('format', 'json');
  }

  return parsed.toString();
}

/**
 * Resolve a dot-separated path on an object (e.g. "results" or "data.items")
 */
function getByPath(obj, dotPath) {
  if (!dotPath || !dotPath.trim()) return obj;
  return dotPath
    .trim()
    .split('.')
    .reduce((acc, part) => (acc != null ? acc[part] : undefined), obj);
}

/**
 * Extract records array from an API JSON payload
 */
function extractRecords(payload, dataPath) {
  if (Array.isArray(payload)) return payload;
  if (dataPath && dataPath.trim()) {
    const extracted = getByPath(payload, dataPath);
    if (Array.isArray(extracted)) return extracted;
  }
  if (payload && typeof payload === 'object') {
    for (const candidate of ['results', 'value', 'data', 'items', 'submissions', 'records', 'rows']) {
      if (Array.isArray(payload[candidate])) {
        return payload[candidate];
      }
    }
  }
  return [];
}

/**
 * Flatten object keys (up to 2 levels deep) so nested fields can be selected in UI
 */
function collectFieldKeys(records, maxSample = 50) {
  const keySet = new Set();
  const slice = records.slice(0, maxSample);
  for (const rec of slice) {
    if (!rec || typeof rec !== 'object') continue;
    for (const [k, v] of Object.entries(rec)) {
      if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
        for (const subKey of Object.keys(v)) {
          keySet.add(`${k}.${subKey}`);
        }
      } else {
        keySet.add(k);
      }
    }
  }
  return Array.from(keySet).sort((a, b) => a.localeCompare(b));
}

/**
 * Auto-suggest surveyor and date fields from detected keys
 */
function suggestFields(keys) {
  const lowerMap = new Map(keys.map((k) => [k.toLowerCase(), k]));

  const surveyorCandidates = [
    '_submitted_by',
    'surveyor_name',
    'surveyor',
    'enumerator_name',
    'enumerator',
    'interviewer_name',
    'interviewer',
    'username',
    'user',
    'submitted_by',
    'created_by',
    'staff_name',
    'agent_name',
    'deviceid',
  ];

  const dateCandidates = [
    '_submission_time',
    'today',
    'submission_date',
    'submission_time',
    'date',
    'start',
    'end',
    'created_at',
    'timestamp',
    '__system.submissionDate',
  ];

  let surveyorField = '';
  for (const cand of surveyorCandidates) {
    if (lowerMap.has(cand)) {
      surveyorField = lowerMap.get(cand);
      break;
    }
  }
  if (!surveyorField) {
    const fuzzy = keys.find((k) =>
      /(surveyor|enumerator|interviewer|submitted_by|username|agent|worker)/i.test(k)
    );
    if (fuzzy) surveyorField = fuzzy;
  }

  let dateField = '';
  for (const cand of dateCandidates) {
    if (lowerMap.has(cand)) {
      dateField = lowerMap.get(cand);
      break;
    }
  }
  if (!dateField) {
    const fuzzy = keys.find((k) => /(submission_time|submission_date|today|date|created_at|start)/i.test(k));
    if (fuzzy) dateField = fuzzy;
  }

  return { surveyorField, dateField };
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.get('/api/auth/me', async (req, res) => {
  const env = localEnv();
  const user = await getSessionFromRequest(req, env);
  const supabaseUrl = (env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  res.json({
    ok: true,
    authenticated: Boolean(user),
    user: user || null,
    googleAuthEnabled: Boolean(supabaseUrl && env.SUPABASE_ANON_KEY),
    supabaseUrl,
  });
});

app.post('/api/auth/supabase-session', async (req, res) => {
  try {
    const env = localEnv();
    const accessToken = String(req.body?.access_token || '').trim();
    if (!accessToken) return res.status(400).json({ ok: false, error: 'Missing sign-in token.' });
    const verified = await verifySupabaseAccessToken(accessToken, env);
    if (!isEmailAllowed(verified.email, env)) {
      return res.status(403).json({ ok: false, error: `Access denied: ${verified.email} is not authorized. Only employees of the IKAAI organization can sign in.` });
    }
    const token = await createSessionToken(verified, env);
    res.setHeader('Set-Cookie', buildSessionCookieHeader(token, `${req.protocol}://${req.get('host')}`));
    res.json({ ok: true, user: verified });
  } catch (err) {
    res.status(401).json({ ok: false, error: err.message || 'Sign-in failed.' });
  }
});

app.post('/api/auth/logout', (req, res) => {
  res.setHeader('Set-Cookie', buildClearSessionCookieHeader(`${req.protocol}://${req.get('host')}`));
  res.json({ ok: true });
});

app.post('/api/share/create', async (req, res) => {
  try {
    const env = localEnv();
    const user = await getSessionFromRequest(req, env);
    if (!user) return res.status(401).json({ ok: false, error: 'Sign in required to create share links.' });
    const { token, config } = await createShareLink(req.body || {}, env, user.email);
    const origin = `${req.protocol}://${req.get('host')}`;
    res.json({
      ok: true,
      token,
      url: `${origin}/s/${token}`,
      config,
    });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message || 'Could not create share link.' });
  }
});

app.post('/api/share/verify', async (req, res) => {
  try {
    const result = await verifyShareLink(req.body?.token || '', localEnv());
    if (!result.ok) {
      return res.status(result.expired ? 410 : 403).json(result);
    }
    res.json(result);
  } catch {
    res.status(400).json({ ok: false, error: 'Invalid share link request.' });
  }
});

app.post('/api/test-connection', async (req, res) => {
  try {
    const sessionUser = await getSessionFromRequest(req, localEnv());
    if (!sessionUser) {
      return res.status(401).json({ ok: false, error: 'Authentication required.' });
    }
    const {
      url,
      preset = 'kobo',
      authType = 'kobo_token',
      token = '',
      username = '',
      password = '',
      customHeaderName = '',
      customHeaderValue = '',
      dataPath = '',
    } = req.body || {};

    const normalizedUrl = applyKoboQueryParams(normalizeUrl(url, preset), { limit: 25 });
    const headers = buildHeaders({
      authType,
      token,
      username,
      password,
      customHeaderName,
      customHeaderValue,
    });

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);

    let response;
    try {
      response = await fetch(normalizedUrl, { headers, signal: controller.signal });
    } finally {
      clearTimeout(timeout);
    }

    const contentType = response.headers.get('content-type') || '';
    const text = await response.text();

    if (!response.ok) {
      return res.status(response.status).json({
        ok: false,
        status: response.status,
        error: `API returned HTTP ${response.status} ${response.statusText}`,
        details: text.slice(0, 400),
      });
    }

    let payload;
    try {
      payload = JSON.parse(text);
    } catch {
      return res.status(422).json({
        ok: false,
        error: `Expected JSON response but received ${contentType || 'non-JSON'}. For KoboToolbox, use the v2 data endpoint (e.g. https://kf.kobotoolbox.org/api/v2/assets/<ASSET_UID>/data/?format=json).`,
        details: text.slice(0, 300),
      });
    }

    const records = extractRecords(payload, dataPath);
    const keys = collectFieldKeys(records);
    const suggested = suggestFields(keys);
    const totalCount =
      typeof payload?.count === 'number'
        ? payload.count
        : typeof payload?.['@odata.count'] === 'number'
          ? payload['@odata.count']
          : records.length;

    res.json({
      ok: true,
      totalCount,
      pageRecords: records.length,
      hasMorePages: Boolean(payload?.next || payload?.['@odata.nextLink']),
      detectedFields: keys,
      suggested,
      sample: records.slice(0, 3),
    });
  } catch (err) {
    res.status(400).json({
      ok: false,
      error: err.name === 'AbortError' ? 'Request timed out after 25 seconds.' : err.message,
    });
  }
});

app.post('/api/proxy-fetch', async (req, res) => {
  try {
    const env = localEnv();
    const {
      url,
      preset = 'kobo',
      authType = 'kobo_token',
      token = '',
      username = '',
      password = '',
      customHeaderName = '',
      customHeaderValue = '',
      dataPath = '',
      paginate = true,
      maxPages = 25,
      fields = null,
      limit = 5000,
      shareToken = '',
    } = req.body || {};

    const normalizedBaseUrl = normalizeUrl(url, preset);
    const sessionUser = await getSessionFromRequest(req, env);
    if (!sessionUser) {
      if (!shareToken) return res.status(401).json({ ok: false, error: 'Authentication required.' });
      const verified = await verifyShareLink(shareToken, env);
      if (!verified.ok) return res.status(403).json({ ok: false, error: verified.error || 'Invalid share link.' });
      if (!isUrlAllowedForProject(normalizedBaseUrl, verified.config.projectId)) {
        return res.status(403).json({ ok: false, error: 'This share link is not authorized for the requested dataset.' });
      }
    }

    let nextUrl = applyKoboQueryParams(normalizedBaseUrl, { fields, limit });
    const headers = buildHeaders({
      authType,
      token: token || (isKoboHost(nextUrl) ? '' : ' '),
      username,
      password,
      customHeaderName,
      customHeaderValue,
    });

    const allRecords = [];
    let pagesFetched = 0;
    let totalReported = null;

    while (nextUrl && pagesFetched < Math.min(Number(maxPages) || 25, 50)) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 30000);

      let response;
      try {
        response = await fetch(nextUrl, { headers, signal: controller.signal });
      } finally {
        clearTimeout(timeout);
      }

      if (!response.ok) {
        const errText = await response.text();
        return res.status(response.status).json({
          ok: false,
          status: response.status,
          error: `API returned HTTP ${response.status} ${response.statusText}`,
          details: errText.slice(0, 400),
        });
      }

      const payload = await response.json();
      if (totalReported === null) {
        if (typeof payload?.count === 'number') totalReported = payload.count;
        else if (typeof payload?.['@odata.count'] === 'number') totalReported = payload['@odata.count'];
      }

      const pageRecords = extractRecords(payload, dataPath);
      allRecords.push(...pageRecords);
      pagesFetched += 1;

      if (!paginate) break;
      const nextLink = payload?.next || payload?.['@odata.nextLink'] || null;
      if (nextLink && nextLink !== nextUrl) {
        nextUrl = nextLink;
      } else {
        nextUrl = null;
      }
    }

    const keys = collectFieldKeys(allRecords);
    res.json({
      ok: true,
      records: allRecords,
      totalFetched: allRecords.length,
      totalReported: totalReported ?? allRecords.length,
      pagesFetched,
      truncated: Boolean(nextUrl),
      detectedFields: keys,
      fetchedAt: new Date().toISOString(),
    });
  } catch (err) {
    res.status(400).json({
      ok: false,
      error: err.name === 'AbortError' ? 'Request timed out after 30 seconds.' : err.message,
    });
  }
});

// Serve built frontend in production mode
const distDir = path.resolve(__dirname, '../dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Surveyor Dashboard proxy server listening on http://localhost:${PORT}`);
});
