import {
  buildHeaders,
  normalizeUrl,
  applyKoboQueryParams,
  extractRecords,
  collectFieldKeys,
  jsonResponse,
} from './_helpers.js';

export async function onRequestPost(context) {
  try {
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
      paginate = true,
      maxPages = 25,
      fields = null,
      limit = 5000,
      forceRefresh = false,
    } = body || {};

    let nextUrl = applyKoboQueryParams(normalizeUrl(url, preset), { fields, limit });
    const hasCustomAuth = Boolean(token || username || password || customHeaderValue);
    const canCache = !hasCustomAuth && typeof caches !== 'undefined' && caches?.default;
    const cacheKeyUrl = canCache
      ? `https://surveyor-dashboard.cache.internal/proxy-fetch?url=${encodeURIComponent(nextUrl)}&dataPath=${encodeURIComponent(dataPath)}&paginate=${paginate ? '1' : '0'}&maxPages=${Math.min(Number(maxPages) || 25, 50)}`
      : null;
    const cacheRequest = cacheKeyUrl ? new Request(cacheKeyUrl, { method: 'GET' }) : null;

    if (canCache && !forceRefresh) {
      const cached = await caches.default.match(cacheRequest);
      if (cached) {
        return cached;
      }
    }

    const headers = buildHeaders(
      { authType, token, username, password, customHeaderName, customHeaderValue },
      context.env?.KOBO_TOKEN || ''
    );

    const allRecords = [];
    let pagesFetched = 0;
    let totalReported = null;

    while (nextUrl && pagesFetched < Math.min(Number(maxPages) || 25, 50)) {
      const response = await fetch(nextUrl, { headers });
      if (!response.ok) {
        const errText = await response.text();
        return jsonResponse(
          {
            ok: false,
            status: response.status,
            error: `API returned HTTP ${response.status} ${response.statusText}`,
            details: errText.slice(0, 400),
          },
          response.status
        );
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
      nextUrl = nextLink && nextLink !== nextUrl ? nextLink : null;
    }

    const payloadResponse = jsonResponse({
      ok: true,
      records: allRecords,
      totalFetched: allRecords.length,
      totalReported: totalReported ?? allRecords.length,
      pagesFetched,
      truncated: Boolean(nextUrl),
      detectedFields: collectFieldKeys(allRecords),
      fetchedAt: new Date().toISOString(),
    });

    if (canCache && cacheRequest) {
      const cacheable = new Response(payloadResponse.clone().body, {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'public, max-age=180',
        },
      });
      if (context.ctx?.waitUntil) {
        context.ctx.waitUntil(caches.default.put(cacheRequest, cacheable));
      } else {
        await caches.default.put(cacheRequest, cacheable);
      }
    }

    return payloadResponse;
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message }, 400);
  }
}
