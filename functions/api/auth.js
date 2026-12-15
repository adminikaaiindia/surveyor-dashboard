import { jsonResponse } from './_helpers.js';
import {
  getSessionFromRequest,
  isEmailAllowed,
  createSessionToken,
  buildSessionCookieHeader,
  buildClearSessionCookieHeader,
  verifySupabaseAccessToken,
} from './_authHelpers.js';

function jsonWithCookie(data, status, cookieHeader) {
  const headers = { 'Content-Type': 'application/json' };
  if (cookieHeader) headers['Set-Cookie'] = cookieHeader;
  return new Response(JSON.stringify(data), { status, headers });
}

export async function handleAuthMe(context) {
  const user = await getSessionFromRequest(context.request, context.env);
  const supabaseUrl = (context.env?.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  return jsonResponse({
    ok: true,
    authenticated: Boolean(user),
    user: user || null,
    googleAuthEnabled: Boolean(supabaseUrl && context.env?.SUPABASE_ANON_KEY),
    supabaseUrl: supabaseUrl || '',
  });
}

export async function handleSupabaseSession(context) {
  try {
    const body = await context.request.json();
    const accessToken = String(body?.access_token || '').trim();
    if (!accessToken) {
      return jsonResponse({ ok: false, error: 'Missing sign-in token.' }, 400);
    }

    const verified = await verifySupabaseAccessToken(accessToken, context.env);
    if (!isEmailAllowed(verified.email, context.env)) {
      return jsonResponse(
        {
          ok: false,
          error: `Access denied: ${verified.email} is not authorized. Only employees of the IKAAI organization can sign in.`,
        },
        403
      );
    }

    const sessionToken = await createSessionToken(verified, context.env);
    const cookie = buildSessionCookieHeader(sessionToken, context.request.url);
    return jsonWithCookie({ ok: true, user: verified }, 200, cookie);
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message || 'Sign-in failed.' }, 401);
  }
}

export async function handleLogout(context) {
  const cookie = buildClearSessionCookieHeader(context.request.url);
  return jsonWithCookie({ ok: true }, 200, cookie);
}
