// Same server over HTTP for any fetch-style host, such as Cloudflare Workers. Keeps nothing between requests.
import { createMcpHandler } from '@modelcontextprotocol/server';
import { createServer } from './toys.js';
const mcp = createMcpHandler(createServer);
const maxBytes = 256 * 1024;
const unavailable = () => new Response('Service unavailable', { status: 503 });

async function matches(header, token) {
  if (!/^Bearer /i.test(header)) return false;
  const encode = s => new TextEncoder().encode(s);
  const a = encode(header.slice(7)), b = encode(token);
  if (a.length !== b.length) return false;
  if (crypto.subtle.timingSafeEqual) return crypto.subtle.timingSafeEqual(a, b);
  // Standard Web Crypto hosts lack the Workers comparison helper.
  const hash = async bytes => new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const [x, y] = await Promise.all([hash(a), hash(b)]);
  return x.every((v, i) => v === y[i]);
}

async function handle(request, env) {
  const token = env?.MCP_TOKEN;
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{32,128}$/.test(token) || !env.MCP_LIMIT) return unavailable();
  try {
    const key = request.headers.get('CF-Connecting-IP') || 'local';
    const result = await env.MCP_LIMIT.limit({ key });
    if (!result.success) return new Response('Try again later', { status: 429, headers: { 'Retry-After': '60' } });
  } catch { return unavailable(); }
  if (!await matches(request.headers.get('authorization') || '', token)) {
    return new Response('Authentication required', { status: 401, headers: { 'WWW-Authenticate': 'Bearer' } });
  }

  const tooLarge = () => new Response('Request too large', { status: 413 });
  if (Number(request.headers.get('content-length')) > maxBytes) return tooLarge();
  let body;
  if (request.body) {
    const reader = request.body.getReader();
    const bytes = new Uint8Array(maxBytes);
    let used = 0;
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (used + value.length > maxBytes) {
          void reader.cancel().catch(() => {});
          return tooLarge();
        }
        bytes.set(value, used);
        used += value.length;
      }
    } catch { return new Response('Invalid body', { status: 400 }); }
    body = bytes.subarray(0, used);
  }
  const headers = new Headers(request.headers);
  headers.delete('authorization');
  return mcp.fetch(new Request(request.url, { method: request.method, headers, body, signal: request.signal }));
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/mcp') return handle(request, env);
    return new Response(pathname === '/' ? 'Let It RIP. Add this address with /mcp on the end to your AI app as a custom connector.' : 'Not found', { status: pathname === '/' ? 200 : 404 });
  },
};
