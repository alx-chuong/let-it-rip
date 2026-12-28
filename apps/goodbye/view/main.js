// Connects the scene to the chat app that shows it (Claude, or any other that speaks MCP Apps).
import { App, applyDocumentTheme, applyHostStyleVariables } from '@modelcontextprotocol/ext-apps';
import { start } from './scene.js';
import { version } from '../../../package.json';

const app = new App({ name: 'let-it-rip-goodbye', version }, { availableDisplayModes: ['inline', 'fullscreen'] });
let shown = false, scene, asked;
const can = () => app.getHostCapabilities() ?? {};
const quietly = p => p.catch(() => {});
const base64 = async blob => { const b = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); };
const host = {
  chat: true,
  toggleFull: () => quietly(app.requestDisplayMode({ mode: app.getHostContext()?.displayMode === 'fullscreen' ? 'inline' : 'fullscreen' })),
  finished: ({ flowers, photo }) => { if (can().updateModelContext) quietly(app.updateModelContext({ content: [{ type: 'text', text: `The person finished the funeral and left ${flowers} ${flowers === 1 ? 'flower' : 'flowers'}${photo ? ', with a photo they added themselves' : ''}.` }] })); },
  remember: s => { const v = can().viewState; if (v && !v.readOnly) quietly(app.setViewState(s)); },
};
const around = () => {
  const c = app.getHostContext() ?? {};
  if (c.theme) applyDocumentTheme(c.theme);
  if (c.styles?.variables) applyHostStyleVariables(c.styles.variables);
  const s = c.safeAreaInsets, full = c.displayMode === 'fullscreen';
  document.getElementById('app').style.padding = s ? `${s.top}px ${s.right}px ${s.bottom}px ${s.left}px` : '';
  const height = c.containerDimensions?.maxHeight ?? c.containerDimensions?.height;
  scene.layout({ full, canFull: !!c.availableDisplayModes?.includes('fullscreen'),
    maxHeight: full || height == null ? undefined : Math.max(0, height - (s ? s.top + s.bottom : 0)) });
};
const show = v => { if (shown || !v) return; if (v.scene === 'party' || Array.isArray(v.toasts)) { shown = true; scene.party(v); } else if (Array.isArray(v.graves) && v.title) { shown = true; scene.cemetery(v); } else if (v.name && Array.isArray(v.eulogy)) { shown = true; scene.funeral(v, app.getHostContext()?.viewState); } };

// Results can arrive before connect() resolves, so hold them until the scene knows what the host can do.
let ready = false; const early = []; const when = f => (...a) => ready ? f(...a) : early.push(() => f(...a));
app.ontoolinputpartial = when(p => scene.preparing(p.arguments));
app.ontoolinput = when(p => { asked = p.arguments; scene.preparing(asked); });
app.ontoolresult = when(r => { if (r.isError) { if (!shown) scene.trouble('This one couldn’t be shown. Ask for it again.'); } else show(r.structuredContent ?? asked); }); // an app that never said it shows scenes gets no scene in the result
app.ontoolcancelled = when(() => { if (!shown) scene.trouble('Called off.'); });
app.onhostcontextchanged = when(around);

app.connect().then(() => {
  if (can().downloadFile) host.savePicture = async (png, name) => !(await app.downloadFile({ contents: [{ type: 'resource', resource: { uri: `file:///${name.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase() || 'goodbye'}.png`, mimeType: 'image/png', blob: await base64(png) } }] })).isError;
  scene = start(host); ready = true; around(); early.splice(0).forEach(f => f());
}, () => { start({}).trouble('This scene needs a chat app that can show it.'); });
