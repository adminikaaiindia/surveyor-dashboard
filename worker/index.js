import { onRequestGet as healthGet } from '../functions/api/health.js';
import { onRequestPost as testConnPost } from '../functions/api/test-connection.js';
import { onRequestPost as proxyFetchPost } from '../functions/api/proxy-fetch.js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const context = { request, env, ctx };

    if (url.pathname === '/api/health' && request.method === 'GET') {
      return healthGet(context);
    }
    if (url.pathname === '/api/test-connection' && request.method === 'POST') {
      return testConnPost(context);
    }
    if (url.pathname === '/api/proxy-fetch' && request.method === 'POST') {
      return proxyFetchPost(context);
    }

    return env.ASSETS.fetch(request);
  },
};
