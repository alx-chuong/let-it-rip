// Everything that gets painted. Plain canvas, no pictures loaded.
export let g;
export const paintOn = ctx => { g = ctx; };
export const P = (c, f) => { g.beginPath(); f(); g.fillStyle = c; g.fill(); };
export const L = (c, w, f) => { g.beginPath(); f(); g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
const R = (x, y, w, h, r) => g.roundRect(x, y, w, h, r);
const INK = '#2b1436';
/** Shapes for a change that runs from 0 to 1: there and back, slowing down, and growing past full size before it settles. */
export const hump = p => Math.sin(Math.PI * p), slow = p => 1 - (1 - p) ** 3, pop = (p, top) => p < .6 ? top * slow(p / .6) : top + (1 - top) * (p - .6) / .4;

/* Ready-made things: about 80 tall, standing on y=0. Each returns where its face goes. */
export const THINGS = {
  sock() { P('#e8573f', () => { g.moveTo(-16, -80); g.lineTo(18, -80); g.lineTo(18, -34); g.quadraticCurveTo(20, -22, 36, -18); g.quadraticCurveTo(50, -12, 44, -2); g.quadraticCurveTo(42, 0, 34, 0); g.lineTo(-2, 0); g.quadraticCurveTo(-18, -2, -17, -22); }); P('#ffe9d2', () => R(-19, -86, 40, 14, 5)); P('#ffc36b', () => { g.rect(-16.4, -64, 34.4, 7); g.rect(-16.6, -50, 34.6, 7); }); P('#b93a2b', () => { g.moveTo(30, -19); g.quadraticCurveTo(52, -12, 44, -1); g.lineTo(32, 0); g.quadraticCurveTo(24, -10, 30, -19); }); P('#b93a2b', () => g.ellipse(-9, -8, 9, 9, 0, 0, 7)); return [0, -34]; },
  mug() { L('#3a86a8', 9, () => g.arc(30, -34, 15, -1.5, 1.5)); P('#4fa3c7', () => R(-30, -64, 60, 64, [4, 4, 14, 14])); P('#3a86a8', () => R(12, -62, 18, 60, [2, 4, 14, 2])); P('#7a4326', () => g.ellipse(0, -63, 29, 6, 0, 0, 7)); L('#bfe3ef', 2.5, () => g.ellipse(0, -63, 29, 6, 0, 0, 7)); L('#ffe9d2', 2, () => { g.moveTo(-19, -64); g.lineTo(-15, -54); g.lineTo(-19, -48); }); return [-5, -32]; },
  toaster() { P('#ffcf86', () => R(-24, -80, 20, 36, 6)); P('#ffcf86', () => R(6, -76, 20, 36, 6)); P('#c9d3d9', () => R(-42, -56, 84, 54, [18, 18, 8, 8])); P('#9fadb6', () => R(20, -56, 22, 54, [2, 18, 8, 2])); P('#eef4f7', () => R(-34, -50, 10, 36, 5)); P('#5b4a5e', () => { R(-38, -5, 14, 5, 2); R(24, -5, 14, 5, 2); }); P('#e8573f', () => R(38, -38, 10, 7, 3)); return [-4, -28]; },
  phone() { P('#2b2438', () => R(-22, -84, 44, 84, 8)); P('#8fd0dc', () => R(-18, -76, 36, 62, 3)); P('#c5ecf1', () => { g.moveTo(-18, -76); g.lineTo(6, -76); g.lineTo(-18, -34); }); L('#2b2438', 1.3, () => { g.moveTo(18, -66); g.lineTo(4, -54); g.lineTo(-3, -60); g.moveTo(4, -54); g.lineTo(8, -38); g.lineTo(18, -34); g.moveTo(8, -38); g.lineTo(-6, -30); }); P('#5a4f6b', () => g.arc(0, -8, 3.5, 0, 7)); return [0, -44]; },
  shoe() { P('#fff3e4', () => R(-46, -12, 94, 12, 6)); P('#3f8f7a', () => { g.moveTo(-42, -12); g.lineTo(-44, -50); g.quadraticCurveTo(-30, -44, -16, -52); g.lineTo(6, -34); g.quadraticCurveTo(44, -32, 46, -12); }); P('#2f7262', () => { g.moveTo(-42, -12); g.lineTo(-44, -50); g.lineTo(-32, -46); g.lineTo(-28, -12); }); P('#fff3e4', () => { g.moveTo(26, -31); g.quadraticCurveTo(45, -28, 46, -12); g.lineTo(24, -12); }); L('#fff3e4', 3, () => { for (let i = 0; i < 3; i++) { g.moveTo(-14 + i * 8, -46 + i * 7); g.lineTo(-20 + i * 9, -37 + i * 7); } }); return [-8, -22]; },
  jacket() { P('#6a5bb0', () => { g.moveTo(-18, -84); g.lineTo(18, -84); g.lineTo(42, -66); g.lineTo(50, -18); g.lineTo(36, -14); g.lineTo(29, -44); g.lineTo(30, 0); g.lineTo(-30, 0); g.lineTo(-29, -44); g.lineTo(-36, -14); g.lineTo(-50, -18); g.lineTo(-42, -66); }); P('#53469a', () => { g.moveTo(2, -84); g.lineTo(18, -84); g.lineTo(42, -66); g.lineTo(50, -18); g.lineTo(36, -14); g.lineTo(29, -44); g.lineTo(30, 0); g.lineTo(2, 0); }); P('#ffe9d2', () => { g.moveTo(-12, -84); g.lineTo(12, -84); g.lineTo(0, -64); }); L('#ffc36b', 2, () => { g.moveTo(0, -64); g.lineTo(0, 0); }); return [0, -44]; },
  plant() { for (const [a, l] of [[-1, 44], [-.45, 54], [0, 58], [.5, 52], [1.05, 42]]) { g.save(); g.translate(0, -34); g.rotate(a); P(a < 0 ? '#5f9a58' : '#4b8450', () => { g.moveTo(0, 0); g.quadraticCurveTo(-12, -l * .6, 0, -l); g.quadraticCurveTo(12, -l * .6, 0, 0); }); g.restore(); } P('#d9774a', () => { g.moveTo(-24, -36); g.lineTo(24, -36); g.lineTo(17, 0); g.lineTo(-17, 0); }); P('#b85c35', () => { g.moveTo(6, -36); g.lineTo(24, -36); g.lineTo(17, 0); g.lineTo(4, 0); }); P('#ea8f62', () => R(-27, -42, 54, 10, 3)); return [0, -18]; },
  bear() { P('#a9693c', () => { g.arc(-19, -74, 10, 0, 7); g.arc(19, -74, 10, 0, 7); }); P('#c98a55', () => g.ellipse(0, -22, 24, 22, 0, 0, 7)); P('#a9693c', () => g.ellipse(-24, -28, 8, 15, .5, 0, 7)); P('#a9693c', () => g.ellipse(24, -28, 8, 15, -.5, 0, 7)); P('#c98a55', () => g.ellipse(-14, -5, 11, 8, 0, 0, 7)); P('#c98a55', () => g.ellipse(14, -5, 11, 8, 0, 0, 7)); P('#c98a55', () => g.arc(0, -60, 24, 0, 7)); P('#f0cfa2', () => g.ellipse(0, -52, 11, 8, 0, 0, 7)); P('#f0cfa2', () => g.ellipse(0, -20, 13, 13, 0, 0, 7)); return [0, -60]; },
  kettle() { L('#4a3552', 7, () => g.arc(0, -50, 24, Math.PI, 0)); P('#d8465e', () => { g.moveTo(26, -40); g.lineTo(52, -54); g.lineTo(56, -48); g.lineTo(32, -16); }); P('#d8465e', () => { g.moveTo(-26, -50); g.lineTo(26, -50); g.quadraticCurveTo(44, -10, 34, 0); g.lineTo(-34, 0); g.quadraticCurveTo(-44, -10, -26, -50); }); P('#b12f49', () => { g.moveTo(10, -50); g.lineTo(26, -50); g.quadraticCurveTo(44, -10, 34, 0); g.lineTo(18, 0); g.quadraticCurveTo(26, -20, 10, -50); }); P('#4a3552', () => R(-26, -55, 52, 7, 3)); return [-4, -26]; },
  document() { P('#fff8ea', () => { g.moveTo(-29, -84); g.lineTo(13, -84); g.lineTo(30, -67); g.lineTo(30, 0); g.lineTo(-29, 0); }); P('#e2cfb4', () => { g.moveTo(13, -84); g.lineTo(30, -67); g.lineTo(13, -67); }); L('#d6bfa3', 3, () => { for (const [y, w] of [[-62, 20], [-54, 34], [-16, 40], [-9, 26]]) { g.moveTo(-20, y); g.lineTo(-20 + w, y); } }); return [0, -36]; },
  folder() { P('#d99a35', () => { g.moveTo(-42, -62); g.lineTo(-12, -62); g.lineTo(-4, -54); g.lineTo(40, -54); g.lineTo(40, -6); g.lineTo(-42, -6); }); P('#fff8ea', () => g.rect(-34, -58, 66, 30)); P('#ffc857', () => R(-44, -46, 88, 46, 5)); P('#eaac3d', () => R(24, -46, 20, 46, [0, 5, 5, 0])); return [-4, -24]; },
  laptop() { P('#4a4560', () => R(-38, -66, 76, 54, 6)); P('#20304a', () => g.rect(-33, -61, 66, 43)); L('#7fd1ae', 2.4, () => { for (const [x, y, w] of [[-28, -55, 16], [-24, -24, 24]]) { g.moveTo(x, y); g.lineTo(x + w, y); } }); L('#ffc36b', 2.4, () => { g.moveTo(-8, -55); g.lineTo(8, -55); }); P('#b9b4cb', () => { g.moveTo(-40, -12); g.lineTo(40, -12); g.lineTo(50, 0); g.lineTo(-50, 0); }); P('#918ba8', () => R(-10, -9, 20, 4, 2)); return [0, -41, '#ffe9d2']; },
  app() { P('#7d5bd0', () => R(-38, -78, 76, 76, 18)); P('#6546b5', () => { g.moveTo(16, -78); g.lineTo(20, -78); g.quadraticCurveTo(38, -78, 38, -60); g.lineTo(38, -20); g.quadraticCurveTo(38, -2, 20, -2); g.lineTo(16, -2); }); P('#e8573f', () => g.arc(36, -76, 13, 0, 7)); g.fillStyle = '#fff'; g.font = '700 15px Almendra, Georgia, serif'; g.textAlign = 'center'; g.fillText('99', 36, -71); return [-4, -42, '#fff3e4']; },
  robot() { L('#6d7f8c', 4, () => { g.moveTo(0, -74); g.lineTo(0, -86); }); P('#e8573f', () => g.arc(0, -88, 5, 0, 7)); P('#a9bcc6', () => R(-28, -74, 56, 40, 9)); P('#8aa0ac', () => R(14, -74, 14, 40, [2, 9, 9, 2])); P('#c9d8df', () => R(-22, -32, 44, 28, 6)); P('#8aa0ac', () => { R(-34, -30, 9, 22, 4); R(25, -30, 9, 22, 4); R(-17, -5, 12, 5, 2); R(5, -5, 12, 5, 2); }); P('#ffc36b', () => { g.arc(-8, -18, 3, 0, 7); g.arc(8, -18, 3, 0, 7); }); return [-2, -56]; },
};
const HAT = { sock: [1, -84, .9], mug: [0, -66, 1], toaster: [-4, -57, 1], phone: [0, -83, .9], shoe: [-28, -48, .8], jacket: [0, -84, .8], plant: [0, -82, .8], bear: [0, -82, 1], kettle: [0, -72, .9], document: [-4, -83, .9], folder: [-24, -61, .8], laptop: [0, -65, .95], app: [-8, -77, .95], robot: [-10, -73, .7] };

/** `o.gaze` moves the eyes by [x, y]. */
export function face(x, y, t, o = {}) {
  const [ex, ey] = o.gaze || [0, 0], ink = o.ink || INK, blink = (t * .37 + Math.abs(x) * .013 + (o.k || 0) * .31) % 1 < .035;
  for (const s of [-1, 1]) {
    if (blink || o.shut) L(ink, 2.6, () => g.arc(x + s * 9, y - 1, 4, .25, 2.9));
    else { P(ink, () => g.arc(x + s * 9 + ex, y + ey, 4.2, 0, 7)); P(o.ink ? INK : '#fff', () => g.arc(x + s * 9 - 1.3 + ex * 1.6, y - 1.5 + ey * 1.6, 1.4, 0, 7)); }
    L(ink, 2, () => { g.moveTo(x + s * 5, y - (o.happy ? 9 : 10)); g.lineTo(x + s * 13, y - (o.happy ? 10 : 7.5)); });
  }
  L(ink, 2.4, () => o.happy ? g.arc(x, y + 6, 5, .35, Math.PI - .35) : g.arc(x, y + 13, 4.5, Math.PI + .35, -.35));
  if (o.tear) { const q = (t * .5 + (o.k || 0) * .3) % 1; g.globalAlpha = 1 - q; P('#a5e0f2', () => { const X = x + 10, Y = y + 5 + q * 22; g.moveTo(X, Y - 6); g.quadraticCurveTo(X + 4.5, Y + 2, X, Y + 4); g.quadraticCurveTo(X - 4.5, Y + 2, X, Y - 6); }); g.globalAlpha = 1; }
}

/* The AI's own drawing: a 100 by 100 square that stands on its bottom edge. Bad shapes are skipped, never thrown. */
const nums = s => (String(s).match(/-?\d+(\.\d+)?/g) || []).map(Number);
function own(d) {
  g.save(); g.scale(.86, .86); g.translate(-50, -100);
  let remaining = 40;
  for (const s of d.shapes) {
    const copies = Number.isInteger(s?.repeat) && s.repeat >= 2 && s.repeat <= 8 ? s.repeat : 1;
    for (let i = 0; i < copies && remaining > 0; i++, remaining--) {
      g.save();
      try {
        paintShape(s, i * (s.dx ?? 0), i * (s.dy ?? 0));
      } catch { /* skip it */ } finally { g.restore(); }
    }
    if (!remaining) break;
  }
  g.restore();
  const f = d.face || { x: 50, y: 60 };
  return [(f.x - 50) * .86, (f.y - 100) * .86, f.light ? '#ffe9d2' : undefined];
}
function paintShape(s, dx, dy) {
  const x = (s.x ?? 0) + dx, y = (s.y ?? 0) + dy;
  const { w = 10, h = 10 } = s; let path = null;
  g.beginPath();
  if (s.kind === 'rect') g.roundRect(x, y, w, h, Math.min(s.r || 0, w / 2, h / 2));
  else if (s.kind === 'ellipse') g.ellipse(x, y, w / 2, h / 2, 0, 0, 7);
  else if (s.kind === 'line') { g.moveTo(x, y); g.lineTo((s.x2 ?? s.x ?? 0) + dx, (s.y2 ?? s.y ?? 0) + dy); }
  else if (s.kind === 'polygon') { const n = nums(s.points); for (let i = 0; i + 1 < n.length; i += 2) g.lineTo(n[i] + dx, n[i + 1] + dy); g.closePath(); }
  else if (s.kind === 'path') { g.translate(dx, dy); path = new Path2D(s.d || ''); }
  else if (s.kind === 'text') { g.font = `700 ${s.size || 14}px Almendra, Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; if (s.fill) g.fillStyle = s.fill; g.fillText(s.text || '', x, y, 96); return; }
  const none = c => !c || c === 'none' || c === 'transparent';
  if (!none(s.fill) || (none(s.stroke) && s.kind !== 'line')) { g.fillStyle = '#b9a4c4'; if (!none(s.fill)) g.fillStyle = s.fill; if (s.kind !== 'line') path ? g.fill(path) : g.fill(); }
  if (s.width !== 0 && (!none(s.stroke) || s.kind === 'line')) { g.strokeStyle = INK; g.strokeStyle = none(s.stroke) ? s.fill || INK : s.stroke; g.lineWidth = s.width ?? 3; g.lineCap = g.lineJoin = 'round'; path ? g.stroke(path) : g.stroke(); }
}
export function thing(v, t, f) {
  if (v.photo) {
    P('#fff8f0', () => R(-37, -88, 74, 88, 4)); g.save(); g.beginPath(); g.rect(-32, -83, 64, 64); g.clip(); g.drawImage(v.photo, -32, -83, 64, 64); g.restore(); return;
  }
  const at = v.drawing?.shapes?.length ? own(v.drawing) : (THINGS[v.look] || THINGS.document)();
  if (f) face(at[0], at[1], t, { ...f, ink: at[2] });
}
export const legs = () => L(INK, 3.2, () => { g.moveTo(-10, -2); g.lineTo(-11, 12); g.lineTo(-17, 12); g.moveTo(10, -2); g.lineTo(11, 12); g.lineTo(17, 12); });
export function hat(k, look) {
  const [x, y, s] = HAT[look] || [0, -80, 1]; g.save(); g.translate(x, y); g.scale(s, s);
  if (k % 2) { P(INK, () => g.ellipse(0, 0, 25, 5, 0, 0, 7)); P(INK, () => R(-14, -24, 28, 24, [5, 5, 0, 0])); P('#c43c5c', () => g.rect(-14, -7, 28, 5)); }
  else { P(INK, () => g.ellipse(0, 0, 28, 6, 0, 0, 7)); P(INK, () => g.arc(0, 0, 14, Math.PI, 0)); P('#ff9d8a', () => g.arc(11, -6, 5.5, 0, 7)); P('#ffd9a0', () => g.arc(11, -6, 2.2, 0, 7)); }
  g.restore();
}
/** An open umbrella over someone who stands on y=0. */
export function umbrella(k) {
  L(INK, 3, () => { g.moveTo(30, -14); g.lineTo(8, -160); }); P(k % 4 ? '#5a3f7d' : '#a8324f', () => { g.moveTo(-44, -112); g.quadraticCurveTo(-36, -156, 6, -158); g.quadraticCurveTo(48, -156, 56, -112); for (const x of [31, 6, -19, -44]) g.quadraticCurveTo(x + 12.5, -121, x, -112); });
  L('rgba(255,233,210,.28)', 1.6, () => { for (const x of [-19, 6, 31]) { g.moveTo(6, -158); g.quadraticCurveTo(x, -146, x, -113); } });
}
export const font = (px, w = 700) => { g.font = `${w} ${px}px Almendra, Georgia, serif`; };
export function fit(t, x, y, w, px, min = 6) {
  do font(px); while (g.measureText(t).width > w && (px -= .5) > min);
  let s = [...t]; while (g.measureText(s.join('')).width > w && s.length > 2) s = s.slice(0, -1);
  g.fillText(s.length < [...t].length ? s.join('').trimEnd() + '…' : t, x, y);
}
const wide = (t, w) => g.measureText(t).width > w;
/** Breaks a text into lines in the font that is set. Past `max` lines the rest stays on the last one. `chop` also breaks a word that is wider than a line, and `whole` breaks only where a browser is sure to. */
function pour(t, w, max, chop, whole) {
  const out = ['']; let gap = '';
  // names such as novel_draft_FINAL may break after their joins as well as at spaces
  for (const q of (whole ? t : t.replace(/([_./-])(?=\S)/g, '$1\u200b')).split(/([^\S\xa0\u202f]+|\u200b)/)) {
    if (!q.trim() || q === '\u200b') { gap = q === '\u200b' ? '' : ' '; continue; }
    const a = out[out.length - 1]; if (a && wide(a + gap + q, w) && out.length < max) out.push(q); else out[out.length - 1] = a ? a + gap + q : q;
    while (chop && wide(out[out.length - 1], w)) { const s = [...out[out.length - 1]]; let n = s.length - 1; while (n > 1 && wide(s.slice(0, n).join(''), w)) n--; if (n < 1) break; out.splice(-1, 1, s.slice(0, n).join(''), s.slice(n).join('')); }
  }
  return out;
}
export function lines(t, w, px, max) { font(px); return pour(t, w, max); }
/** Fits a text into `maxLines` lines: first it wraps, then it shrinks from `px` to `minPx`, and only then is it cut with "…". `face` is a weight and a family. `whole` is for page text: it never counts on a break inside a name, so the page needs no more lines than this. */
export function wrap(text, width, px, maxLines, minPx, face = '700 Almendra', whole = false) {
  const [weight, ...family] = face.split(' ');
  for (;; px = Math.max(minPx, px - .5)) {
    g.font = `${weight} ${px}px "${family.join(' ')}", Georgia, serif`; const last = px <= minPx, ls = pour(text, width, Infinity, last, whole);
    if (ls.length <= maxLines && !ls.some(l => wide(l, width))) return { lines: ls, px, cut: false };
    if (!last) continue;
    const kept = ls.slice(0, maxLines), end = [...kept[kept.length - 1]]; while (end.length > 1 && wide(end.join('').trimEnd() + '…', width)) end.pop();
    kept[kept.length - 1] = end.join('').trimEnd() + '…'; return { lines: kept, px, cut: true };
  }
}
/* The small stones of a cemetery, 80 tall from `a` across to `b`: round on top, pointed, and square with shoulders. */
const TOPS = [
  (a, b) => { g.moveTo(a, 0); g.lineTo(a, -50); g.quadraticCurveTo(a, -80, (a + b) / 2, -80); g.quadraticCurveTo(b, -80, b, -50); g.lineTo(b, 0); },
  (a, b) => { g.moveTo(a, 0); g.lineTo(a, -46); g.quadraticCurveTo(a, -63, (a + b) / 2, -82); g.quadraticCurveTo(b, -63, b, -46); g.lineTo(b, 0); },
  (a, b) => { g.moveTo(a, 0); g.lineTo(a, -62); g.quadraticCurveTo(a + 8, -63, a + 8, -71); g.lineTo(a + 8, -80); g.lineTo(b - 8, -80); g.lineTo(b - 8, -71); g.quadraticCurveTo(b - 8, -63, b, -62); g.lineTo(b, 0); },
];
/** How the stone at place `i` of a cemetery is cut: which top, how many degrees it leans and how tall it is. Only the place decides, so a stone never changes. */
export const cut = i => ({ top: (i + Math.floor(i / 3)) % 3, lean: rnd(i + 1, 3.71) * 6 - 3, tall: .92 + rnd(i + 1, 7.57) * .16 });
export function slab(v, x, y, s, i) {
  const { top, lean, tall } = cut(i), shape = TOPS[top]; g.save(); g.translate(x, y); g.scale(s, s);
  P('rgba(30,15,35,.35)', () => g.ellipse(6, 2, 34, 6, 0, 0, 7)); g.rotate(lean * Math.PI / 180);
  g.save(); g.scale(1, tall); P('#8f8494', () => shape(-26, 27)); P('#cfc3cd', () => shape(-29, 22)); g.restore(); g.translate(0, 40 * (1 - tall));
  g.save(); g.beginPath(); g.ellipse(-3.5, -57, 13, 16, 0, 0, 7); g.fillStyle = '#f3dcc6'; g.fill(); g.clip(); g.translate(-3.5, -45);
  if (v.photo) { g.translate(0, 11); g.scale(.5, .5); } else g.scale(.27, .27);
  thing(v, 0); g.restore(); L('#8f8494', 1.6, () => g.ellipse(-3.5, -57, 13, 16, 0, 0, 7));
  g.fillStyle = '#4a3552'; g.textAlign = 'center'; const ls = lines(v.name, 45, 9.5, 2);
  ls.forEach((l, i) => fit(l, -3.5, (ls.length > 1 ? -28 : -23) + i * 9, 46, 9.5, 5)); if (v.when) fit(v.when, -3.5, -9, 46, 8, 5);
  g.restore();
}
/** The light of a lantern behind a small stone that stands at `x`, `y`. */
export function lantern(x, y, s) {
  const r = 84 * s, Y = y - 38 * s, q = g.createRadialGradient(x, Y, 0, x, Y, r); q.addColorStop(0, 'rgba(255,220,150,.95)'); q.addColorStop(.5, 'rgba(255,214,140,.68)'); q.addColorStop(1, 'rgba(255,206,120,0)');
  g.fillStyle = q; g.fillRect(x - r, Y - r, 2 * r, 2 * r);
}
/* The big stone at the end: 150 by 200, standing on y=0. The front is 138 wide and its middle is 6 left of the stone's. Nothing is written in the lowest 34. */
const ROOM = 122, NAME = '700 Almendra';
/** What the big stone says and in which sizes. It all gets smaller together, then the portrait does, and only then does the epitaph lose its end. */
export function engraving(v) {
  let e; for (const [q, ry, max] of [[0, 27, 4], [.25, 27, 4], [.5, 27, 4], [.75, 27, 4], [1, 27, 4], [1, 22, 4], [1, 22, 3], [1, 22, 2], [1, 22, 1]]) {
    const name = wrap(v.name, ROOM, 17 - 6 * q, 3, 11, NAME), when = v.when ? 11 - 2 * q : 0, text = v.epitaph ? wrap(v.epitaph, ROOM, 11 - 2 * q, max, 9, '400 Almendra') : { lines: [], px: 0 };
    const tall = 13 + 2 * ry + 4 + name.lines.length * name.px * 1.04 + (when && when + 4) + 9 + text.lines.length * text.px * 1.14; e = { ry, name, when, text, tall, spare: Math.max(0, 166 - tall) }; if (tall <= 166) break;
  }
  return e;
}
/** `ink` is how strongly the words show, `s` the size, and `plan` the engraving if it is known already. */
export function stone(v, x, y, { s = 1, ink = 1, plan = engraving(v) } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); P('rgba(30,15,35,.35)', () => g.ellipse(5, 3, 77, 8, 0, 0, 7));
  const top = (a, b) => { g.moveTo(a, 0); g.lineTo(a, -125); g.quadraticCurveTo(a, -200, (a + b) / 2, -200); g.quadraticCurveTo(b, -200, b, -125); g.lineTo(b, 0); };
  P('#8f8494', () => top(-63, 75)); P('#cfc3cd', () => top(-75, 63)); g.translate(-6, -187 + Math.min(14, plan.spare * .35)); const air = Math.min(5, plan.spare * .12); // a short engraving is spread out a little
  const { ry, name, text } = plan, rx = ry === 27 ? 22 : 18, oval = () => g.ellipse(0, ry, rx, ry, 0, 0, 7);
  // a photo is 64 square around 51 up, and covers the whole oval
  g.save(); P('#f3dcc6', oval); g.clip(); const k = v.photo ? ry / 31 : rx / 48; g.translate(0, v.photo ? ry + 51 * k : ry * 1.75); g.scale(k, k); thing(v, 0); g.restore(); L('#8f8494', 2.6, oval);
  g.globalAlpha *= ink; g.fillStyle = '#4a3552'; g.textAlign = 'center'; let at = 2 * ry + 4; const write = (w, face, gap) => { g.font = `${face.split(' ')[0]} ${w.px}px "${face.slice(4)}", Georgia, serif`; for (const l of w.lines) { at += w.px * gap; g.fillText(l, 0, at - w.px * .2); } };
  at += air; write(name, NAME, 1.04); if (plan.when) { at += plan.when + 4 + air; fit(v.when, 0, at - 2, ROOM, plan.when, 6); } L('#8f8494', 1.4, () => { g.moveTo(-20, at + 4.5); g.lineTo(20, at + 4.5); }); at += 9 + air; write(text, '400 Almendra', 1.14);
  g.restore();
}
/** `p` is how far it has grown: the stem first, then the head opens. */
export function flower(x, y, k, s = 1, p = 1) {
  if (p <= 0) return; const stem = Math.min(1, p / .58), head = p <= .58 ? 0 : pop((p - .58) / .42, 1.1);
  const c = ['#ffd9a0', '#ff9d8a', '#fff3e4', '#f2789a', '#c9a5f0'][k % 5]; g.save(); g.translate(x, y); g.scale(s, s); g.save(); g.scale(stem, stem);
  L('#8fae5a', 2.4, () => { g.moveTo(0, 0); g.quadraticCurveTo(k % 2 ? 4 : -4, -12, 0, -22); }); P('#8fae5a', () => g.ellipse(5, -9, 6, 2.6, -.6, 0, 7)); g.restore();
  if (head) { g.translate(0, -24); g.scale(head, head); for (let i = 0; i < 6; i++) P(c, () => g.ellipse(6 * Math.cos(i * 1.047), 6 * Math.sin(i * 1.047), 4.4, 4.4, 0, 0, 7)); P('#c43c5c', () => g.arc(0, 0, 3.4, 0, 7)); } g.restore();
}

/* ---------- the hill, in five kinds of weather ---------- */
const SKY = {
  dusk: { bank: '#21142b', sky: ['#3b1f4a', '#8a3560', '#e8694f', '#ffb36b'], sun: '#ffe2a8', far: ['#b84a62', '#7d3560', '#66294f'], hill: ['#6d6a3f', '#33402f'], rim: 'rgba(255,200,130,.55)', cloud: 'rgba(255,196,150,.38)' },
  rain: { bank: '#1b2530', sky: ['#39465c', '#566880', '#7f93a3', '#a9b8bd'], sun: 'rgba(225,235,235,.35)', far: ['#6d8090', '#526577', '#3d4f62'], hill: ['#5a7355', '#2d4038'], rim: 'rgba(210,230,220,.4)', cloud: 'rgba(48,60,80,.5)' },
  night: { bank: '#0a0f24', sky: ['#0e1433', '#1f2a5c', '#3c4684', '#6a6ba6'], sun: '#f4efd6', far: ['#39407a', '#2a2f61', '#1e2249'], hill: ['#33506a', '#142436'], rim: 'rgba(180,200,255,.45)', cloud: 'rgba(120,130,190,.28)' },
  snow: { bank: '#2b3757', sky: ['#6f86b8', '#9aaed2', '#c8d3e6', '#f3e4e4'], sun: '#fff4dc', far: ['#a9b9d6', '#8d9fc4', '#6c80aa'], hill: ['#f4f7fc', '#b6c6e0'], rim: '#ffffff', cloud: 'rgba(255,255,255,.6)' },
  noon: { bank: '#1d3a2a', sky: ['#3f9fd6', '#74bfe6', '#a9dcf0', '#e9f6ec'], sun: '#fff0a8', far: ['#8cc4b4', '#64a78f', '#478a70'], hill: ['#8cbf4f', '#4a8a3f'], rim: 'rgba(255,255,210,.7)', cloud: 'rgba(255,255,255,.85)' },
};
// what a sky turns toward as the ceremony goes on, and how far; then the height of its sun or moon above the hill line, first and last
const TURN = { dusk: ['night', .6], noon: ['dusk', .45], snow: ['night', .3] }, SUN = { dusk: [78, 14], noon: [150, 70], night: [40, 120], rain: [78, 78], snow: [78, 40] };
const parts = c => c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)).concat(1) : c.match(/[\d.]+/g).map(Number);
const blend = (a, b, q) => { const m = parts(a), n = parts(b), at = i => m[i] + (n[i] - m[i]) * q; return `rgba(${Math.round(at(0))},${Math.round(at(1))},${Math.round(at(2))},${+at(3).toFixed(3)})`; };
const faint = (c, a) => `rgba(${parts(c).slice(0, 3)},${a})`;
/** The colours of a sky at a point in the ceremony. `day` runs from 0, on arrival, to 1, at the stone. A `still` sky, over a cemetery, has its moon and stars out from the start. */
export function light(kind, day = 0, still = false) {
  const name = Object.hasOwn(SKY, kind) ? kind : 'dusk', c = SKY[name], [to, far] = TURN[name] || [name, 0], n = SKY[to], q = far * day, mix = k => Array.isArray(c[k]) ? c[k].map((v, i) => blend(v, n[k][i], q)) : blend(c[k], n[k], q);
  return {
    bank: c.bank, sky: mix('sky'), far: mix('far'), cloud: mix('cloud'), ...(name === 'snow' ? { hill: c.hill, rim: c.rim } : { hill: mix('hill'), rim: mix('rim') }),
    sun: name === 'rain' ? `rgba(225,235,235,${(.35 + .45 * day).toFixed(3)})` : mix('sun'), sunAt: still ? 78 : SUN[name][0] + (SUN[name][1] - SUN[name][0]) * day,
    stars: name === 'night' ? still ? 42 : Math.round(26 + 16 * day) : name === 'dusk' ? 26 : 0, glow: name === 'dusk' && !still ? .4 + .6 * day : 1,
  };
}
const rnd = (i, k) => Math.abs(Math.sin(i * k) * 9375.7) % 1;
export function hill(W, H, base, T, kind, calm, bareHill, day = 0) {
  const c = light(kind, day, bareHill), hy = x => base - 8 - 26 * Math.cos((x - W / 2) / W * 2.6);
  let q = g.createLinearGradient(0, 0, 0, base); [0, .42, .75, 1].forEach((s, i) => q.addColorStop(s, c.sky[i])); g.fillStyle = q; g.fillRect(0, -4, W, H + 4);
  const sx = W * .72, sy = base - c.sunAt; g.globalAlpha = .25; P(c.sun, () => g.arc(sx, sy, 62, 0, 7)); g.globalAlpha = 1; P(c.sun, () => g.arc(sx, sy, 40, 0, 7));
  if (kind === 'night') P(c.sky[2], () => g.arc(sx + 15, sy - 9, 34, 0, 7));
  if (c.stars) { for (let i = 0; i < c.stars; i++) { g.globalAlpha = (.35 + .4 * Math.abs(Math.sin(T * .6 + i))) * c.glow; P('#ffe9d2', () => g.arc(rnd(i + 1, 12.99) * W, 8 + rnd(i + 1, 78.2) * base * .4, i % 3 ? 1 : 1.7, 0, 7)); } g.globalAlpha = 1; }
  for (const [x, y, w] of [[.1, .36, 120], [.55, .24, 150], [.88, .45, 110]]) { const X = (x * W + T * 2) % (W + 200) - 60, Y = base * y; P(c.cloud, () => { g.ellipse(X, Y, w / 2, 8, 0, 0, 7); g.ellipse(X + w * .16, Y - 7, w / 3.4, 9, 0, 0, 7); }); }
  const ridge = (col, y, a, f, k) => P(col, () => { g.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, y + a * Math.sin(x * f + k) + a * .5 * Math.sin(x * f * 2.3 + k)); g.lineTo(W, H); });
  ridge(c.far[0], base - 62, 14, .016, 1); ridge(c.far[1], base - 42, 12, .022, 3);
  for (let i = 0; i < W / 45; i++) { const x = (i + .4) * 46, y = base - 44 + 12 * Math.sin(x * .022 + 3) + 6 * Math.sin(x * .0506 + 3); P(c.far[2], () => { g.moveTo(x - 6, y + 8); g.lineTo(x, y - 18 - i * 7 % 11); g.lineTo(x + 6, y + 8); }); }
  // haze between the far hills and this one
  q = g.createLinearGradient(0, base - 76, 0, base - 8); q.addColorStop(0, faint(c.sky[3], 0)); q.addColorStop(1, faint(c.sky[3], .45)); g.fillStyle = q; g.fillRect(0, base - 76, W, 76);
  q = g.createLinearGradient(0, base - 40, 0, H); q.addColorStop(0, c.hill[0]); q.addColorStop(1, c.hill[1]);
  P(q, () => { g.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, hy(x)); g.lineTo(W, H); });
  L(c.rim, 2.5, () => { for (let x = 0; x <= W + 8; x += 8) x ? g.lineTo(x, hy(x) + 1) : g.moveTo(x, hy(x) + 1); });
  for (let i = 0; i < W * (H - base) / 700; i++) { const x = i * 37.7 % W, y = hy(x) + 12 + i * 29 % (H - base + 8); g.globalAlpha = .55; L(i & 1 ? c.rim : c.hill[1], 1.5, () => { g.moveTo(x, y); g.lineTo(x - 2, y - 6); g.moveTo(x + 2, y); g.lineTo(x + 4, y - 7); }); } g.globalAlpha = 1;
  if (bareHill) return hy;
  const bare = kind === 'snow' || kind === 'rain', leaf = kind === 'noon' ? ['#6cb04a', '#8fcb5c'] : ['#ff8a5c', '#ffc36b'], tx = W * .07; g.save(); g.translate(tx, hy(tx) + 10); g.scale(.9, .9);
  P(INK, () => { g.moveTo(-9, 0); g.quadraticCurveTo(-4, -60, -8, -120); g.lineTo(2, -120); g.quadraticCurveTo(4, -60, 10, 0); }); L(INK, 5, () => { g.moveTo(-3, -84); g.quadraticCurveTo(18, -104, 40, -108); g.moveTo(-4, -100); g.quadraticCurveTo(-20, -124, -26, -140); g.moveTo(-3, -112); g.quadraticCurveTo(8, -140, 22, -152); }); L(INK, 2.5, () => { g.moveTo(24, -105); g.lineTo(36, -122); g.moveTo(14, -140); g.lineTo(6, -156); g.moveTo(-18, -122); g.lineTo(-32, -122); });
  if (!bare) for (let i = 0; i < 9; i++) P(leaf[i % 2], () => g.ellipse([40, 22, -26, 36, 6, -32, 30, -10, 46][i], [-108, -152, -140, -122, -156, -122, -98, -130, -100][i], kind === 'noon' ? 11 : 4, kind === 'noon' ? 8 : 2.6, i, 0, 7));
  if (!bare && !calm && kind !== 'noon') { const f = T * .09 % 1; P(leaf[0], () => g.ellipse(36 + f * 70 + 8 * Math.sin(f * 20), -105 + f * 110, 4, 2.4, f * 12, 0, 7)); }
  g.restore(); return hy;
}
/** The dark slope in front, from `top` down to `H`, that the words and buttons sit on. Its edge and grass stay above `top`, so no gap shows. */
export function bank(W, H, top, kind) {
  const c = light(kind).bank, y = x => top - 4 + 2.5 * Math.sin(x * .021 + 1) + 1.2 * Math.sin(x * .057);
  P(c, () => { g.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, y(x)); g.lineTo(W + 8, H); });
  L(c, 1.8, () => { for (let i = 0; i < W / 7; i++) { const x = i * 7 + rnd(i + 1, 12.99) * 6, h = 4 + rnd(i + 1, 78.2) * 6; g.moveTo(x, y(x) + 2); g.quadraticCurveTo(x, y(x) - h / 2, x + (rnd(i + 1, 3.7) - .5) * 7, y(x) - h); } });
}
/** Darkens the edges of the card a little, by up to a quarter in the corners. The middle is left exactly as it is. */
export function vignette(W, H) {
  g.save(); g.translate(W / 2, H / 2); g.scale(W / 2, H / 2); const q = g.createRadialGradient(0, 0, .74, 0, 0, Math.SQRT2); q.addColorStop(0, 'rgba(16,8,24,0)'); q.addColorStop(1, 'rgba(16,8,24,.25)'); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore();
}
export function weather(W, H, T, kind, calm, day = 0) {
  if (kind === 'rain') L('rgba(225,238,245,.5)', 1.3, () => { for (let i = 0; i < W / 5 * (1 - .7 * day); i++) { const x = rnd(i + 1, 3.7) * (W + 60) - 30, y = (rnd(i + 1, 9.1) * H + (calm ? 0 : T * 420)) % (H + 20) - 10; g.moveTo(x, y); g.lineTo(x - 3, y + 12); } });
  if (kind === 'snow') P('#fff', () => { for (let i = 0; i < W / 6; i++) { const y = (rnd(i + 1, 9.1) * H + (calm ? 0 : T * (18 + i % 5 * 6))) % (H + 10) - 5, x = rnd(i + 1, 3.7) * W + (calm ? 0 : 9 * Math.sin(T + i)); g.moveTo(x + 2, y); g.arc(x, y, 1.2 + i % 3 * .7, 0, 7); } });
}
