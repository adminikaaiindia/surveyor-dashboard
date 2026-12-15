import { onRequestGet as healthGet } from '../functions/api/health.js';
import { onRequestPost as testConnPost } from '../functions/api/test-connection.js';
import { onRequestPost as proxyFetchPost } from '../functions/api/proxy-fetch.js';
import { onRequestPost as shareCreatePost } from '../functions/api/share-create.js';
import { onRequestPost as shareVerifyPost } from '../functions/api/share-verify.js';
import {
  handleAuthMe,
  handleSupabaseSession,
  handleLogout,
} from '../functions/api/auth.js';
import { getSessionFromRequest } from '../functions/api/_authHelpers.js';
import { verifyShareLink } from '../functions/api/_shareHelpers.js';
import { jsonResponse } from '../functions/api/_helpers.js';

function withSecurityHeaders(response, { noStore = false } = {}) {
  const headers = new Headers(response.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Referrer-Policy', 'no-referrer');
  if (noStore) {
    headers.set('Cache-Control', 'no-store');
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

async function handleProtectedDataAsset(request, env) {
  const url = new URL(request.url);
  const sessionUser = await getSessionFromRequest(request, env);

  if (!sessionUser) {
    const shareToken = request.headers.get('X-Share-Token') || '';
    if (!shareToken) {
      return withSecurityHeaders(jsonResponse({ ok: false, error: 'Authentication required.' }, 401), { noStore: true });
    }
    const verified = await verifyShareLink(shareToken, env);
    if (!verified.ok) {
      return withSecurityHeaders(jsonResponse({ ok: false, error: verified.error || 'Invalid share link.' }, 403), { noStore: true });
    }
    // Only allow static JSON files belonging to the shared project
    const expectedPrefix = `/data/${verified.config.projectId}_`;
    if (!url.pathname.startsWith(expectedPrefix)) {
      return withSecurityHeaders(jsonResponse({ ok: false, error: 'Not authorized for this dataset.' }, 403), { noStore: true });
    }
  }

  const assetRes = await env.ASSETS.fetch(request);
  return withSecurityHeaders(assetRes);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const context = { request, env, ctx };

    if (url.pathname.startsWith('/data/')) {
      return handleProtectedDataAsset(request, env);
    }
    if (url.pathname === '/api/health' && request.method === 'GET') {
      return withSecurityHeaders(await healthGet(context), { noStore: true });
    }
    if (url.pathname === '/api/auth/me' && request.method === 'GET') {
      return withSecurityHeaders(await handleAuthMe(context), { noStore: true });
    }
    if (url.pathname === '/api/auth/supabase-session' && request.method === 'POST') {
      return withSecurityHeaders(await handleSupabaseSession(context), { noStore: true });
    }
    if (url.pathname === '/api/auth/logout' && request.method === 'POST') {
      return withSecurityHeaders(await handleLogout(context), { noStore: true });
    }
    if (url.pathname === '/api/test-connection' && request.method === 'POST') {
      return withSecurityHeaders(await testConnPost(context), { noStore: true });
    }
    if (url.pathname === '/api/proxy-fetch' && request.method === 'POST') {
      return withSecurityHeaders(await proxyFetchPost(context));
    }
    if (url.pathname === '/api/share/create' && request.method === 'POST') {
      return withSecurityHeaders(await shareCreatePost(context), { noStore: true });
    }
    if (url.pathname === '/api/share/verify' && request.method === 'POST') {
      return withSecurityHeaders(await shareVerifyPost(context), { noStore: true });
    }

    const res = await env.ASSETS.fetch(request);
    return withSecurityHeaders(res);
  },
};
