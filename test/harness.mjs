// Runs the built view in a simulated page with a real canvas, joined to the SDK's own host bridge and the real server.
import { JSDOM, VirtualConsole } from 'jsdom';
import * as nc from '@napi-rs/canvas';
import { AppBridge } from '@modelcontextprotocol/ext-apps/app-bridge';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
export const wait = ms => new Promise(r => setTimeout(r, ms));
// The real letters, so that words are measured the same on every computer. This canvas keeps one weight per name, so it gets the bold, which is the wider one: every word here is bold.
if (!nc.GlobalFonts.registerFromPath('node_modules/@fontsource/almendra/files/almendra-latin-700-normal.woff2', 'Almendra')) throw Error('the test canvas cannot read Almendra');
export const loadImage = nc.loadImage, createCanvas = nc.createCanvas;

export async function server(capabilities = { extensions: { 'io.modelcontextprotocol/ui': { mimeTypes: ['text/html;profile=mcp-app'] } } }) { const c = new Client({ name: 'host', version: '1' }, { capabilities }); await c.connect(new StdioClientTransport({ command: 'node', args: ['dist/bundle/server.js'] })); return c; }

export async function page(html, { w = 390, stageH, reduced = false, context = {}, caps = {} } = {}) {
  const errors = [], vc = new VirtualConsole(); vc.on('jsdomError', e => errors.push(e.detail?.stack || e.message)); vc.on('error', (...a) => errors.push(a.join(' ')));
  const log = { context: [], state: null, files: [], modes: [], sizes: [] }; let toHost, win;
  const parent = { postMessage: m => queueMicrotask(() => toHost?.(structuredClone(m))) };
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://view.example/', virtualConsole: vc, beforeParse(x) {
    win = x; x.devicePixelRatio = 2; Object.defineProperty(x, 'parent', { value: parent, configurable: true });
    x.ResizeObserver = class { constructor(f) { this.f = f; (x.ro ??= []).push(this); } observe() {} disconnect() {} unobserve() {} };
    x.matchMedia = () => ({ matches: reduced, addEventListener() {}, removeEventListener() {} }); x.Path2D = nc.Path2D; x.structuredClone = structuredClone; x.TextEncoder = TextEncoder; x.TextDecoder = TextDecoder;
    x.PointerEvent = class extends x.MouseEvent { constructor(t, o = {}) { super(t, { bubbles: true, ...o }); this.pointerId = 1; } };
    const back = new WeakMap(), get = c => { let b = back.get(c); if (!b || b.width !== c.width || b.height !== c.height) { b = nc.createCanvas(c.width, c.height); back.set(c, b); } return b; };
    const Cv = x.HTMLCanvasElement.prototype;
    Cv.getContext = function () { const self = this; return new Proxy({}, { get(_, k) { if (x.trap?.(k)) throw Error('a paint that fails'); const c = get(self).getContext('2d'), v = c[k]; if (k === 'drawImage') return (i, ...a) => c.drawImage(i.tagName === 'CANVAS' ? get(i) : i, ...a); return typeof v === 'function' ? v.bind(c) : v; }, set(_, k, v) { get(self).getContext('2d')[k] = v; return true; } }); };
    Cv.toBlob = function (f) { const b = get(this).toBuffer('image/png'); f({ size: b.length, arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }); }; x.png = c => get(c).toBuffer('image/png');
    const dim = (p, i) => Object.defineProperty(x.HTMLElement.prototype, p, { configurable: true, get() { return this.id === 'stage' || this.id === 'c' ? (i ? stageH || parseFloat(x.document.getElementById('stage').style.height) || 600 : w) : i ? 500 : w; } }); dim('clientWidth', 0); dim('clientHeight', 1);
    x.HTMLElement.prototype.getBoundingClientRect = function () { return { left: 0, top: 0, width: this.clientWidth, height: this.clientHeight, right: w, bottom: 0, x: 0, y: 0 }; };
  } });
  const $ = id => win.document.getElementById(id), cv = $('c');
  const ui = { win, $, errors, log, dom,
    text: () => $('say').textContent, buttons: () => [...$('acts').children].map(b => b.textContent),
    press(t) { const b = [...win.document.querySelectorAll('button')].find(b => b.textContent === t || b.getAttribute('aria-label') === t); if (!b) throw Error(`no button "${t}", only ${ui.buttons()}`); if (b.disabled || b.getAttribute('aria-disabled') === 'true') throw Error(`"${t}" is disabled`); b.click(); },
    touch: (type, x, y) => cv.dispatchEvent(new win.PointerEvent(type, { clientX: x, clientY: y })), shot: () => nc.loadImage(win.png(cv)) };
  ui.connect = async client => {
    const bridge = new AppBridge(client, { name: 'test host', version: '1' }, { openLinks: {}, downloadFile: {}, updateModelContext: { text: {} }, viewState: { maxBytes: 65536 }, serverTools: {}, ...caps }, { hostContext: { theme: 'light', viewState: null, displayMode: 'inline', availableDisplayModes: ['inline', 'fullscreen'], ...context } });
    bridge.onupdatemodelcontext = async p => { log.context.push(p.content?.[0]?.text); return {}; }; bridge.onsetviewstate = async p => { log.state = p.state ?? p; return {}; };
    bridge.ondownloadfile = async p => { log.files.push(p.contents[0].resource); return {}; }; bridge.onrequestdisplaymode = async p => { log.modes.push(p.mode); bridge.setHostContext({ ...bridge.ctx, displayMode: p.mode, availableDisplayModes: ['inline', 'fullscreen'] }); return { mode: p.mode }; };
    bridge.onsizechange = p => log.sizes.push(p.height);
    const ready = new Promise(r => { bridge.oninitialized = r; });
    await bridge.connect({ async start() { toHost = m => this.onmessage?.(m); }, async close() {}, async send(m) { const e = new win.Event('message'); Object.defineProperties(e, { data: { value: structuredClone(m) }, source: { value: parent }, origin: { value: 'https://host.example' } }); win.dispatchEvent(e); } });
    await Promise.race([ready, wait(4000).then(() => { throw Error('view never connected: ' + errors.join('\n')); })]); return bridge;
  };
  return ui;
}
