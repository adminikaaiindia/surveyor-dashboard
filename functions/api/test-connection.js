import {
  buildHeaders,
  normalizeUrl,
  applyKoboQueryParams,
  extractRecords,
  collectFieldKeys,
  suggestFields,
  jsonResponse,
} from './_helpers.js';
import { getSessionFromRequest } from './_authHelpers.js';

export async function onRequestPost(context) {
  try {
    const sessionUser = await getSessionFromRequest(context.request, context.env);
    if (!sessionUser) {
      return jsonResponse({ ok: false, error: 'Authentication required.' }, 401);
    }

    const body = await context.request.json();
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
    } = body || {};

    const normalizedUrl = applyKoboQueryParams(normalizeUrl(url, preset), { limit: 25 });
    const headers = buildHeaders(
      { authType, token, username, password, customHeaderName, customHeaderValue },
      context.env?.KOBO_TOKEN || '',
      normalizedUrl
    );

    const response = await fetch(normalizedUrl, { headers });
    const contentType = response.headers.get('content-type') || '';
    const text = await response.text();

    if (!response.ok) {
      return jsonResponse(
        {
          ok: false,
          status: response.status,
          error: `API returned HTTP ${response.status} ${response.statusText}`,
          details: text.slice(0, 400),
        },
        response.status
      );
    }

    let payload;
    try {
      payload = JSON.parse(text);
    } catch {
      return jsonResponse(
        {
          ok: false,
          error: `Expected JSON response but received ${contentType || 'non-JSON'}.`,
          details: text.slice(0, 300),
        },
        422
      );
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

    return jsonResponse({
      ok: true,
      totalCount,
      pageRecords: records.length,
      hasMorePages: Boolean(payload?.next || payload?.['@odata.nextLink']),
      detectedFields: keys,
      suggested,
      sample: records.slice(0, 3),
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message }, 400);
  }
}
