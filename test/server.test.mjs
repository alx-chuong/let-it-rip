// The real server, over both ways of reaching it: a local process, and web requests to the hosted entry.
import assert from 'node:assert/strict';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import { RUNNERS, REPO, CEMETERY } from '../apps/goodbye/samples.js';
import { years } from '../apps/goodbye/years.js';
import { readFileSync } from 'node:fs';
import worker from '../dist/hosted/worker.js';

assert.equal(years({ born: '2018' }), 'born 2018'); assert.equal(years({ born: '2018', status: 'dying' }), '2018 – any day now');
{ assert.match(readFileSync('dist/bundle/LICENSE', 'utf8'), /Apache License/); const l = readFileSync('dist/bundle/FONT-LICENSE', 'utf8'); assert.match(l, /Reserved Font Name 'Almendra'/); assert.match(l, /SIL Open Font License/);
  const t = readFileSync('dist/bundle/THIRD-PARTY-LICENSES', 'utf8'); for (const n of ['zod', '@modelcontextprotocol/server', '@modelcontextprotocol/ext-apps']) assert.ok(t.includes(`${n} `), `no licence for ${n}`); }

async function check(label, transport) {
  const c = new Client({ name: 'test', version: '1' }); await c.connect(transport); assert.equal(c.getServerVersion().title, 'Let it RIP');
  const { tools } = await c.listTools(); assert.deepEqual(tools.map(t => t.name).sort(), ['hold_funeral', 'open_cemetery']);
  const uri = tools[0]._meta.ui.resourceUri; assert.match(uri, /^ui:\/\//); assert.ok(tools.every(t => t.annotations.readOnlyHint));
  const { contents } = await c.readResource({ uri }); assert.equal(contents[0].mimeType, 'text/html;profile=mcp-app'); assert.match(contents[0].text, /^<!DOCTYPE html>/); assert.doesNotMatch(contents[0].text, /(src|href)="https?:/); assert.match(contents[0].text, /new FontFace/); assert.doesNotMatch(contents[0].text, /@font-face|url\(["']?data:/); // the content policy of the spec blocks fonts from data: addresses
  for (const f of [RUNNERS, REPO]) { const r = await c.callTool({ name: 'hold_funeral', arguments: f }); assert.ok(!r.isError, JSON.stringify(r.content)); assert.equal(r.structuredContent.name, f.name); assert.match(r.content[0].text, /Nothing real was deleted/); }
  const m = await c.callTool({ name: 'open_cemetery', arguments: CEMETERY }); assert.equal(m.structuredContent.graves.length, 7); assert.match(m.content[0].text, /any day now/);
  for (const [name, bad] of [['hold_funeral', { name: 'x' }], ['hold_funeral', { ...RUNNERS, eulogy: ['a'.repeat(999), 'b'] }], ['hold_funeral', { ...RUNNERS, look: 'person' }], ['open_cemetery', { title: 'x', graves: [] }]]) {
    const r = await c.callTool({ name, arguments: bad }).catch(e => ({ isError: true, e })); assert.ok(r.isError, `${name} took bad input`);
  }
  await c.close(); console.log(`ok   ${label}`);
}
// With an address, check that running copy and nothing else: node test/server.test.mjs http://localhost:8787/mcp
if (process.argv[2]) { await check(process.argv[2], new StreamableHTTPClientTransport(new URL(process.argv[2]))); process.exit(0); }
// A second app must fit beside the first without changing it.
{
  const { toyServer } = await import('../kit/server.js'), { InMemoryTransport } = await import('@modelcontextprotocol/client');
  const toy = (name, extra) => ({ name, title: name, html: `<!DOCTYPE html>${name}`, instructions: `About ${name}.`, tools: [{ name: `open_${name}`, config: { description: name }, run: async () => ({ content: [] }) }, ...(extra ?? [])] });
  const make = toyServer({ name: 't', title: 'T', version: '9', apps: [toy('one'), toy('two', [{ name: 'save_two', visibility: ['app'], config: { description: 'x' }, run: async () => ({ content: [] }) }])] });
  const [a, b] = InMemoryTransport.createLinkedPair(), c = new Client({ name: 't', version: '1' }); await Promise.all([make().connect(b), c.connect(a)]);
  const { tools } = await c.listTools(), by = n => tools.find(t => t.name === n)._meta.ui; assert.equal(tools.length, 3); assert.notEqual(by('open_one').resourceUri, by('open_two').resourceUri); assert.deepEqual(by('save_two').visibility, ['app']);
  assert.equal((await c.readResource({ uri: by('open_two').resourceUri })).contents[0].text, '<!DOCTYPE html>two'); assert.throws(() => toyServer({ name: 't', apps: [toy('one'), toy('one')] }), /twice/); console.log('ok   a second toy fits beside the first');
}
await check('local process', new StdioClientTransport({ command: 'node', args: ['dist/bundle/server.js'] }));
await check('hosted entry', new StreamableHTTPClientTransport(new URL('https://goodbye.example/mcp'), { fetch: (u, o) => worker.fetch(new Request(u, o)) }));
assert.equal((await worker.fetch(new Request('https://goodbye.example/'))).status, 200); assert.equal((await worker.fetch(new Request('https://goodbye.example/x'))).status, 404);
process.exit(0);
