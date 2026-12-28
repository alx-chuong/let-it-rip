import assert from 'node:assert/strict';
import worker from '../dist/hosted/worker.js';

const token = 'test-only-'.repeat(4);
const env = { MCP_TOKEN: token, MCP_LIMIT: { limit: async () => ({ success: true }) } };
export function authorized(request) {
  request.headers.set('authorization', 'Bearer ' + token);
  return worker.fetch(request, env);
}

const check = async (status, bindings = env, auth = token, body = '{}', headers = {}) => {
  const request = new Request('https://goodbye.example/mcp', {
    method: 'POST', headers: { authorization: 'Bearer ' + auth, ...headers }, body, duplex: 'half',
  });
  assert.equal((await worker.fetch(request, bindings)).status, status);
};
await check(503, {});
await check(503, { ...env, MCP_TOKEN: 'short' });
await check(401, env, 'wrong');
assert.equal((await worker.fetch(new Request('https://goodbye.example/mcp'), env)).status, 401);
await check(429, { ...env, MCP_LIMIT: { limit: async () => ({ success: false }) } });
await check(503, { ...env, MCP_LIMIT: { limit: async () => { throw Error(); } } });
await check(413, env, token, '{}', { 'content-length': '262145' });
await check(413, env, token, new ReadableStream({
  start(c) { c.enqueue(new Uint8Array(262144)); c.enqueue(new Uint8Array(1)); c.close(); },
}));
console.log('ok   hosted access, limiter and streamed request caps');
