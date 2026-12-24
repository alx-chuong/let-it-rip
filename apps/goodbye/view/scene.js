// The ceremony and the cemetery. Knows nothing about MCP: `host` carries whatever the app around it can do.
import { P, L, g, paintOn, thing, legs, hat, slab, flower, hill, bank, weather, fit, font, wrap, THINGS } from './art.js';
import { years } from '../years.js';

const $ = id => document.getElementById(id);
const el = (t, o = {}, ...k) => { const e = Object.assign(document.createElement(t), o); e.append(...k); return e; };
const calm = !!self.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ASK = { lower: ['Let it down gently.', 'Drag the box down, or use the button.'], fill: ['Now the earth.', 'Rub the grave with your finger, or use the button.'], flowers: ['Leave a flower.', 'Tap the ground, as many as you like.'] };
// caption type: the name and epitaph, then everything else, then the small second line; ACTS is the height of the buttons under them
const BIG = '600 Grenze Gotisch', TEXT = '400 Grenze', SMALL = 17, ACTS = 62;
const LAST = { leaving: 'See you around.', dying: 'Not dead yet.', should_go: 'I’m still here.' };

/* ---------- a small music box ---------- */
let ac, quiet = false;
function note(f, t = 0, v = .12, l = 1.6) {
  if (quiet) return;
  try {
    ac ??= new (self.AudioContext || self.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    for (const [m, q] of [[1, 1], [3, .22], [5.4, .07]]) { const o = ac.createOscillator(), e = ac.createGain(), s = ac.currentTime + t; o.frequency.value = f * m; e.gain.setValueAtTime(0, s); e.gain.linearRampToValueAtTime(v * q, s + .008); e.gain.exponentialRampToValueAtTime(.0001, s + l / m ** .5); o.connect(e).connect(ac.destination); o.start(s); o.stop(s + l); }
  } catch { /* no sound here */ }
}
const TUNE = [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 220, 261.6], [130.8, 196, 329.6]];
const chord = i => { const c = TUNE[i % 5]; note(c[0], 0, .12, 2.6); note(c[1], .16, .09); note(c[2], .32, .1); note(c[2] * 2, .7, .05); };

const ICON = { on: 'M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11', off: 'M4 10v4h4l5 4V6L8 10zM17 10l4 4M21 10l-4 4', big: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', small: 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' };
const icon = (b, k) => { b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`; };

export function start(host = {}) {
  const cv = $('c'), ctx = cv.getContext('2d'); paintOn(ctx);
  // W and H are the scene, in its own units; C is the whole card, which goes on below the scene as the bank
  let W = 400, H = 340, C = 480, S = 1, T = 0, need = true, mode = 'wait', D = { name: '', sky: 'dusk' };
  let step = 'arrive', line = 0, drop = 0, soil = 0, stone = 0, came = 0, up = 0, auto = false, clods = [], held = null, flowers = [], pick = 0;
  const base = () => mode === 'cemetery' ? H - 44 - (rows() - 1) * gap() : H - 86, gx = () => W / 2;

  /* ---------- words and buttons ---------- */
  const say = (t, small, big) => { const s = $('say'); s.classList.toggle('big', !!big); s.replaceChildren(el('span', { textContent: t }), ...(small ? [el('small', { textContent: small })] : [])); if (s.offsetHeight > cap) layout(layout.last); };
  const under = v => [v.name, years(v)].filter(Boolean).join(', '), arrival = () => [D.name, years(D) || 'Everyone is here.', true], ending = v => [v.epitaph, under(v), true];
  /** Every caption that will be shown, so that the card can take the height of the tallest one and keep it. */
  const captions = () => mode === 'cemetery' ? D.graves.map(ending) : mode === 'funeral' ? [arrival(), ...D.eulogy.map(t => [t]), ...Object.values(ASK), ending(D)] : [];
  let cap = 78, measured = 0;
  const across = () => clamp($('stage').clientWidth - 32, 100, 640), count = (t, px, face) => wrap(t, across(), px, Infinity, px, face).lines.length;
  /** The largest size at which no text needs more than `max` lines. */
  const largest = (list, sizes, max, face) => sizes.find(px => list.every(t => count(t, px, face) <= max)) ?? sizes.at(-1);
  const bigSize = list => { const px = largest(list, [28, 24, 21], 3, BIG); $('say').style.setProperty('--big', `${px}px`); return px; };
  function measure() {
    if (measured === across()) return; measured = across(); paintOn(ctx);
    const all = captions(), of = big => all.filter(c => !!c[2] === big).map(c => c[0]), big = bigSize(of(true)), px = largest(of(false), [23, 20, 18], 5, TEXT); $('say').style.setProperty('--text', `${px}px`);
    cap = Math.max(78, ...all.map(([t, small, b]) => Math.ceil(22 + (b ? count(t, big, BIG) * big * 1.1 : count(t, px, TEXT) * px * 1.24) + (small ? 2 + count(small, SMALL, TEXT) * SMALL * 1.24 : 0))));
  }
  const B = (t, f, c = '') => { const b = el('button', { type: 'button', textContent: t, className: c }); b.onclick = () => { if (b.getAttribute('aria-disabled') !== 'true') f(b); }; return b; };
  // the keyboard focus stays on the same button if it is still there, or else moves to the main one
  const acts = (...k) => { const had = $('acts').contains(document.activeElement) && document.activeElement.textContent; $('acts').replaceChildren(...k); if (had) (k.find(b => b.textContent === had) ?? k.find(b => b.className === 'go') ?? k.at(-1))?.focus({ preventScroll: true }); need = true; host.resized?.(); };
  // aria-disabled, because a button that is really disabled drops the keyboard focus that acts() passes on
  const busy = (b, on = true) => b.setAttribute('aria-disabled', on);
  $('mute').onclick = () => { quiet = !quiet; icon($('mute'), quiet ? 'off' : 'on'); $('mute').setAttribute('aria-label', quiet ? 'Turn sound on' : 'Turn sound off'); }; icon($('mute'), 'on');
  $('full').onclick = () => host.toggleFull?.();
  const label = t => cv.setAttribute('aria-label', t);

  /** `first` is the caption a result opens with, which takes over from the waiting one without a fade. */
  function go(s, first = false) {
    $('say').classList.toggle('still', first); step = s; auto = calm && (s === 'lower' || s === 'fill') ? false : auto; need = true;
    if (s === 'arrive') {
      label(`${D.name} on a hill, with mourners arriving`); say(...arrival());
      acts(...(host.photos === false ? [] : [B('Use a photo', () => $('file').click())]), B('Begin', () => { line = 0; chord(0); go('words'); }, 'go'));
    }
    if (s === 'words') { say(D.eulogy[line]); acts(B(line < D.eulogy.length - 1 ? 'Go on' : 'Close the lid', () => { line++; chord(line); line < D.eulogy.length ? go('words') : (drop = 0, auto = false, go('lower')); }, 'go')); }
    if (s === 'lower') { label('A closed box over an open grave'); say(...ASK.lower); acts(B('Lower the box', b => { busy(b); auto = true; if (calm) landed(); }, 'go')); }
    if (s === 'fill') { say(...ASK.fill); acts(B('Fill it in', b => { busy(b); auto = true; if (calm) filled(); }, 'go')); }
    if (s === 'flowers') { label('A filled grave'); say(...ASK.flowers); acts(B('Raise the stone', () => { const left = flowers.length; if (!left) flowers.push({ x: .5, y: 34, k: 0 }); stone = calm ? 1 : .001; up = 0; chord(4); go('done'); host.finished?.({ flowers: left, photo: !!D.photo }); save(); }, 'go')); }
    if (s === 'done') {
      label(`The headstone of ${D.name}. ${D.epitaph}`); say(...ending(D));
      acts(B('Hold it again', () => { flowers = []; came = calm ? 1 : 0; stone = soil = drop = line = 0; go('arrive'); }), ...(host.savePicture ? [B('Save the picture', b => { busy(b); stone = up = 1; picture().toBlob(async p => { const ok = await host.savePicture(p, D.name).catch(() => false); busy(b, false); b.textContent = ok ? 'Saved' : 'Not saved'; need = true; }, 'image/png'); }, 'go')] : []));
    }
    if (s === 'visit') { const v = D.graves[pick]; label(`${D.title}: a hillside with ${D.graves.length} headstones. Showing ${v.name}`); say(...ending(v)); acts(...(D.graves.length > 1 ? [B('Previous', () => visit(pick - 1)), B('Next', () => visit(pick + 1), 'go')] : [])); }
  }
  const visit = i => { pick = (i + D.graves.length) % D.graves.length; chord(pick); go('visit'); };
  const save = () => host.remember?.({ v: 1, step: 'done', flowers: flowers.slice(0, 40).map(f => ({ x: +f.x.toFixed(3), y: Math.round(f.y), k: f.k })) });

  /* ---------- painting ---------- */
  const per = () => clamp(Math.floor((W - 30) / 72), 3, 8), rows = () => Math.ceil(D.graves.length / per()), gap = () => rows() > 1 ? clamp((H - 174) / (rows() - 1), 24, 66) : 66;
  function plots() {
    const n = D.graves.length, p = per(), out = [];
    for (let i = 0; i < n; i++) { const r = Math.floor(i / p), k = Math.min(p, n - r * p), x = W / 2 + (i % p - (k - 1) / 2) * (W - 34) / p + (r & 1 && k === p ? 8 : 0); out.push({ v: D.graves[i], i, x, y: Math.max(hy(x) + 14, base() + 2) + r * gap(), s: .66 + r * .035 }); } return out;
  }
  let hy = () => 0;
  function crowd() {
    const list = D.crowd, n = list.length; list.forEach((m, i) => {
      const left = i % 2 === 0, j = i >> 1, tx = gx() + (left ? -1 : 1) * (101 + j * 67), arr = clamp(came * 1.5 - i * .12, 0, 1), from = left ? -60 : W + 60, x = from + (tx - from) * arr;
      if (tx < 24 || tx > W - 24) return; const hop = arr < 1 && !calm ? -Math.abs(Math.sin(arr * 26)) * 12 : 0;
      g.save(); g.translate(x, base() + 20 + j * 12 + hop); g.rotate(calm ? 0 : Math.sin(T * 1.1 + i * 1.7) * .035); g.scale(.71, .71); P('rgba(30,15,35,.3)', () => g.ellipse(2, 13, 32, 6, 0, 0, 7)); legs(); thing({ look: m.look }, T, { k: i, tear: i % 2 === 0 && step !== 'done', shut: step === 'fill' && i % 3 === 0 }); hat(i, m.look); g.restore();
      if (m.label && arr === 1) tag(m.label, x, base() + 40 + j * 12, 84);
    });
  }
  function tag(t, x, y, w) { font(11.5); const m = Math.min(w, g.measureText(t).width) + 10; const X = clamp(x, m / 2 + 3, W - m / 2 - 3); P('rgba(43,20,54,.72)', () => g.roundRect(X - m / 2, y - 9, m, 14, 7)); g.fillStyle = '#ffe9d2'; g.textAlign = 'center'; fit(t, X, y + 1.8, w, 11.5, 8); }
  const HX = 54, hole = () => { P('#4a2c25', () => g.ellipse(gx(), base() + 20, HX + 9, 17, 0, 0, 7)); P('#1f0f1c', () => g.ellipse(gx(), base() + 21, HX, 13, 0, 0, 7)); };
  function pile(a) {
    if (a <= 0) return; const x = gx(), y = base() + 22;
    P('#5d382b', () => { g.moveTo(x - HX - 10, y + 6); g.quadraticCurveTo(x - 34, y - 8 - 24 * a, x, y - 10 - 24 * a); g.quadraticCurveTo(x + 34, y - 8 - 24 * a, x + HX + 10, y + 6); g.quadraticCurveTo(x, y + 20, x - HX - 10, y + 6); });
    P('#7a4c38', () => { g.moveTo(x - HX + 4, y); g.quadraticCurveTo(x - 26, y - 8 - 22 * a, x - 2, y - 9 - 22 * a); g.quadraticCurveTo(x + 4, y - 6, x - HX + 4, y); });
    for (let i = 0; i < 14; i++) P(i & 1 ? '#42261f' : '#8d5c45', () => g.arc(x - 46 + i * 7, y + 2 - Math.sin(i / 13 * 3.14) * 18 * a + i * 5 % 7, 2.2, 0, 7));
  }
  function box(y, lid) {
    g.save(); g.translate(gx(), y); P('#b9774a', () => g.roundRect(-46, -40, 92, 42, 3)); P('#9a5e38', () => g.roundRect(-46, -10, 92, 12, 3));
    if (!lid) { P('#6e3f26', () => g.roundRect(-41, -44, 82, 12, 2)); g.save(); g.beginPath(); g.rect(-70, -160, 140, 126); g.clip(); g.translate(0, -16); g.scale(.86, .86); thing(D, T, { shut: true }); g.restore(); P('#b9774a', () => g.rect(-46, -36, 92, 30)); }
    else { P('#d18f5e', () => g.roundRect(-50, -50, 100, 16, 3)); L('#c43c5c', 5, () => { g.moveTo(0, -50); g.lineTo(0, 2); }); P('#c43c5c', () => { g.ellipse(-9, -55, 10, 6, .5, 0, 7); g.ellipse(9, -55, 10, 6, -.5, 0, 7); }); }
    if (!lid) { g.fillStyle = '#4a2414'; g.textAlign = 'center'; const n = wrap(D.name, 82, 13, 2, 8.5); n.lines.forEach((l, i) => g.fillText(l, 0, -14 + (i - (n.lines.length - 1) / 2) * n.px)); } g.restore();
  }
  /** A paint that fails is skipped, and only the first one is reported. Restoring more often than was saved does nothing, so this always gets back to where it began. */
  let told = false; const paint = still => { ctx.save(); try { draw(still); ctx.restore(); } catch (e) { for (let i = 0; i < 40; i++) ctx.restore(); if (!told) console.error(e); told = true; } };
  function draw(still) {
    paintOn(ctx); const r = cv.width / W; g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, C); view(still); if (!still) bank(W, C, H, D.sky);
  }
  /** What gets saved: the scene as it stands, without the bank, whose words are not part of the picture. */
  function picture() { paint(true); const p = el('canvas', { width: cv.width, height: Math.round(cv.width / W * H) }); p.getContext('2d').drawImage(cv, 0, 0); paint(); return p; }
  function view(still) {
    const b = base(), x = gx(); hy = hill(W, H, b, calm ? 0 : T, D.sky, calm, mode === 'cemetery');
    if (mode === 'cemetery') {
      font(27); g.fillStyle = D.sky === 'noon' || D.sky === 'snow' ? '#2b1436' : '#ffe9d2'; g.textAlign = 'left'; g.font = '600 27px "Grenze Gotisch", Grenze, Georgia, serif'; g.fillText(D.title, 16, 34, W - 80);
      for (const p of plots()) { if (p.i === pick) { g.save(); g.shadowBlur = 0; P('rgba(255,226,168,.55)', () => g.ellipse(p.x - 2, p.y - 38 * p.s, 44 * p.s, 54 * p.s, 0, 0, 7)); g.restore(); } slab({ ...p.v, when: years(p.v) }, p.x, p.y - (p.i === pick && !calm ? 3 : 0), p.s); }
      return weather(W, H, T, D.sky, calm);
    }
    if (mode === 'wait') { g.save(); g.translate(x, b + 44); g.scale(.9, .9); P('rgba(30,15,35,.35)', () => g.ellipse(2, 13, 32, 6, 0, 0, 7)); legs(); thing({ look: 'mug' }, T, {}); hat(1, 'mug'); g.restore(); return weather(W, H, T, D.sky, calm); }
    if (step === 'arrive') { crowd(); g.save(); g.translate(x, b + 50); g.scale(1.25, 1.25); P('rgba(30,15,35,.4)', () => g.ellipse(3, 1, 46, 8, 0, 0, 7)); thing(D, T, {}); g.restore(); }
    if (step === 'words') { hole(); crowd(); box(b - 8 + (calm ? 0 : Math.sin(T * 1.4) * 1.5)); }
    if (step === 'lower') { hole(); g.save(); g.beginPath(); g.rect(0, 0, W, b + 21); g.ellipse(x, b + 21, HX, 13, 0, 0, Math.PI); g.clip(); const y = b - 34 + drop * 100; L('#ffe2a8', 2.5, () => { g.moveTo(x - 34, y - 40); g.lineTo(x - 90, b - 118); g.moveTo(x + 34, y - 40); g.lineTo(x + 90, b - 118); }); box(y, true); g.restore(); crowd(); }
    if (step === 'fill') { if (soil < .2) hole(); pile(Math.max(.001, soil)); crowd(); for (const c of clods) P(c.k ? '#7a4c38' : '#5d382b', () => g.arc(c.x, c.y, c.r, 0, 7)); }
    if (step === 'flowers' || step === 'done') {
      crowd(); const alive = !!LAST[D.status];
      if (stone > 0) {
        if (alive && up > 0) { const q = calm ? 1 : 1 - (1 - up) ** 3; g.save(); g.translate(x + 62, b + 8 - q * 58); g.rotate(.2); g.scale(.72, .72); thing(D, T, { happy: true }); g.restore(); }
        g.save(); g.beginPath(); g.rect(0, 0, W, b + 12); g.clip(); slab({ ...D, when: years(D) }, x, b + 6 + (1 - stone) * 150, 1.75); g.restore();
        if (alive && up >= 1 && !still) { font(15); const t = LAST[D.status], w = g.measureText(t).width + 20, X = clamp(x + 108, w / 2 + 4, W - w / 2 - 4), Y = b - 138; P('#fff8f0', () => { g.roundRect(X - w / 2, Y - 14, w, 26, 13); g.moveTo(x + 78, Y + 10); g.lineTo(x + 74, Y + 24); g.lineTo(x + 92, Y + 10); }); g.fillStyle = '#2b1436'; g.textAlign = 'center'; g.fillText(t, X, Y + 4); }
      }
      pile(stone > 0 ? .35 : 1); for (const f of flowers) flower(f.x * W, b + f.y, f.k, 1.05);
    }
    weather(W, H, T, D.sky, calm);
  }

  /* ---------- hands ---------- */
  const spot = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / S, (e.clientY - r.top) / S]; };
  cv.addEventListener('pointerdown', e => {
    const [x, y] = spot(e); held = [x, y, drop]; try { cv.setPointerCapture(e.pointerId); } catch { /* fine without */ }
    if (mode === 'cemetery') { const h = plots().filter(p => Math.abs(p.x - x) < 28 && y < p.y + 6 && y > p.y - 82 * p.s).pop(); if (h) visit(h.i); }
  });
  cv.addEventListener('pointermove', e => {
    if (!held || mode !== 'funeral') return; const [x, y] = spot(e);
    if (step === 'lower' && !auto) { drop = clamp(held[2] + (y - held[1]) / 100, 0, 1); need = true; if (drop >= 1) return landed(); }
    if (step === 'fill' && !auto && Math.abs(x - gx()) < 130 && Math.abs(y - base()) < 120) { const m = Math.hypot(x - held[0], y - held[1]); held = [x, y, 0]; throwIn(m); }
  });
  cv.addEventListener('pointerup', e => {
    const h = held; held = null; if (!h || mode !== 'funeral' || step !== 'flowers' || flowers.length >= 40) return; const [x, y] = spot(e); if (Math.hypot(x - h[0], y - h[1]) > 14) return;
    flowers.push({ x: x / W, y: clamp(y - base() + 10, 12, 76), k: flowers.length }); note([523, 587, 659, 784, 880][flowers.length % 5], 0, .08, 1); need = true;
  });
  cv.addEventListener('pointercancel', () => { held = null; });
  const landed = () => { if (step !== 'lower') return; held = null; auto = false; soil = 0; clods = []; note(82, 0, .3, .5); go('fill'); };
  const throwIn = m => { soil = Math.min(1, soil + m / 700); for (let i = 0; i < Math.min(5, m / 3) && clods.length < 90; i++) clods.push({ x: gx() + (Math.random() - .5) * 90, y: base() - 70 - Math.random() * 40, v: 0, r: 2 + Math.random() * 3.5, k: i & 1 }); if (Math.random() < .25) note(70 + Math.random() * 30, 0, .12, .14); if (soil >= 1) filled(); };
  const filled = () => { if (step !== 'fill') return; auto = false; held = null; stone = 0; chord(3); go('flowers'); };
  $('file').onchange = () => {
    const f = $('file').files?.[0]; if (!f) return; const u = URL.createObjectURL(f), i = new Image();
    i.onload = () => { const c = el('canvas', { width: 360, height: 360 }), m = Math.min(i.naturalWidth, i.naturalHeight); c.getContext('2d').drawImage(i, (i.naturalWidth - m) / 2, (i.naturalHeight - m) / 2, m, m, 0, 0, 360, 360); D.photo = c; URL.revokeObjectURL(u); say(D.name, 'The photo stays in this window.', true); need = true; };
    i.onerror = () => { URL.revokeObjectURL(u); say(D.name, 'That picture wouldn’t open. Try a JPEG or PNG.', true); }; i.src = u; $('file').value = '';
  };

  let last = 0;
  function loop(t) {
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    if (!document.hidden) {
      T += calm ? 0 : dt;
      if (mode === 'funeral') {
        if (came < 1) { came = Math.min(1, came + dt * .5); need = true; }
        if (auto && step === 'lower') { drop += dt * .6; if (drop >= 1) landed(); }
        if (auto && step === 'fill') throwIn(dt * 380);
        if (step === 'done' && stone < 1) stone = Math.min(1, stone + dt * .7); else if (step === 'done' && up < 1) { up = Math.min(1, up + dt * 1.2); need = true; }
        for (const c of clods) { c.v += dt * 620; c.y += c.v * dt; } clods = clods.filter(c => c.y < base() + 10);
      }
      if (!calm || need || clods.length || auto) { need = false; paint(); }
    }
    requestAnimationFrame(loop);
  }
  function size() {
    const w = $('stage').clientWidth, all = $('stage').clientHeight, h = Math.max(160, all - cap - ACTS), r = Math.min(2, self.devicePixelRatio || 1); if (!w || !all) return;
    S = mode === 'cemetery' ? clamp(w / 400, .8, 1.25) : Math.max(.7, Math.min(w / 400, h / 300)); W = w / S; H = h / S; C = all / S; cv.width = Math.round(w * r); cv.height = Math.round(all * r); paint();
  }
  /** Inline the scene sets its own height from the width, and the card adds the words and buttons; in full screen the scene takes what they leave. */
  function layout(o = {}) {
    document.documentElement.classList.toggle('full', !!o.full); $('full').hidden = !o.canFull; icon($('full'), o.full ? 'small' : 'big'); $('full').setAttribute('aria-label', o.full ? 'Leave full screen' : 'Full screen');
    measure(); $('say').style.minHeight = `${cap}px`; cap = Math.max(cap, $('say').offsetHeight); const band = cap + ACTS; $('stage').style.minHeight = o.full ? `${160 + band}px` : '';
    if (o.full) $('stage').style.height = ''; else { const w = $('app').clientWidth; let h = clamp(w * .82, 290, 400); if (mode === 'cemetery') { S = clamp(w / 400, .8, 1.25); W = w / S; h = (240 + (rows() - 1) * 66) * S; } if (o.maxHeight) h = clamp(h, 220, Math.max(220, o.maxHeight - band)); $('stage').style.height = Math.round(h + band) + 'px'; }
    layout.last = o; size();
  }
  new ResizeObserver(() => layout(layout.last)).observe($('app'));
  const again = () => { measured = 0; layout(layout.last); }; if (document.fonts?.load) Promise.all(['600 20px Grenze', '400 20px Grenze', '600 20px "Grenze Gotisch"'].map(f => document.fonts.load(f))).then(again, again);

  const CROWD = ['mug', 'kettle', 'plant', 'bear', 'robot'];
  const tidy = v => ({ ...v, name: String(v.name || 'It'), epitaph: String(v.epitaph || '') });
  requestAnimationFrame(loop); $('say').classList.add('still'); say('Finding a quiet spot…'); acts(); layout();
  return {
    layout,
    /** While Claude is still writing. */
    preparing(v = {}) { if (mode !== 'wait') return; if (THINGS_SKY.includes(v.sky)) D.sky = v.sky; const n = typeof v.name === 'string' && v.name ? v.name : v.title; if (n) { paintOn(ctx); bigSize([String(n)]); say(String(n), v.graves ? 'Setting out the stones…' : 'Everyone is getting their coat…', true); } need = true; },
    funeral(v, saved) {
      D = { ...tidy(v), sky: v.sky || 'dusk', eulogy: (v.eulogy || []).map(String).filter(Boolean) }; if (!D.eulogy.length) D.eulogy = [`We are here for ${D.name}.`];
      const m = (v.mourners || []).filter(q => THINGS[q?.look]).slice(0, 4); D.crowd = m.length ? m : CROWD.filter(k => k !== v.look).slice(0, 4).map(look => ({ look }));
      mode = 'funeral'; flowers = []; came = calm ? 1 : 0; line = drop = soil = stone = up = measured = 0; layout(layout.last);
      if (saved?.v === 1 && saved.step === 'done') { flowers = (saved.flowers || []).filter(f => f.x >= 0 && f.x <= 1).slice(0, 40); came = stone = up = 1; go('done', true); } else go('arrive', true);
    },
    cemetery(v) { D = { ...v, title: String(v.title || 'Cemetery'), sky: v.sky || 'dusk', graves: (v.graves || []).map(tidy) }; if (!D.graves.length) return this.trouble('There is nobody here yet.'); mode = 'cemetery'; pick = measured = 0; layout(layout.last); go('visit', true); },
    trouble(t) { mode = 'wait'; say(t); acts(); },
    get step() { return mode === 'funeral' ? step : mode; },
    draw: paint,
  };
}
const THINGS_SKY = ['dusk', 'rain', 'night', 'snow', 'noon'];
