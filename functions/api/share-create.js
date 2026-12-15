import { jsonResponse } from './_helpers.js';
import { createShareLink } from './_shareHelpers.js';
import { getSessionFromRequest } from './_authHelpers.js';

export async function onRequestPost(context) {
  try {
    const user = await getSessionFromRequest(context.request, context.env);
    if (!user) {
      return jsonResponse({ ok: false, error: 'Sign in required to create share links.' }, 401);
    }

    const body = await context.request.json();
    const { token, config } = await createShareLink(body, context.env, user.email);
    const origin = new URL(context.request.url).origin;

    return jsonResponse({
      ok: true,
      token,
      url: `${origin}/s/${token}`,
      config,
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message || 'Could not create share link.' }, 400);
  }
}
