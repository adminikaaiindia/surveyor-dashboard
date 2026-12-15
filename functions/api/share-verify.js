import { jsonResponse } from './_helpers.js';
import { verifyShareLink } from './_shareHelpers.js';

export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const token = body?.token || '';
    const result = await verifyShareLink(token, context.env);

    if (!result.ok) {
      return jsonResponse(result, result.expired ? 410 : 403);
    }
    return jsonResponse(result, 200);
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid share link request.' }, 400);
  }
}
