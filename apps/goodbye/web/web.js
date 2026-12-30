// The website: pick a prepared send-off, play it, keep the picture. The ceremonies are the ones the chat app plays, from scene.js.
import { start } from '../view/scene.js';
import { P, L, g, paintOn, thing, legs, hat, slab, stone, flower, umbrella, hill, bank, vignette, weather, font } from '../view/art.js';
import { rooftop } from '../view/party.js';
import { newYear } from './new-year.js';
import { years } from '../years.js';
import { CANCELLED, SNOOZE, NEW_YEAR, LAUNCH, RUNNERS, REPO, MEETING, CEMETERY } from '../samples.js';

const $ = id => document.getElementById(id);
const el = (t, o = {}, ...k) => { const e = Object.assign(document.createElement(t), o); e.append(...k); return e; };
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const party = act => ({ act, index: act === 'roast' ? 1 : 0 });
const LIST = [
  { id: 'running-shoes', title: 'My running shoes', data: RUNNERS, side: ['bear', 'sock'] },
  { id: 'side-project', title: 'My abandoned side project', data: REPO, side: ['folder', 'laptop'] },
  { id: 'meeting-email', title: 'The meeting that was an email', data: MEETING, side: ['mug', 'plant'] },
  { id: 'cemetery', title: 'The junk drawer', data: CEMETERY },
  { id: 'weekly-meeting', title: 'The weekly meeting', data: CANCELLED, cue: party('flight'), age: .75 },
  { id: 'snooze', title: 'My snooze habit', data: SNOOZE, cue: party('toast'), age: 2 },
  { id: 'beta', title: 'A product beta', data: LAUNCH, cue: party('roast'), age: 2 },
  { id: 'new-year', title: 'New Year', data: newYear(NEW_YEAR), cue: party('cheer'), age: 3.3 },
];
const file = v => `let-it-rip-${v.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${v.cue ? 'poster' : 'memorial'}.png`;

/* ---------- pictures on the front page, painted with the same art as the scenes ---------- */
/** One guest in a black hat, or the departed without one. */
const stand = (v, x, y, s, t, k) => { g.save(); g.translate(x, y); g.scale(s, s); P('rgba(30,15,35,.35)', () => g.ellipse(2, 13, 34, 8, 0, 0, 7)); if (k != null) { g.rotate(Math.sin(t * 1.1 + k * 1.7) * .035); legs(); } thing(v, t, { k: k ?? 0, tear: k === 0 }); if (k != null) hat(k, v.look); g.restore(); };
const cast = v => ({ ...v, stickers: [{ x: -26, y: 43, k: 0 }, { x: 26, y: 43, k: 1 }], bursts: [{ x: .13, y: .2, k: 0, time: -9 }, { x: .88, y: .2, k: 3, time: -9 }], cargo: 1 });
function funeral(v, W, H, t) {
  const { sky } = v.data, base = H - 74, mid = W / 2, wide = W > 300; hill(W, H, base, t, sky, !t, !wide, .1);
  if (sky === 'rain') for (const s of [-1, 1]) { g.save(); g.translate(mid + s * (wide ? 100 : 70), base + 24); g.scale(.52, .52); umbrella(s + 1); g.restore(); }
  v.side.forEach((look, i) => stand({ look }, mid + (i ? 1 : -1) * (wide ? 100 : 70), base + 24, .52, t, i));
  stand(v.data, mid, base + 50, wide ? 1.1 : .95, t); flower(mid - 48, base + 62, 1, .8); flower(mid + 50, base + 64, 3, .8);
  weather(W, H, t, sky, !t); vignette(W, H);
}
function yard(v, W, H, t) {
  hill(W, H, H - 78, t, 'night', !t, true); const all = v.data.graves, n = W < 440 ? 5 : all.length;
  all.slice(0, n).forEach((q, i) => slab({ ...q, when: years(q) }, W * (i + .5) / n, H - 38 + (i % 2 ? 14 : 0) - 9 * Math.sin(i / (n - 1) * 3.14), n === 5 ? .95 : 1.02, i)); vignette(W, H);
}
/** Paints `draw(W, H, t)` on a canvas whose width counts as `units`, or whose height does if `tall`. */
function paint(cv, units, draw, t = 0, tall) {
  const { clientWidth: w, clientHeight: h } = cv; if (!w || !h) return; const r = Math.min(2, devicePixelRatio || 1), k = tall ? h / units : w / units;
  const W = Math.round(w * r), H = Math.round(h * r); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const ctx = cv.getContext('2d'); paintOn(ctx); ctx.setTransform(r * k, 0, 0, r * k, 0, 0); ctx.clearRect(0, 0, w / k, h / k); ctx.save(); draw(w / k, h / k, t); ctx.restore();
}
/** The front page's own scene: a grave that is ready and a rocket that is, too. `t` runs to 1.6 while everyone arrives. */
function dusk(W, H, t) {
  const q = Math.min(1.1, Math.max(.62, W / 620)), base = H - 74, x = W * (W < 420 ? .2 : .21), come = Math.min(1, t / 1.5), late = i => (1 - (1 - Math.min(1, come * 1.4 - i * .12)) ** 3), hop = i => come < 1 ? Math.abs(Math.sin(come * 22 + i)) * 9 : 0;
  hill(W, H, base, 1, 'dusk', true, true, .35);
  g.save(); g.translate(x, base + 6); g.scale(q * .86, q * .86);
  stone({ name: 'Anything at all', when: 'until today', epitaph: 'It had a good run.', look: 'kettle' }, 0, 0);
  P('#5d382b', () => { g.moveTo(-64, 20); g.quadraticCurveTo(-30, -10, 0, -10); g.quadraticCurveTo(34, -10, 66, 20); g.quadraticCurveTo(0, 34, -64, 20); });
  g.save(); g.translate(48, 10); g.rotate(.22); L('#b9774a', 6, () => { g.moveTo(0, 0); g.lineTo(0, -92); }); L('#b9774a', 6, () => { g.moveTo(-11, -94); g.lineTo(11, -94); }); P('#9fadb6', () => g.roundRect(-13, -14, 26, 30, [4, 4, 13, 13])); g.restore();
  P('#5d382b', () => g.ellipse(46, 20, 26, 8, 0, 0, 7)); flower(-40, 34, 1, 1.1); flower(-14, 42, 3, 1.2); flower(16, 40, 0, 1.1);
  g.restore();
  [['sock', 0], ['bear', 1]].forEach(([look, i]) => { const to = x + [-112, 116][i] * q * .86; if (to < 14 || to > W * .5 - 24) return; stand({ look }, (i ? to + 40 * (1 - late(i)) : to - 160 * (1 - late(i))), base + 34 + i * 7 - hop(i), .82 * q, 1, i); });
  bank(W, H, H - 13, 'dusk');
  // the other half of the evening, behind a slanted edge
  const cut = [W * .53, W * .47]; g.save(); g.beginPath(); g.moveTo(cut[0], 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(cut[1], H); g.clip();
  g.translate(W * .46, 0); const w = W * .56; rooftop(w, H, H + 40, { ...cast(CANCELLED), guests: CANCELLED.guests.slice(0, 2) }, { act: 'decorate' }, t, t ? t : .4); g.restore();
  L('#ffcf62', 3, () => { g.moveTo(cut[0], -4); g.lineTo(cut[1], H + 4); });
}

const cards = new Map(), open = location => LIST.find(v => '#' + v.id === location.hash);
for (const v of LIST) {
  const cv = el('canvas'), yours = v.data.graves, line = yours ? 'Seven small graves to visit.' : v.cue ? v.data.stamp : v.data.epitaph;
  const a = el('a', { href: '#' + v.id }, cv, el('span', {}, el('b', { textContent: yours ? 'Explore the junk drawer' : v.title }), el('i', { textContent: line })));
  yours ? $('yard').append(a) : $(v.cue ? 'hurrah' : 'goodbye').querySelector('ul').append(el('li', {}, a));
  const draw = t => {
    if (yours) return paint(cv, cv.clientWidth < 420 ? 400 : 600, (W, H, t) => yard(v, W, H, t), t);
    if (v.cue) return paint(cv, 400, (W, H, t) => rooftop(W, H, H, cast(v.data), v.cue, v.age + (v.cue.act === 'cheer' ? t % 6 : 0), t), t);
    paint(cv, cv.clientWidth > cv.clientHeight ? 400 : 200, (W, H, t) => funeral(v, W, H, t), t);
  };
  cards.set(v, { a, draw });
  // a picture moves only while someone points at it or has the focus on it
  let frame, from; const on = { hover: false, focus: false };
  const tick = t => { from ??= t; draw((t - from) / 1000); frame = requestAnimationFrame(tick); };
  const set = (k, yes) => { on[k] = yes; const go = (on.hover || on.focus) && !calm.matches && !$('pick').hidden; if (go && !frame) { from = undefined; frame = requestAnimationFrame(tick); } else if (!go && frame) { cancelAnimationFrame(frame); frame = 0; draw(0); } };
  a.onpointerenter = e => { if (e.pointerType === 'mouse') set('hover', true); }; a.onpointerleave = () => set('hover', false);
  a.onfocus = () => set('focus', a.matches(':focus-visible')); a.onblur = () => set('focus', false); cards.get(v).still = () => { set('hover', false); set('focus', false); };
}
const front = () => { if ($('pick').hidden) return; for (const c of cards.values()) c.draw(0); hero(calm.matches ? 1.6 : age); };
let age = 0; const hero = t => paint($('dusk'), 300, dusk, t, true);
function arrive() { // once, when the page opens; `age` is 1.6 as soon as it is over, skipped or interrupted
  let from; const tick = t => { if (age >= 1.6) return; from ??= t; age = calm.matches ? 1.6 : Math.min(1.6, (t - from) / 1000); hero(age); requestAnimationFrame(tick); }; requestAnimationFrame(tick);
}

/* ---------- playing one ---------- */
const host = {};
const scene = start(host); scene.rest(); // it sleeps until somebody picks something
scene.layout({ full: true, canFull: false, closer: 2 });
let now = null, opened = false, turn = 0; // `turn` changes with every start and exit, so that a slow picture knows it is late

const tell = (text, png) => { const drop = () => { $('told').replaceChildren(); ($('acts').querySelector('.go') ?? $('acts').lastElementChild)?.focus({ preventScroll: true }); };
  $('told').replaceChildren(el('div', {}, el('span', { textContent: text }), ...(png ? [el('button', { type: 'button', textContent: 'Open the picture', onclick: () => show(png) })] : []), el('button', { type: 'button', textContent: '×', ariaLabel: 'Dismiss', className: 'x', onclick: drop }))); };
/** Shown from a data: address, because the site's content policy blocks pictures from blob: ones. */
function show({ png, name }) {
  const mine = turn, r = new FileReader(), box = $('picture'), img = box.querySelector('img'); r.onload = () => { if (mine !== turn) return; img.src = r.result; img.alt = `The souvenir of ${name}`; if (!box.open) box.showModal(); }; r.onerror = () => mine === turn && tell('The picture wouldn’t open. Try saving it again.'); r.readAsDataURL(png);
}
$('picture').querySelector('button').onclick = () => $('picture').close();
$('picture').onclose = () => { $('picture').querySelector('img').removeAttribute('src'); };
host.savePicture = async (png, name) => {
  const v = LIST.find(v => v.data.name === name), here = v === now, kept = { png, name };
  try {
    const link = el('a', { download: file(v), href: URL.createObjectURL(png) }); link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    if (here) tell('Your picture is downloading.', kept); return true;
  } catch { if (here) tell('The download didn’t start. Try again, or open the picture.', kept); return false; }
};

function begin(v) { turn++; scene.rest(); $('told').replaceChildren(); if ($('picture').open) $('picture').close(); v.cue ? scene.party(v.data) : v.data.graves ? scene.cemetery(v.data) : scene.funeral(v.data); }
const main = () => ($('acts').querySelector('.go'))?.focus({ preventScroll: true });
function route() {
  const v = open(location), was = now, picking = !v; if (v && v === now) return; now = v ?? null; if (v) age = 1.6;
  for (const c of cards.values()) c.still(); $('pick').hidden = !picking; $('play').hidden = picking; document.title = (v ? v.title + ' | ' : '') + 'Let It RIP' + (v ? '' : ' | Play a send-off');
  if (picking) { turn++; scene.rest(); $('told').replaceChildren(); if ($('picture').open) $('picture').close(); front(); if (was) cards.get(was).a.focus(); return; }
  const at = LIST.indexOf(v), after = LIST[(at + 1) % LIST.length], stay = document.activeElement; $('which').value = v.id; $('next').href = '#' + after.id; $('next').setAttribute('aria-label', `Next send-off: ${after.title}`); $('photos').hidden = !!v.data.graves;
  begin(v); if (!was) scrollTo(0, 0); if (opened && ![$('which'), $('next')].includes(stay)) main(); // the page itself just opening leaves the focus alone
}
for (const [label, some] of [['A proper goodbye', v => !v.cue && !v.data.graves], ['Cemetery', v => v.data.graves], ['The Last Hurrah', v => v.cue]]) $('which').append(el('optgroup', { label }, ...LIST.filter(some).map(v => el('option', { value: v.id, textContent: v.title }))));
$('which').onchange = () => { location.hash = $('which').value; };
$('again').onclick = () => { begin(now); };
addEventListener('hashchange', route);
new ResizeObserver(front).observe($('pick'));
document.fonts.ready.then(front); Promise.all(['700 20px Almendra', '400 20px Almendra'].map(f => document.fonts.load(f))).then(front, () => {});
route(); opened = true; if (calm.matches) age = 1.6; if (!now) arrive(); calm.addEventListener?.('change', front);
