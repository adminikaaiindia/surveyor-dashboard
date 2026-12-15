/**
 * Shared Kobo / ODK / REST proxy helpers for Cloudflare Pages Functions
 */

export function isKoboHost(urlString) {
  try {
    const host = new URL(urlString).hostname.toLowerCase();
    return host === 'kobotoolbox.org' || host.endsWith('.kobotoolbox.org');
  } catch {
    return false;
  }
}

export function buildHeaders(
  { authType, token, username, password, customHeaderName, customHeaderValue },
  envToken = '',
  targetUrl = ''
) {
  const headers = { Accept: 'application/json' };
  const allowEnvToken = !targetUrl || isKoboHost(targetUrl);
  const effectiveToken =
    (token && token.trim()) || (allowEnvToken && envToken && envToken.trim()) || '';

  if (authType === 'kobo_token' && effectiveToken) {
    const clean = effectiveToken.replace(/^Token\s+/i, '');
    headers.Authorization = `Token ${clean}`;
  } else if (authType === 'bearer' && effectiveToken) {
    const clean = effectiveToken.replace(/^Bearer\s+/i, '');
    headers.Authorization = `Bearer ${clean}`;
  } else if (authType === 'basic' && (username || password)) {
    headers.Authorization = `Basic ${btoa(`${username || ''}:${password || ''}`)}`;
  } else if (authType === 'api_key' && customHeaderName && customHeaderValue) {
    headers[customHeaderName.trim()] = customHeaderValue.trim();
  }

  return headers;
}

export function normalizeUrl(rawUrl, preset) {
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

export function applyKoboQueryParams(urlString, { fields = null, limit = null } = {}) {
  const parsed = new URL(urlString);
  const isKoboData =
    (parsed.hostname.includes('kobotoolbox.org') || parsed.hostname.includes('kobo')) &&
    /\/api\/v2\/assets\/[^/]+\/data\/?$/i.test(parsed.pathname);

  if (!isKoboData) return urlString;

  if (limit && !parsed.searchParams.has('limit')) {
    parsed.searchParams.set('limit', String(limit));
  }

  if (Array.isArray(fields) && fields.length > 0 && !parsed.searchParams.has('fields')) {
    const cleanFields = Array.from(new Set(fields.map((f) => String(f || '').trim()).filter(Boolean)));
    if (cleanFields.length > 0) {
      parsed.searchParams.set('fields', JSON.stringify(cleanFields));
    }
  }

  return parsed.toString();
}

function getByPath(obj, dotPath) {
  if (!dotPath || !dotPath.trim()) return obj;
  return dotPath
    .trim()
    .split('.')
    .reduce((acc, part) => (acc != null ? acc[part] : undefined), obj);
}

export function extractRecords(payload, dataPath) {
  if (Array.isArray(payload)) return payload;
  if (dataPath && dataPath.trim()) {
    const extracted = getByPath(payload, dataPath);
    if (Array.isArray(extracted)) return extracted;
  }
  if (payload && typeof payload === 'object') {
    for (const candidate of ['results', 'value', 'data', 'items', 'submissions', 'records', 'rows']) {
      if (Array.isArray(payload[candidate])) return payload[candidate];
    }
  }
  return [];
}

export function collectFieldKeys(records, maxSample = 50) {
  const keySet = new Set();
  for (const rec of records.slice(0, maxSample)) {
    if (!rec || typeof rec !== 'object') continue;
    for (const [k, v] of Object.entries(rec)) {
      if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
        for (const subKey of Object.keys(v)) keySet.add(`${k}.${subKey}`);
      } else {
        keySet.add(k);
      }
    }
  }
  return Array.from(keySet).sort((a, b) => a.localeCompare(b));
}

export function suggestFields(keys) {
  const lowerMap = new Map(keys.map((k) => [k.toLowerCase(), k]));
  const surveyorCandidates = [
    '_submitted_by', 'surveyor_name', 'surveyor', 'enumerator_name', 'enumerator',
    'interviewer_name', 'interviewer', 'username', 'user', 'submitted_by', 'deviceid',
  ];
  const dateCandidates = [
    '_submission_time', 'today', 'submission_date', 'submission_time',
    'date', 'start', 'end', 'created_at', '__system.submissionDate',
  ];

  let surveyorField = surveyorCandidates.map((c) => lowerMap.get(c)).find(Boolean) || '';
  if (!surveyorField) {
    surveyorField = keys.find((k) => /(surveyor|enumerator|interviewer|submitted_by|username)/i.test(k)) || '';
  }

  let dateField = dateCandidates.map((c) => lowerMap.get(c)).find(Boolean) || '';
  if (!dateField) {
    dateField = keys.find((k) => /(submission_time|submission_date|today|date|created_at|start)/i.test(k)) || '';
  }

  return { surveyorField, dateField };
}

export function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
