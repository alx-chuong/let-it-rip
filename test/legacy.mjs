import worker from '../dist/hosted/worker.js';

// Self-contained so Chromium can issue the same legacy POST through its local test route.
export async function postLegacy({ method, params }, send = fetch) {
  const response = await send(new Request('https://goodbye.example/mcp', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', 'mcp-protocol-version': '2025-06-18' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  }));
  const body = await response.text();
  if (!response.ok) throw Error(response.status + ' ' + body.slice(0, 300));
  const messages = response.headers.get('content-type').includes('text/event-stream')
    ? body.split(/\r?\n/).filter(line => line.startsWith('data:') && line.slice(5).trim()).map(line => JSON.parse(line.slice(5)))
    : [JSON.parse(body)];
  const reply = messages.find(m => m.id === 1);
  if (!reply?.result || reply.result.isError) throw Error(JSON.stringify(reply)?.slice(0, 300));
  return reply.result;
}

export const legacy = (method, params = {}) => postLegacy({ method, params }, request => worker.fetch(request));
