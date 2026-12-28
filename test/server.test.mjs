// The real server, over both ways of reaching it: a local process, and web requests to the hosted entry.
import assert from 'node:assert/strict';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import { NEW_YEAR, LAUNCH, RUNNERS, REPO, CEMETERY } from '../apps/goodbye/samples.js';
import { years } from '../apps/goodbye/years.js';
import { readFileSync } from 'node:fs';
import { authorized } from './hosted.mjs';
import worker from '../dist/hosted/worker.js';
import { legacy } from './legacy.mjs';

assert.equal(years({ born: '2018' }), 'born 2018'); assert.equal(years({ born: '2018', status: 'dying' }), '2018 – any day now');
{ assert.equal(JSON.parse(readFileSync('dist/bundle/manifest.json', 'utf8')).display_name, 'Let It RIP'); assert.match(readFileSync('dist/bundle/LICENSE', 'utf8'), /Apache License/); const l = readFileSync('dist/bundle/FONT-LICENSE', 'utf8'); assert.match(l, /Reserved Font Name 'Almendra'/); assert.match(l, /SIL Open Font License/);
  const t = readFileSync('dist/bundle/THIRD-PARTY-LICENSES', 'utf8'); for (const n of ['zod', '@modelcontextprotocol/server', '@modelcontextprotocol/ext-apps']) assert.ok(t.includes(`${n} `), `no licence for ${n}`); }

const UI = { extensions: { 'io.modelcontextprotocol/ui': { mimeTypes: ['text/html;profile=mcp-app'] } } };
async function check(label, transport) {
  const c = new Client({ name: 'test', version: '1' }, { capabilities: UI }); await c.connect(transport); assert.equal(c.getServerVersion().title, 'Let It RIP');
  const { tools } = await c.listTools(); assert.deepEqual(tools.map(t => t.name).sort(), ['hold_funeral', 'last_hurrah', 'open_cemetery']);
  const custom = { ...NEW_YEAR, guests: [...NEW_YEAR.guests.slice(0, 2), ...LAUNCH.guests.slice(0, 2)],
    drawing: { shapes: [{ kind: 'rect', w: 60, h: 90 }] }, delay: 'Please hold.' };
  const party = await c.callTool({ name: 'last_hurrah', arguments: custom });
  assert.deepEqual(party.structuredContent, { scene: 'party', ...custom });
  assert.match(party.content[0].text, /Please hold/);
  const uri = tools[0]._meta.ui.resourceUri; assert.match(uri, /^ui:\/\//); assert.ok(tools.every(t => t.annotations.readOnlyHint));
  const { contents } = await c.readResource({ uri }); assert.equal(contents[0].mimeType, 'text/html;profile=mcp-app'); assert.match(contents[0].text, /^<!DOCTYPE html>/); assert.doesNotMatch(contents[0].text, /(src|href)="https?:/); assert.match(contents[0].text, /new FontFace/); assert.doesNotMatch(contents[0].text, /@font-face|url\(["']?data:/); // the content policy of the spec blocks fonts from data: addresses
  for (const f of [RUNNERS, REPO]) { const r = await c.callTool({ name: 'hold_funeral', arguments: f }); assert.ok(!r.isError, JSON.stringify(r.content)); assert.equal(r.structuredContent.name, f.name); assert.match(r.content[0].text, /Nothing real was deleted/); }
  const m = await c.callTool({ name: 'open_cemetery', arguments: CEMETERY }); assert.equal(m.structuredContent.graves.length, 7); assert.match(m.content[0].text, /any day now/);
  for (const [name, bad] of [['last_hurrah', { ...custom, guests: [...custom.guests, custom.guests[0]] }], ['last_hurrah', { ...custom, drawing: { shapes: [] } }], ['last_hurrah', { ...NEW_YEAR, guests: [NEW_YEAR.guests[0]] }], ['last_hurrah', { ...LAUNCH, look: 'person' }], ['last_hurrah', { ...NEW_YEAR, toasts: [] }], ['last_hurrah', { ...LAUNCH, finale: 'a'.repeat(91) }], ['hold_funeral', { name: 'x' }], ['hold_funeral', { ...RUNNERS, eulogy: ['a'.repeat(999), 'b'] }], ['hold_funeral', { ...RUNNERS, look: 'person' }], ['open_cemetery', { title: 'x', graves: [] }]]) {
    const r = await c.callTool({ name, arguments: bad }).catch(e => ({ isError: true, e })); assert.ok(r.isError, `${name} took bad input`);
  }
  await c.close(); console.log(`ok   ${label}`);
}
// An app that can show the scene is told so. Any other has to hold the funeral in words, or the person gets nothing.
async function words(label, connect) {
  for (const capabilities of [UI, {}]) for (const [name, input, seen] of [['last_hurrah', NEW_YEAR, /The Last Hurrah is on screen/], ['hold_funeral', RUNNERS, /is on screen, and the person taps/], ['open_cemetery', CEMETERY, /is on screen with 7 graves/]]) {
    const c = new Client({ name: 'test', version: '1' }, { capabilities }); await c.connect(connect()); const r = await c.callTool({ name, arguments: input }), { text } = r.content[0]; await c.close(); assert.equal(!!r.structuredContent, capabilities === UI, 'only an app with scenes gets the scene');
    if (input.toasts) {
      assert.match(text, /blasts off/);
      for (const guest of input.guests) assert.ok(text.includes(guest.label));
    }
    if (capabilities === UI) assert.match(text, seen); else { assert.doesNotMatch(text, seen); assert.match(text, /in your reply instead/); }
    for (const w of input.eulogy ?? (input.toasts && [...input.toasts, input.finale]) ?? input.graves.map(g => g.epitaph)) assert.ok(text.includes(w), `${name} leaves out: ${w}`);
  }
  console.log(`ok   ${label}: words for apps with and without scenes`);
}
// With an address, check that running copy and nothing else: node test/server.test.mjs http://localhost:8787/mcp
// Give it a web address or an installed command to check that one instead
const where = process.argv[2];
if (where) { await check(where, /^https?:/.test(where) ? new StreamableHTTPClientTransport(new URL(where), { requestInit: { headers: { Authorization: 'Bearer ' + (process.env.MCP_TOKEN ?? '') }, redirect: 'error' } }) : new StdioClientTransport({ command: where })); process.exit(0); }
// A second app must fit beside the first without changing it.
{
  const { toyServer } = await import('../kit/server.js'), { InMemoryTransport } = await import('@modelcontextprotocol/client');
  const toy = (name, extra) => ({ name, title: name, html: `<!DOCTYPE html>${name}`, instructions: `About ${name}.`, tools: [{ name: `open_${name}`, config: { description: name }, run: async () => ({ content: [] }) }, ...(extra ?? [])] });
  const make = toyServer({ name: 't', title: 'T', version: '9', apps: [toy('one'), toy('two', [{ name: 'save_two', visibility: ['app'], config: { description: 'x' }, run: async () => ({ content: [] }) }])] });
  const [a, b] = InMemoryTransport.createLinkedPair(), c = new Client({ name: 't', version: '1' }); await Promise.all([make().connect(b), c.connect(a)]);
  const { tools } = await c.listTools(), by = n => tools.find(t => t.name === n)._meta.ui; assert.equal(tools.length, 3); assert.notEqual(by('open_one').resourceUri, by('open_two').resourceUri); assert.deepEqual(by('save_two').visibility, ['app']);
  assert.equal((await c.readResource({ uri: by('open_two').resourceUri })).contents[0].text, '<!DOCTYPE html>two'); assert.throws(() => toyServer({ name: 't', apps: [toy('one'), toy('one')] }), /twice/); console.log('ok   a second toy fits beside the first');
}
const local = () => new StdioClientTransport({ command: 'node', args: ['dist/bundle/server.js'] });
const compact = { ...UI, experimental: { 'let-it-rip/compact-results': {} } };
const repeated = { ...REPO, drawing: { shapes: [{ kind: 'ellipse', repeat: 8, dx: 9, dy: 1 }] } };
const hosted = () => new StreamableHTTPClientTransport(new URL('https://goodbye.example/mcp'), { fetch: (u, o) => authorized(new Request(u, o)) });
for (const connect of [local, hosted]) for (const capabilities of [{}, compact, UI, { experimental: compact.experimental }]) {
  const versionNegotiation = connect === hosted ? { mode: { pin: '2026-07-28' } } : undefined;
  const c = new Client({ name: 'profiles', version: '1' }, { capabilities, versionNegotiation });
  await c.connect(connect());
  const { tools } = await c.listTools();
  const visual = !!capabilities.extensions;
  for (const t of tools) {
    const fields = t.inputSchema.properties.graves?.items.properties ?? t.inputSchema.properties;
    assert.equal(!!fields.drawing, visual);
    assert.equal(!!fields.look, visual);
    if (!visual) {
      assert.doesNotMatch(t.description + JSON.stringify(t.inputSchema), /draw|on screen|tap through/i);
      assert.ok(!t.inputSchema.properties.sky && !fields.mourners);
    } else assert.equal(fields.drawing.properties.shapes.items.properties.repeat.maximum, 8);
    assert.match(fields.name.description, /48/);
  }
  for (const [name, args, line] of [['last_hurrah', NEW_YEAR, NEW_YEAR.finale], ['hold_funeral', repeated, REPO.epitaph], ['open_cemetery', CEMETERY, CEMETERY.graves[0].epitaph]]) {
    const r = await c.callTool({ name, arguments: args });
    assert.equal(r.content[0].text.includes(line), capabilities !== compact);
    if (visual) assert.deepEqual(r.structuredContent, { scene: args.toasts ? 'party' : args.graves ? 'cemetery' : 'funeral', ...args });
  }
  if (capabilities === compact) {
    const marks = repeated.drawing.shapes[0];
    for (const [shapes, ok] of [[Array(5).fill(marks), true], [[...Array(5).fill(marks), { kind: 'line' }], false], [[{ ...marks, repeat: 9 }], false]]) {
      const result = await c.callTool({ name: 'hold_funeral', arguments: { ...REPO, drawing: { shapes } } });
      assert.equal(!result.isError, ok);
    }
  }
  await c.close();
}
assert.ok((await legacy('tools/list')).tools.find(t => t.name === 'hold_funeral').inputSchema.properties.drawing);
console.log('ok   tool profiles, repeat and compact opt-in');
await check('local process', new StdioClientTransport({ command: 'node', args: ['dist/bundle/server.js'] }));
await words('local process', () => new StdioClientTransport({ command: 'node', args: ['dist/bundle/server.js'] }));
await check('hosted entry', hosted());
for (const [name, input] of [['last_hurrah', LAUNCH], ['hold_funeral', RUNNERS], ['open_cemetery', CEMETERY]]) {
  const r = await legacy('tools/call', { name, arguments: input });
  const text = r.content[0].text;
  assert.doesNotMatch(text, /is on screen, and|is on screen with/);
  assert.match(text, /in your reply instead/);
  for (const line of input.eulogy ?? (input.toasts && [...input.toasts, input.finale]) ?? input.graves.map(g => g.epitaph)) assert.ok(text.includes(line));
  assert.deepEqual(r.structuredContent, { scene: input.toasts ? 'party' : input === RUNNERS ? 'funeral' : 'cemetery', ...input });
}
console.log('ok   legacy hosted calls keep both the text fallback and the view');
assert.equal((await worker.fetch(new Request('https://goodbye.example/'))).status, 200); assert.equal((await worker.fetch(new Request('https://goodbye.example/x'))).status, 404);
process.exit(0);
