import {
  buildHeaders,
  normalizeUrl,
  applyKoboQueryParams,
  extractRecords,
  collectFieldKeys,
  jsonResponse,
} from './_helpers.js';
import { getSessionFromRequest } from './_authHelpers.js';
import { verifyShareLink, isUrlAllowedForProject } from './_shareHelpers.js';

const EDGE_CACHE_MAX_AGE_SECONDS = 600; // 10 min edge cache
const STALE_REVALIDATE_AFTER_MS = 120 * 1000; // Background refresh if older than 2 min

async function fetchUpstreamDataset({
  initialUrl,
  headers,
  dataPath,
  paginate,
  maxPages,
}) {
  const initialOrigin = new URL(initialUrl).origin;
  let nextUrl = initialUrl;
  const allRecords = [];
  let pagesFetched = 0;
  let totalReported = null;

  while (nextUrl && pagesFetched < Math.min(Number(maxPages) || 25, 50)) {
    const response = await fetch(nextUrl, { headers });
    if (!response.ok) {
      const errText = await response.text();
      return {
        ok: false,
        status: response.status,
        error: `API returned HTTP ${response.status} ${response.statusText}`,
        details: errText.slice(0, 400),
      };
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
      // Prevent pagination SSRF by requiring same origin as initial URL
      try {
        const nextParsed = new URL(nextLink, initialOrigin);
        nextUrl = nextParsed.origin === initialOrigin ? nextParsed.toString() : null;
      } catch {
        nextUrl = null;
      }
    } else {
      nextUrl = null;
    }
  }

  return {
    ok: true,
    records: allRecords,
    totalFetched: allRecords.length,
    totalReported: totalReported ?? allRecords.length,
    pagesFetched,
    truncated: Boolean(nextUrl),
    detectedFields: collectFieldKeys(allRecords),
    fetchedAt: new Date().toISOString(),
  };
}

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
      shareToken = '',
    } = body || {};

    const normalizedBaseUrl = normalizeUrl(url, preset);
    const sessionUser = await getSessionFromRequest(context.request, context.env);

    if (!sessionUser) {
      if (!shareToken) {
        return jsonResponse({ ok: false, error: 'Authentication required.' }, 401);
      }
      const verified = await verifyShareLink(shareToken, context.env);
      if (!verified.ok) {
        return jsonResponse({ ok: false, error: verified.error || 'Invalid share link.' }, 403);
      }
      if (!isUrlAllowedForProject(normalizedBaseUrl, verified.config.projectId)) {
        return jsonResponse({ ok: false, error: 'This share link is not authorized for the requested dataset.' }, 403);
      }
    }

    const initialUrl = applyKoboQueryParams(normalizedBaseUrl, { fields, limit });
    const hasCustomAuth = Boolean(token || username || password || customHeaderValue);
    const canCache = !hasCustomAuth && typeof caches !== 'undefined' && caches?.default;
    const cacheKeyUrl = canCache
      ? `https://surveyor-dashboard.cache.internal/proxy-fetch?url=${encodeURIComponent(initialUrl)}&dataPath=${encodeURIComponent(dataPath)}&paginate=${paginate ? '1' : '0'}&maxPages=${Math.min(Number(maxPages) || 25, 50)}`
      : null;
    const cacheRequest = cacheKeyUrl ? new Request(cacheKeyUrl, { method: 'GET' }) : null;

    const headers = buildHeaders(
      { authType, token, username, password, customHeaderName, customHeaderValue },
      context.env?.KOBO_TOKEN || '',
      initialUrl
    );

    const storeInEdgeCache = async (resultObj) => {
      if (!canCache || !cacheRequest || !resultObj?.ok) return;
      const cacheable = new Response(JSON.stringify(resultObj), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': `public, max-age=${EDGE_CACHE_MAX_AGE_SECONDS}`,
          'X-Fetched-At': resultObj.fetchedAt,
        },
      });
      await caches.default.put(cacheRequest, cacheable);
    };

    // Fast path: return edge-cached response immediately, and refresh in background if > 2 min old
    if (canCache && !forceRefresh) {
      const cached = await caches.default.match(cacheRequest);
      if (cached) {
        const fetchedAtHeader = cached.headers.get('X-Fetched-At');
        const ageMs = fetchedAtHeader ? Date.now() - Date.parse(fetchedAtHeader) : Infinity;
        if (ageMs > STALE_REVALIDATE_AFTER_MS && context.ctx?.waitUntil) {
          context.ctx.waitUntil(
            fetchUpstreamDataset({ initialUrl, headers, dataPath, paginate, maxPages })
              .then((fresh) => storeInEdgeCache(fresh))
              .catch(() => {})
          );
        }
        return cached;
      }
    }

    const result = await fetchUpstreamDataset({
      initialUrl,
      headers,
      dataPath,
      paginate,
      maxPages,
    });

    if (!result.ok) {
      return jsonResponse(result, result.status || 502);
    }

    if (canCache && cacheRequest) {
      if (context.ctx?.waitUntil) {
        context.ctx.waitUntil(storeInEdgeCache(result));
      } else {
        await storeInEdgeCache(result);
      }
    }

    return jsonResponse(result, 200);
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message }, 400);
  }
}
