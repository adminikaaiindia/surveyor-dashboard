import { jsonResponse } from './_helpers.js';

export async function onRequestGet() {
  return jsonResponse({ ok: true, runtime: 'cloudflare-pages', timestamp: new Date().toISOString() });
}
