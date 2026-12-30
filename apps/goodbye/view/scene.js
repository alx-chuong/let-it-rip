import { dimensions, fits } from './photo.js';
import { arrivalOffset } from './launch.js';
import { instrument, score } from './band.js';
import { script, cargo, duration } from './hurrah.js';
// The ceremony and the cemetery. Knows nothing about MCP: `host` carries whatever the app around it can do.
import { P, L, g, paintOn, thing, legs, hat, slab, lantern, stone as headstone, engraving, flower, umbrella, hill, bank, vignette, weather, fit, font, wrap, hump, slow, pop, THINGS } from './art.js';
import { rooftop, partyCard, micPosition } from './party.js';
import { years } from '../years.js';

const $ = id => document.getElementById(id);
const el = (t, o = {}, ...k) => { const e = Object.assign(document.createElement(t), o); e.append(...k); return e; };
const calm = !!self.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, q) => a + (b - a) * q, ease = p => p * p * (3 - 2 * p);
const ASK = { lower: ['Let it down gently.', 'Drag the box down, or use the button.'], fill: ['Now the earth.', 'Rub the grave with your finger, or use the button.'], flowers: ['Leave a flower.', 'Tap the ground, as many as you like.'] };
// caption type: the name and epitaph, then everything else, then the small second line; ACTS is the height of the buttons under them
const BIG = '700 Almendra', TEXT = '400 Almendra', SMALL = 17, ACTS = 62;
const LAST = { leaving: 'See you around.', dying: 'Not dead yet.', should_go: 'I’m still here.' };

/* ---------- a small music box ---------- */
let ac, out, quiet = false; // every note goes through `out`, so that muting also stops the ones already on their way
let cueGain;
function endCue() {
  if (cueGain) cueGain.gain.setTargetAtTime(0,ac.currentTime,.055);
  cueGain = null;
}
/** Fades every note already on its way, so that none of them plays over whatever comes next. */
function hush() {
  endCue();
  out?.gain.setTargetAtTime(0, ac.currentTime, .03);
  out = null;
}
function note(f, t = 0, v = .12, l = 1.6, event) {
  if (quiet) return;
  try {
    ac ??= new (self.AudioContext || self.webkitAudioContext)(); if (!out) { out = ac.createGain(); out.connect(ac.destination); } if (ac.state === 'suspended') ac.resume();
    if (event && !cueGain) { cueGain=ac.createGain(); cueGain.connect(out); }
    if (event && event.voice !== 'bell') return instrument(ac, cueGain, event, t);
    for (const [m, q] of [[1, 1], [3, .22], [5.4, .07]]) { const o = ac.createOscillator(), e = ac.createGain(), s = ac.currentTime + t; o.frequency.value = f * m; e.gain.setValueAtTime(0, s); e.gain.linearRampToValueAtTime(v * q, s + .008); e.gain.exponentialRampToValueAtTime(.0001, s + l / m ** .5); o.connect(e).connect(event ? cueGain : out); o.start(s); o.stop(s + l); }
  } catch { /* no sound here */ }
}
const TUNE = [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 220, 261.6], [130.8, 196, 329.6]];
// one tune in six phrases, one for each line of a eulogy; the bell at the stone brings it home
const PHRASES = [[220, 440, 523.3, 659.3, 587.3, 523.3], [174.6, 440, 523.3, 698.5, 659.3, 523.3], [196, 493.9, 587.3, 784, 698.5, 587.3], [130.8, 659.3, 587.3, 523.3, 493.9, 392], [174.6, 440, 523.3, 659.3, 587.3, 493.9], [164.8, 493.9, 587.3, 523.3, 493.9, 415.3]];
const phrase = i => { const [low, ...tune] = PHRASES[i % 6]; note(low, 0, .12, 2.6); tune.forEach((f, k) => note(f, k * .27, .1, 1.8)); };
const knock = t => { note(165, t, .24, .16); note(98, t, .22, .24); }, bell = () => { note(440, 0, .2, 4); note(220, 0, .14, 5); note(880, .01, .05, 3); };
const buzz = () => { if (!quiet) try { navigator.vibrate?.(12); } catch { /* not on this device */ } };
const chord = i => { const c = TUNE[i % 5]; note(c[0], 0, .12, 2.6); note(c[1], .16, .09); note(c[2], .32, .1); note(c[2] * 2, .7, .05); };

const ICON = { on: 'M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11', off: 'M4 10v4h4l5 4V6L8 10zM17 10l4 4M21 10l-4 4', big: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', small: 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' };
const icon = (b, k) => { b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`; };

export function start(host = {}) {
  const cv = $('c'), ctx = cv.getContext('2d'); paintOn(ctx);
  // W and H are the scene, in its own units; C is the whole card, which goes on below the scene as the bank
  let W = 400, H = 340, C = 480, S = 1, T = 0, need = true, mode = 'wait', D = { name: '', sky: 'dusk' };
  let step = 'arrive', line = 0, drop = 0, soil = 0, stone = 0, came = 0, up = 0, auto = false, clods = [], puffs = [], held = null, flowers = [], pick = 0;
  // When each change began, on a clock that stops while the scene is hidden. OVER is a change that has finished, or never ran.
  const OVER = -1e9, at = { begin: OVER, nod: OVER, lid: OVER, land: OVER, soil: OVER, raise: OVER, carve: OVER }; let clock = 0, turned = OVER;
  /** How far a change of `ms` has come, from 0 to 1, if it began at `t` or `wait` ms after. With reduced motion it is always over. */
  const run = (t, ms, wait = 0) => calm ? 1 : clamp((clock - t - wait / 1000) * 1000 / ms, 0, 1);
  // The mourners' own flowers: when the first one is laid, or null before that. They are never counted or saved.
  let laid = null;
  /** Finishes whatever is still moving, so that a press can get on with its own job. */
  function settle() {
    if (step === 'done') { if (stone < 1) stands(); up = 1; }
    came = 1; puffs = []; for (const k in at) at[k] = OVER; for (const f of flowers) f.t = OVER; if (laid !== null) laid = OVER;
  }
  const stands = () => { stone = 1; at.carve = clock; bell(); buzz(); };
  // The light: `day` runs from 0 on arrival to 1 at the stone, and each change of it takes 1.2 s from wherever it is
  let day = { a: 0, b: 0, t: OVER }, sky = 'dusk', was = 'dusk'; const hour = () => lerp(day.a, day.b, ease(run(day.t, 1200)));
  const turn = (to, now) => { if (now) day = { a: to, b: to, t: OVER }; else if (to !== day.b) day = { a: hour(), b: to, t: clock }; };
  // The big stone: its size, which only a scene too short for it brings down and the saved card sets itself (`grown`), and what is written on it
  let grown = 0, carved = null; const big = () => grown || Math.min(1, (base() - 6) / 200);
  const base = () => mode === 'cemetery' ? H - 44 - (visibleRows() - 1) * 66 : H - 86, gx = () => W / 2;

  /* ---------- words and buttons ---------- */
  const say = (t, small, big) => { const s = $('say'); s.classList.toggle('big', !!big); s.replaceChildren(el('span', { textContent: t }), ...(small ? [el('small', { textContent: small })] : [])); if (s.offsetHeight > cap) layout(layout.last); };
  const under = v => [v.name, years(v)].filter(Boolean).join(', '), arrival = () => [D.name, years(D) || 'Everyone is here.', true], ending = v => [v.epitaph, under(v), true];
  /** Every caption that will be shown, so that the card can take the height of the tallest one and keep it. */
  let partySteps, partyStart, cue, current, drag = 0, music = [];
  const captions = () => mode === 'party' ? partySteps.map(c => c.caption) : mode === 'cemetery' ? D.graves.map(ending) : mode === 'funeral' ? [arrival(), ...D.eulogy.map(t => [t]), ...Object.values(ASK), ending(D)] : [];
  let cap = 78, measured = 0;
  const across = () => clamp($('stage').clientWidth - 32, 100, 640), count = (t, px, face) => wrap(t, across(), px, Infinity, px, face, true).lines.length;
  /** The largest size at which no text needs more than `max` lines. */
  const largest = (list, sizes, max, face) => sizes.find(px => list.every(t => count(t, px, face) <= max)) ?? sizes.at(-1);
  const bigSize = list => { const px = largest(list, [28, 24, 21], 3, BIG); $('say').style.setProperty('--big', `${px}px`); return px; };
  function measure() {
    if (measured === across()) return; measured = across(); carved = null; paintOn(ctx);
    const all = captions(), of = big => all.filter(c => !!c[2] === big).map(c => c[0]), big = bigSize(of(true)), px = largest(of(false), [23, 20, 18], 5, TEXT); $('say').style.setProperty('--text', `${px}px`);
    cap = Math.max(78, ...all.map(([t, small, b]) => Math.ceil(22 + (b ? count(t, big, BIG) * big * 1.1 : count(t, px, TEXT) * px * 1.24) + (small ? 2 + count(small, SMALL, TEXT) * SMALL * 1.24 : 0))));
  }
  const B = (t, f, c = '') => { const b = el('button', { type: 'button', textContent: t, className: c }); b.onclick = () => { if (b.getAttribute('aria-disabled') !== 'true') { settle(); f(b); } }; return b; };
  // the keyboard focus stays on the same button if it is still there, or else moves to the main one
  const acts = (...k) => { const had = $('acts').contains(document.activeElement) && document.activeElement.textContent; $('acts').replaceChildren(...k); if (had) (k.find(b => b.textContent === had) ?? k.find(b => b.className === 'go') ?? k.at(-1))?.focus({ preventScroll: true }); need = true; host.resized?.(); };
  // aria-disabled, because a button that is really disabled drops the keyboard focus that acts() passes on
  const busy = (b, on = true) => b.setAttribute('aria-disabled', on);
  $('mute').onclick = () => { quiet = !quiet; out?.gain.setTargetAtTime(quiet ? 0 : 1, ac.currentTime, .01); icon($('mute'), quiet ? 'off' : 'on'); $('mute').setAttribute('aria-label', quiet ? 'Turn sound on' : 'Turn sound off'); }; icon($('mute'), 'on');
  $('full').onclick = () => host.toggleFull?.();
  const label = t => cv.setAttribute('aria-label', t);

  const saveButton = () => host.savePicture ? [B('Save the picture', b => { busy(b); const { name } = D; new Promise(r => card().toBlob(r, 'image/png')).then(p => !!p && host.savePicture(p, name)).catch(() => false).then(ok => { busy(b, false); b.textContent = ok ? 'Saved' : 'Not saved'; need = true; }); }, 'go')] : [];
  // Queue just the next fraction of a beat. A skip, replay or preview switch
  // cannot leave a previous fanfare playing over the next scene.
  function playParty() {
    const elapsed = clock - partyStart;
    while (music.length && music[0].at <= elapsed + .08) {
      const event = music.shift(), { f, at, v, len } = event;
      if (at >= elapsed - .16) note(f, Math.max(0, at - elapsed), v, len, event);
    }
  }
  let lastEffect = -1;
  function effect(key) {
    if (clock - lastEffect < .075) return;
    lastEffect = clock;
    const elapsed = clock-partyStart;
    for (const event of score(key)) music.push({ ...event, at: elapsed+event.at });
    music.sort((a,b) => a.at-b.at);
    playParty();
  }
  function decorate(x, y) {
    const k = D.serial++;
    if (D.stickers.length === 12) D.stickers.shift();
    D.stickers.push({ x: x ?? [-21,21,0,-41,41][k%5], y: y ?? [43,43,-61,54,54][k%5], k });
    say(cue.caption[0], 'Stickers on board · ' + D.stickers.length, true);
    effect('sticker'); need = true;
  }
  function fireworks(x, y) {
    const k = D.serial++;
    if (D.bursts.length === 20) D.bursts.shift();
    D.bursts.push({ x: x ?? .15+(k*.381)% .7, y: y ?? .19+(k*.17)% .29, k, time: T });
    effect('pop'); need = true;
  }
  function celebrate(i) {
    if (D.loading) { held=null; drag=0; need=true; return; }
    endCue();
    current = i; cue = partySteps[i]; step = cue.act; partyStart = clock;
    held = null;
    if (step !== 'loaded') drag = 0;
    music = [];
    D.pointer = null;
    if (!i) Object.assign(D,{ stickers: [], bursts: [], serial: 0, cargo: 0 });
    cv.style.touchAction = ['welcome','board','roast','entrance','toast','count'].includes(step) ? 'none' : '';
    $('say').classList.toggle('numeral',step==='count');
    $('say').classList.toggle('still', !i);
    label(D.name + ' · ' + ({
      decorate: 'A rocket ready for stickers', cargo: 'A rocket with room for one bag',
      fuse: 'A burning fuse', stall: 'A stalled rocket', show: 'Fireworks over the skyline',
      board: 'A rocket with an open hatch', loaded: 'A passenger in the rocket',
      count: 'Rocket ready for launch', flight: 'A rocket taking off over the skyline',
      cheer: 'Fireworks and dancing guests', photo: 'A rooftop souvenir photograph',
      toast: 'Two glasses raised', clink: 'Glasses clinking',
    }[step] || 'A rooftop party with ' + D.guests.map(v => v.label).join(' and ')));
    say(...cue.caption);
    const next = B(cue.button, () => celebrate(i + 1), 'go');
    if (step === 'photo') acts(B('Replay', () => celebrate(0)), ...saveButton());
    else if (step === 'welcome' && host.photos !== false) acts(B('Use a photo', () => $('file').click()), next);
    else if (step === 'decorate') acts(B('Add sticker', () => decorate()), next);
    else if (step === 'cargo') {
      const showCargo = () => say(cue.caption[0], cargo[D.cargo], true);
      showCargo();
      acts(B('Change bag', () => { D.cargo = (D.cargo+1)%cargo.length; effect('sticker'); showCargo(); need = true; }), next);
    } else if (['show','cheer'].includes(step)) acts(B('Firework', () => fireworks()), next);
    else if (['fuse','stall','flight'].includes(step)) acts(B('Skip launch', () => celebrate(partySteps.findIndex(c => c.act === 'show')), 'go'));
    else acts(next);
    music = score(step, cue.index);
    playParty();
  }

  /** `first` is the caption a result opens with, which takes over from the waiting one without a fade. */
  function go(s, first = false) {
    $('say').classList.remove('numeral'); $('say').classList.toggle('still', first); step = s; turn({ words: .1 + .35 * line / Math.max(1, D.eulogy?.length - 1), lower: .55, fill: .7, flowers: .85, done: 1 }[s] ?? 0, first || s === 'visit'); auto = calm && (s === 'lower' || s === 'fill') ? false : auto; need = true;
    cv.style.touchAction = s === 'lower' || s === 'fill' ? 'none' : ''; // here a finger moves the box or the earth, not the chat
    if (s === 'arrive') {
      label(`${D.name} on a hill, with mourners arriving`); say(...arrival());
      acts(...(host.photos === false ? [] : [B('Use a photo', () => $('file').click())]), B('Begin', () => { line = 0; at.begin = clock; phrase(0); go('words'); }, 'go'));
    }
    if (s === 'words') { say(D.eulogy[line]); acts(B(line < D.eulogy.length - 1 ? 'Go on' : 'Close the lid', () => { line++; if (line < D.eulogy.length) { at.nod = clock; phrase(line); go('words'); } else { drop = 0; auto = false; at.lid = clock; knock(calm ? 0 : .45); go('lower'); } }, 'go')); }
    if (s === 'lower') { label('A closed box over an open grave'); say(...ASK.lower); acts(B('Lower the box', b => { busy(b); auto = true; if (calm) landed(); }, 'go')); }
    if (s === 'fill') { say(...ASK.fill); acts(B('Fill it in', b => { busy(b); auto = true; if (calm) filled(); }, 'go')); }
    if (s === 'flowers') { label('A filled grave'); say(...ASK.flowers); acts(B('Leave a flower', () => plant(...spare())), B('Raise the stone', () => { const left = flowers.length; if (!left) { flowers.push({ x: .5, y: 34, k: 0, t: clock }); laid = clock; } at.raise = clock; stone = .001; up = 0; go('done'); if (calm) settle(); host.finished?.({ flowers: left, photo: !!D.photo }); save(); }, 'go')); }
    if (s === 'done') {
      label(`The headstone of ${D.name}. ${D.epitaph}`); say(...ending(D));
      acts(B('Hold it again', () => { flowers = []; laid = null; came = calm ? 1 : 0; stone = soil = drop = line = 0; go('arrive'); }), ...saveButton());
    }
    if (s === 'visit') { const v = D.graves[pick]; label(`${D.title}: a hillside with ${D.graves.length} headstones. Showing ${v.name}`); say(...ending(v)); acts(...(D.graves.length > 1 ? [B('Previous', () => visit(pick - 1)), B('Next', () => visit(pick + 1), 'go')] : [])); }
  }
  const visit = i => { pick = (i + D.graves.length) % D.graves.length; chord(pick); go('visit'); };
  const save = () => host.remember?.({ v: 1, step: 'done', flowers: flowers.slice(0, 40).map(f => ({ x: +f.x.toFixed(3), y: Math.round(f.y), k: f.k })) });

  /** Plants one of the person's flowers. The first one also brings the mourners forward with theirs. */
  function plant(x, y) {
    if (flowers.length >= 40) return; flowers.push({ x, y, k: flowers.length, t: clock }); laid ??= clock + .6; note([523, 587, 659, 784, 880][flowers.length % 5], 0, .08, 1); need = true;
    if (flowers.length === 40) { say(ASK.flowers[0], 'That is plenty.'); busy($('acts').firstChild); }
  }
  // a fixed arc in front of the grave, from the middle outwards, first in wide steps and then in between them
  const ARC = [14, 7, 3.5, 1.75].flatMap((d, i) => Array.from({ length: Math.floor(56 / d) + 1 }, (_, k) => k * d).filter(x => !i || x / d % 2).flatMap(x => x ? [x, -x] : [0]));
  /** The next place on the arc with nothing planted near it. */
  const spare = () => { const y = x => 62 - 14 * (x / 56) ** 2, free = near => ARC.find(x => flowers.every(f => Math.hypot(f.x * W - gx() - x, f.y - y(x)) > near)), x = free(6) ?? free(3) ?? free(1.5) ?? free(.8) ?? 0; return [(gx() + x) / W, y(x)]; };

  /* ---------- painting ---------- */
  const per = () => clamp(Math.floor((W - 30) / 72), 3, 8), rows = () => Math.ceil(D.graves.length / per());
  // Keep the title clear and page by complete rows as Previous/Next moves the selection.
  const visibleRows = () => clamp(1 + Math.floor((H - 174) / 66), 1, rows());
  function plots() {
    const p = per(), count = visibleRows() * p, start = pick - pick % count, out = [];
    for (let i = start; i < Math.min(start + count, D.graves.length); i++) {
      const r = Math.floor((i - start) / p), k = Math.min(p, D.graves.length - start - r * p);
      const x = W / 2 + (i % p - (k - 1) / 2) * (W - 34) / p + (r & 1 && k === p ? 8 : 0);
      out.push({ v: D.graves[i], i, x, y: Math.max(hy(x) + 14, base() + 2) + r * 66, s: .66 + r * .035 });
    }
    return out;
  }
  let hy = () => 0;
  /** The mourners there is room for. `side` is -1 left of the grave and 1 right of it, `j` counts outwards. As the stone comes up they step aside, to at least 8 clear of it. */
  function standing() {
    // what reaches toward the stone: 36 from most of them, 40 from a spout and 45 from an umbrella that sways, on the left; on the right there may be someone leaning out
    const apart = step === 'done' ? ease(run(at.raise, 500)) : 0, reach = { [-1]: sky === 'rain' ? 53 : 48, 1: LAST[D.status] && !grown ? 74 : 44 }, most = W / 2 - 24;
    return D.crowd.map((m, i) => ({ m, i, side: i % 2 ? 1 : -1, j: i >> 1 })).filter(q => 101 + q.j * 67 <= most).map(q => ({ ...q, tx: gx() + q.side * lerp(101 + q.j * 67, Math.min(most, Math.max(101, 75 * big() + reach[q.side]) + q.j * 67), apart) }));
  }
  /** The shadow under a figure, which deepens as the ceremony goes on. */
  const shade = (x, y, rx, strong = 1) => P(`rgba(30,15,35,${(.3 + .12 * hour()) * strong})`, () => g.ellipse(x, y, rx, 6 + 4 * hour(), 0, 0, 7));
  const boxAt = () => lerp(base() - 8, base() - 34, ease(run(at.lid, 250, 450))) + drop * 100;
  function crowd() {
    const lean = step === 'lower' ? ease(run(at.lid, 450)) : step === 'fill' ? 1 - ease(run(at.land, 450)) : 0, jump = 4 * hump(run(at.land, 300)), lifted = run(at.raise, 1200, 800), lift = Math.min(1, lifted * 7, (1 - lifted) * 7), nods = step === 'words' && line > 0 ? line % D.crowd.length : -1, nod = hump(run(at.nod, 600)), tags = [];
    for (const { m, i, side, j, tx } of standing()) {
      const arr = clamp(came * 1.5 - i * .12, 0, 1), x = lerp(side < 0 ? -60 : W + 60, tx, arr), y = base() + 20 + j * 12, hop = arr < 1 && !calm ? Math.abs(Math.sin(arr * 26)) * 12 : jump, mine = i === nods ? nod : 0;
      const ex = gx() - x, ey = boxAt() - 20 - (y - 32), far = Math.hypot(ex, ey) || 1, gaze = step === 'lower' ? [ex / far * 2.4 * lean, ey / far * 2.4 * lean] : null;
      g.save(); g.translate(x, y - hop); g.rotate((calm ? 0 : Math.sin(T * 1.1 + i * 1.7) * .035) - side * (lean * .087 + mine * .26)); g.scale(.71, .71); shade(2, 13, 32); if (sky === 'rain' && i % 2 === 0) umbrella(i);
      legs(); thing({ look: m.look }, T, { k: i, tear: i % 2 === 0 && step !== 'done' || i === nods, shut: step === 'fill' && i % 3 === 0 || mine > .3, gaze }); g.translate(0, -13 * lift); hat(i, m.look); g.restore();
      if (m.label && arr === 1) tags.push([m.label, x, y + 20, 84]);
    }
    for (const t of tags) tag(...t); // after everyone, so that nobody stands on a name
  }
  function tag(t, x, y, w) { font(11.5); const m = Math.min(w, g.measureText(t).width) + 10; const X = clamp(x, m / 2 + 3, W - m / 2 - 3); P('rgba(43,20,54,.72)', () => g.roundRect(X - m / 2, y - 9, m, 14, 7)); g.fillStyle = '#ffe9d2'; g.textAlign = 'center'; fit(t, X, y + 1.8, w, 11.5, 8); }
  const HX = 54, hole = (q = 1) => { P('#4a2c25', () => g.ellipse(gx(), base() + 20, (HX + 9) * q, 17 * q, 0, 0, 7)); P('#1f0f1c', () => g.ellipse(gx(), base() + 21, HX * q, 13 * q, 0, 0, 7)); };
  /** Paints something that comes out of the grave or goes down into it. */
  const pit = f => { g.save(); g.beginPath(); g.rect(0, 0, W, base() + 21); g.ellipse(gx(), base() + 21, HX, 13, 0, 0, Math.PI); g.clip(); f(); g.restore(); };
  function pile(a) {
    if (a <= 0) return; const x = gx(), y = base() + 22;
    P('#5d382b', () => { g.moveTo(x - HX - 10, y + 6); g.quadraticCurveTo(x - 34, y - 8 - 24 * a, x, y - 10 - 24 * a); g.quadraticCurveTo(x + 34, y - 8 - 24 * a, x + HX + 10, y + 6); g.quadraticCurveTo(x, y + 20, x - HX - 10, y + 6); });
    P('#7a4c38', () => { g.moveTo(x - HX + 4, y); g.quadraticCurveTo(x - 26, y - 8 - 22 * a, x - 2, y - 9 - 22 * a); g.quadraticCurveTo(x + 4, y - 6, x - HX + 4, y); });
    for (let i = 0; i < 14; i++) P(i & 1 ? '#42261f' : '#8d5c45', () => g.arc(x - 46 + i * 7, y + 2 - Math.sin(i / 13 * 3.14) * 18 * a + i * 5 % 7, 2.2, 0, 7));
  }
  /** The open box on `y`, with the departed in it. */
  const box = y => { back(y); inside(y - 16, .86, y - 34, true); front(y); };
  const back = y => { const x = gx(); P('#b9774a', () => g.roundRect(x - 46, y - 40, 92, 42, 3)); P('#6e3f26', () => g.roundRect(x - 41, y - 44, 82, 12, 2)); };
  /** The departed, standing on `y`; nothing below `edge`, the front of the box, is seen. */
  const inside = (y, s, edge, shut) => { g.save(); g.beginPath(); g.rect(gx() - 90, 0, 180, edge); g.clip(); g.translate(gx(), y); g.scale(s, s); thing(D, T, { shut }); g.restore(); };
  /** The front of the box; `ink` is how strongly the name on it shows. */
  function front(y, ink = 1) {
    const x = gx(); P('#b9774a', () => g.rect(x - 46, y - 36, 92, 30)); P('#9a5e38', () => g.roundRect(x - 46, y - 10, 92, 12, 3)); if (!ink) return;
    g.save(); g.globalAlpha = ink; g.fillStyle = '#4a2414'; g.textAlign = 'center'; const n = wrap(D.name, 82, 13, 2, 8.5); n.lines.forEach((l, i) => g.fillText(l, x, y - 14 + (i - (n.lines.length - 1) / 2) * n.px)); g.restore();
  }
  /** Begin: the grave opens, the departed goes to its place, and the box comes up around it. */
  function opening(p, y) {
    const q = slow(clamp(p / .55, 0, 1)), up = slow(clamp((p - .35) / .65, 0, 1)), low = y + 66 * (1 - up), feet = lerp(base() + 50, y - 16, q);
    if (up) pit(() => back(low)); g.save(); g.translate(gx(), feet); shade(3, 1, 46, 1 - q); g.restore(); inside(feet, lerp(1.25, .86, q), up ? low - 34 : H, false); if (up) pit(() => front(low));
  }
  /** Close the lid: it drops on the box, pushing the departed down out of sight, and then the bow pops up. */
  function shutBox(y) {
    const fall = run(at.lid, 450) ** 2, squash = hump(run(at.lid, 90, 450)), bow = pop(run(at.lid, 250, 450), 1.15), x = gx();
    g.save(); g.translate(x, y + 2); g.scale(1 + .04 * squash, 1 - .08 * squash); g.translate(-x, -y - 2);
    if (fall < 1) { back(y); inside(y - 16 + 60 * fall, .86, y - 34, true); } else P('#b9774a', () => g.roundRect(x - 46, y - 40, 92, 42, 3));
    front(y, 1 - fall); g.globalAlpha = Math.min(1, run(at.lid, 90)); P('#d18f5e', () => g.roundRect(x - 50, y - 50 - 30 * (1 - fall), 100, 16, 3)); g.globalAlpha = 1;
    if (bow) { L('#c43c5c', 5, () => { g.moveTo(x, y - 50); g.lineTo(x, y - 50 + 52 * Math.min(1, bow)); }); g.translate(x, y - 52); g.scale(bow, bow); P('#c43c5c', () => { g.ellipse(-9, -3, 10, 6, .5, 0, 7); g.ellipse(9, -3, 10, 6, -.5, 0, 7); }); }
    g.restore();
  }
  /** Dust, never more than 24 puffs at once. */
  const puff = (n, x, y, wide) => { for (let i = 0; i < n && !calm && puffs.length < 24; i++) { const s = Math.random() < .5 ? -1 : 1; puffs.push({ x: x + s * wide * (.4 + .6 * Math.random()), y: y + Math.random() * 8, vx: s * (8 + Math.random() * 26), vy: -8 - Math.random() * 18, r: 3.5 + Math.random() * 4, t: 0 }); } };
  const dust = () => { for (const p of puffs) { g.globalAlpha = .55 * (1 - p.t); P('#cbb09a', () => g.arc(p.x, p.y, p.r * (1 + p.t), 0, 7)); } g.globalAlpha = 1; };
  /** A paint that fails is skipped, and only the first one is reported. Restoring more often than was saved does nothing, so this always gets back to where it began. */
  let told = false; const paint = () => { ctx.save(); try { draw(); ctx.restore(); } catch (e) { for (let i = 0; i < 40; i++) ctx.restore(); if (!told) console.error(e); told = true; } };
  const spareSheet = el('canvas');
  function draw() {
    paintOn(ctx); const r = cv.width / W; g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, C); if (mode === 'party') return rooftop(W, H, C, D, cue,
      step === 'photo' ? 2 : calm ? 9.9 : clock - partyStart, step === 'photo' ? 0 : T, drag);
    if (D.sky !== sky) { was = sky; sky = D.sky; turned = clock; }
    const now = run(turned, 600), hills = kind => hill(W, H, base(), calm ? 0 : T, kind, calm, mode === 'cemetery', hour());
    g.save(); g.translate(0, 3 * hump(run(at.land, 120))); hy = hills(sky);
    // a change of sky: the old one is painted on a sheet of its own and fades out over the new one
    if (now < 1) { spareSheet.width = cv.width; spareSheet.height = cv.height; const u = spareSheet.getContext('2d'); u.setTransform(r, 0, 0, r, 0, 0); paintOn(u); hills(was); paintOn(ctx); g.globalAlpha = 1 - now; g.drawImage(spareSheet, 0, 0, W, C); g.globalAlpha = 1; }
    view(); g.globalAlpha = now; weather(W, H, T, sky, calm, hour()); if (now < 1) { g.globalAlpha = 1 - now; weather(W, H, T, was, calm, hour()); } g.restore();
    bank(W, C, H, sky); if (now < 1) { g.globalAlpha = 1 - now; bank(W, C, H, was); g.globalAlpha = 1; } vignette(W, C);
    if (mode === 'cemetery') { g.fillStyle = sky === 'noon' || sky === 'snow' ? '#2b1436' : '#ffe9d2'; g.textAlign = 'left'; const { lines: [title] } = wrap(D.title, W - 16 - 110 / S, 27, 1, 16, BIG); g.fillText(title, 16, 34); } // left of the corner buttons, in the font that wrap ends on
  }
  /** What gets saved: a card of its own, 1080 by 1350, with the finished stone and the last words, whatever the screen shows. It is the same card however early it is asked for. */
  function card() {
    if (mode === 'party') return partyCard(el('canvas', { width: 1080, height: 1350 }), D);
    if (mode !== 'funeral') return null; const px = 2.4, c = el('canvas', { width: 1080, height: 1350 }), kept = { W, H, C, T, clock, day, sky, step, stone, up, came, grown };
    try {
      paintOn(c.getContext('2d')); const words = wrap(D.eulogy.at(-1), 900, 40, 5, 28, TEXT), high = words.px * 1.24, top = Math.round(1350 - 172 - words.lines.length * high);
      W = 1080 / px; C = 1350 / px; H = top / px; T = 1.3; clock = 1e9; day = { a: 1, b: 1, t: OVER }; sky = D.sky; step = 'done'; stone = up = came = 1; grown = 520 / 150 / px;
      g.scale(px, px); hill(W, H, base(), T, sky, true, false, 1); view(); weather(W, H, T, sky, true, 1); bank(W, C, H, sky); vignette(W, C); g.setTransform(1, 0, 0, 1, 0, 0);
      g.textAlign = 'center'; g.fillStyle = '#ffe9d2'; g.font = `400 ${words.px}px Almendra, Georgia, serif`; words.lines.forEach((l, i) => g.fillText(l, 540, top + 62 + (i + .76) * high));
      g.globalAlpha = .7; font(24); g.fillText(`A proper goodbye · ${new Date().toLocaleDateString(undefined, { dateStyle: 'long' })}`, 540, 1350 - 56); return c;
    } finally { ({ W, H, C, T, clock, day, sky, step, stone, up, came, grown } = kept); paintOn(ctx); }
  }
  function view() {
    const b = base(), x = gx();
    if (mode === 'cemetery') {
      const all = plots(), mine = all.find(p => p.i === pick), first = pick - pick % per(); // the light falls on the rows behind, and stands behind its own row
      for (const p of all) { const on = p === mine; if (p.i === first) lantern(mine.x, mine.y, mine.s); slab({ ...p.v, when: years(p.v) }, p.x, p.y - (on && !calm ? 3 : 0), p.s * (on ? 1.08 : 1), p.i); }
      return;
    }
    if (mode === 'wait') { g.save(); g.translate(x, b + 44); g.scale(.9, .9); shade(2, 13, 32); legs(); thing({ look: 'mug' }, T, {}); hat(1, 'mug'); g.restore(); return; }
    if (step === 'arrive') { crowd(); g.save(); g.translate(x, b + 50); g.scale(1.25, 1.25); shade(3, 1, 46); thing(D, T, {}); g.restore(); }
    if (step === 'words') { const p = run(at.begin, 900), y = b - 8 + (calm ? 0 : Math.sin(T * 1.4) * 1.5); hole(slow(run(at.begin, 400))); crowd(); if (p < 1) opening(p, y); else box(y); }
    if (step === 'lower') { const y = boxAt(); hole(); pit(() => { g.globalAlpha = run(at.lid, 250, 450); L('#ffe2a8', 2.5, () => { g.moveTo(x - 34, y - 40); g.lineTo(x - 90, b - 118); g.moveTo(x + 34, y - 40); g.lineTo(x + 90, b - 118); }); g.globalAlpha = 1; shutBox(y); }); crowd(); }
    if (step === 'fill') { if (soil < .2) hole(); pile(Math.max(.001, soil)); crowd(); dust(); for (const c of clods) P(c.k ? '#7a4c38' : '#5d382b', () => g.arc(c.x, c.y, c.r, 0, 7)); }
    if (step === 'flowers' || step === 'done') {
      crowd(); const alive = !!LAST[D.status];
      if (stone > 0) {
        const k = big(), v = { ...D, when: years(D) }; if (alive && up > 0) { const q = calm ? 1 : slow(up); g.save(); g.translate(x + 90 * k, b + 8 - q * 58 * k); g.rotate(.2); g.scale(.72 * k, .72 * k); thing(D, T, { happy: true }); g.restore(); }
        g.save(); g.beginPath(); g.rect(0, 0, W, b + 12); g.clip(); headstone(v, x, b + 6 + (1 - stone) * 210 * k, { s: k, ink: stone < 1 ? 0 : run(at.carve, 600), plan: carved ??= engraving(v) }); g.restore();
        if (alive && up >= 1 && !grown) bubble(LAST[D.status], x + 90 * k, b - 138 * k);
      }
      const swell = Math.max(1, big() * stone) * (1 + .06 * hump(run(at.soil, 300))); g.save(); g.translate(x, b + 28); g.scale(swell, swell); g.translate(-x, -b - 28); pile(1 - .65 * stone); g.restore(); dust();
      if (laid !== null) standing().forEach(({ i, side, j }, n) => flower(x + side * (71 - j * 17), b + 30 + j * 10, i + 1, .95, run(laid, 600, n * 600)));
      for (const f of flowers) flower(f.x * W, b + f.y, f.k, 1.05, run(f.t, 600));
    }
  }
  /** What the departed says, from above its head at `x`. It keeps inside the card. Up beside the corner buttons it comes down below them, or goes left of them where that would hide the face. */
  function bubble(t, x, y) {
    const low = 58 / S + 14, room = low - y < 26 * big(); if (room) y = Math.max(y, low); font(15); const w = g.measureText(t).width + 20, right = room ? W - 4 : W - 110 / S, X = clamp(x + 35, w / 2 + 4, right - w / 2);
    P('#fff8f0', () => { g.roundRect(X - w / 2, y - 14, w, 26, 13); const f = clamp(x + 16, X - w / 2 + 14, X + w / 2 - 28); g.moveTo(f, y + 10); g.lineTo(x + 12, y + 24); g.lineTo(f + 14, y + 10); }); g.fillStyle = '#2b1436'; g.textAlign = 'center'; g.fillText(t, X, y + 4);
  }

  /* ---------- hands ---------- */
  const spot = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / S, (e.clientY - r.top) / S]; };
  cv.addEventListener('pointerdown', e => {
    if (step === 'lower' || step === 'fill') settle();
    const [x, y] = spot(e);
    if (mode==='party' && (step==='roast' || step==='entrance')) {
      const [mx,my]=micPosition(cue,D.guests.length), scale=Math.min(W/400,H/300);
      if (Math.hypot((x-W/2)/scale-mx,(y-H)/scale+34-my+17)>42) return;
    }
    if (mode === 'party' && step === 'board') {
      const scale = Math.min(W / 400, H / 300);
      if (Math.abs(x-W/2) > 55*scale || H-y > 115*scale) return;
    }
    held = [x, y, drop]; try { cv.setPointerCapture(e.pointerId); } catch { /* fine without */ }
  });
  $('stage').addEventListener('keydown', e => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!by || mode !== 'cemetery' || D.graves.length < 2 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); visit(pick + by);
  });
  cv.addEventListener('pointermove', e => {
    if (held && mode === 'party') {
      const [x,y] = spot(e), scale = Math.min(W/400,H/300);
      const dx = (x-held[0])/scale, dy = (y-held[1])/scale;
      const startX = (held[0]-W/2)/scale, startY = (H-held[1])/scale-34;
      if (step === 'board') {
        drag = clamp(-dy/117,0,1);
        D.pointer = { x: clamp(dx,-130,130), y: clamp(dy,-210,8) };
        if (Math.hypot(dx,dy+117) < 27) { drag=1; celebrate(current+1); }
      } else if (step === 'toast' && Math.abs(startX)<110 && startY>42) {
        drag = clamp(-Math.sign(startX)*dx/60,0,1);
        if (drag >= .95) celebrate(current+1);
      } else if (step === 'welcome' && Math.abs(startX-132)<32) {
        drag = clamp(dy/60,0,1);
        if (drag===1) celebrate(current+1);
      } else if (['roast','entrance'].includes(step) && Math.abs(startX)<140) {
        D.pointer = {x: (x-W/2)/scale, y: (y-H)/scale+34};
        if (Math.abs(dx)>110) celebrate(current+1);
      } else if (step==='count' && cue.index===1 && Math.hypot(startX-74,startY-30)<40) {
        drag=clamp(-dx/74,0,1);
        if (drag>.85) celebrate(current+1);
      }
      need=true; return;
    }
    if (!held || mode !== 'funeral') return; const [x, y] = spot(e);
    if (step === 'lower' && !auto) { drop = clamp(held[2] + (y - held[1]) / 100, 0, 1); need = true; if (drop >= 1) return landed(); }
    if (step === 'fill' && !auto && Math.abs(x - gx()) < 130 && Math.abs(y - base()) < 120) { const m = Math.hypot(x - held[0], y - held[1]); held = [x, y, 0]; throwIn(m); }
  });
  // only a tap visits a grave or plants a flower: a finger that scrolls the chat ends in a pointercancel, or has moved
  cv.addEventListener('pointerup', e => {
    if (mode === 'party' && held) {
      D.pointer=null; drag=0; need=true;
    }
    const h = held; held = null; if (!h) return; const [x, y] = spot(e); if (Math.hypot(x - h[0], y - h[1]) > 14) return;
    if (mode === 'party') {
      const scale = Math.min(W / 400, H / 300), dx = (x-W/2)/scale, dy = (H-y)/scale-34;
      const localX=dx-(calm ? 0 : arrivalOffset(clock-partyStart));
      if (step === 'decorate' && Math.abs(localX)<65 && dy>45 && dy<225) {
        const localY = clamp(132-dy,-66,60);
        decorate(clamp(localX,localY>28?-46:-26,localY>28?46:26), Math.abs(localY+4)<35 ? (localY<0?-45:42) : localY);
      }
      if (['show','cheer'].includes(step)) fireworks(clamp(x/W,.05,.95),clamp(y/H,.08,.8));
      if ((step==='welcome' && Math.abs(dx-132)<30) ||
          (['roast','entrance'].includes(step) && Math.abs(dx)<140) ||
          (step === 'toast' && Math.abs(dx) < 105 && dy > 36 && dy < 200) ||
          (step === 'count' && cue.index === 1 && Math.hypot(dx-74,dy-30) < 40))
        celebrate(current+1);
    }
    if (mode === 'cemetery') { const p = plots().filter(p => Math.abs(p.x - x) < 28 && y < p.y + 6 && y > p.y - 88 * p.s).pop(); if (p) visit(p.i); }
    if (mode === 'funeral' && step === 'flowers') plant(x / W, clamp(y - base() + 10, 12, 76));
  });
  cv.addEventListener('pointercancel', () => {
    held = null;
    if (mode === 'party' && step !== 'loaded') { D.pointer=null; drag=0; need=true; }
  });
  const landed = () => { if (step !== 'lower') return; held = null; auto = false; soil = 0; clods = []; at.land = clock; puff(8, gx(), base() + 14, HX); note(82, 0, .3, .5); buzz(); go('fill'); };
  const throwIn = m => { need = true; soil = Math.min(1, soil + m / 700); for (let i = 0; i < Math.min(5, m / 3) && !calm && clods.length < 90; i++) clods.push({ x: gx() + (Math.random() - .5) * 90, y: base() - 70 - Math.random() * 40, v: 0, r: 2 + Math.random() * 3.5, k: i & 1 }); if (Math.random() < .25) note(70 + Math.random() * 30, 0, .12, .14); if (soil >= 1) filled(); };
  const filled = () => { if (step !== 'fill') return; auto = false; held = null; stone = 0; at.soil = clock; chord(3); go('flowers'); };
  let latestPhoto;
  $('file').onchange = () => {
    // read as a data: address, because the content policy in the MCP Apps spec blocks pictures from blob: ones
    const f = $('file').files?.[0]; if (!f) return; const r = new FileReader(), i = new Image();
    const target = D, current = () => target === D && latestPhoto === r;
    latestPhoto = r;
    const loading = on => {
      if (mode !== 'party') return;
      D.loading=on;
      busy($('acts').lastElementChild,on);
      if (on) say('Opening photo…','You can choose another photo.',true);
    };
    loading(true);
    $('file').value = '';
    const reject = message => {
      if (!current()) return;
      loading(false);
      if (step === 'arrive' || step === 'welcome') say(D.name, message, true);
    };
    const limit = 'Choose a JPEG or PNG up to 10 MB and 24 megapixels.';
    if (f.size > 10_000_000) return reject(limit);
    i.onload = () => {
      if (!current()) return;
      loading(false);
      if (!fits(i.naturalWidth, i.naturalHeight)) return reject(limit);
      const c = el('canvas', { width: 360, height: 360 }), m = Math.min(i.naturalWidth, i.naturalHeight);
      c.getContext('2d').drawImage(i, (i.naturalWidth - m) / 2, (i.naturalHeight - m) / 2, m, m, 0, 0, 360, 360);
      if (mode==='party' && step!=='welcome') return;
      D.photo = c;
      const notice = host.chat
        ? 'The photo stays here. Saving sends the picture to your chat app.'
        : 'The photo stays here unless you save the picture.';
      if (step === 'welcome' || step === 'arrive') say(step === 'welcome' ? 'Photo ready' : D.name, notice, true);
      need = true;
    };
    r.onerror = i.onerror = () => { if (current()) loading(false); if (current() && (step === 'arrive' || step === 'welcome')) say(D.name, 'That picture wouldn’t open. Try a JPEG or PNG.', true); };
    r.onload = () => {
      if (!current()) return;
      const [w, h, type] = dimensions(r.result) ?? [];
      if (!type) return r.onerror();
      if (!fits(w, h)) return reject(limit);
      r.onload = () => { if (current()) i.src = r.result; };
      r.readAsDataURL(new Blob([r.result], { type }));
    };
    r.readAsArrayBuffer(f);
  };

  let last = 0, frame, asleep = false;
  const wake = () => { hush(); if (asleep) { asleep = false; frame = requestAnimationFrame(loop); } };
  function loop(t) {
    const dt = Math.min(.25, (t - last) / 1000 || 0); last = t; // the limit keeps a pause from skipping ahead, and is wide enough that a slow device keeps time
    if (!document.hidden) {
      T += calm ? 0 : dt; clock += dt;
      if (mode === 'party') {
        playParty();
        if (duration[step] && clock - partyStart >= duration[step]) celebrate(current + 1);
      }
      if (mode === 'funeral') {
        if (came < 1) { came = Math.min(1, came + dt * .5); need = true; }
        if (auto && step === 'lower') { drop += dt * .6; if (drop >= 1) landed(); }
        if (auto && step === 'fill') throwIn(dt * 380);
        if (step === 'done' && stone < 1) { stone += dt / 1.4; if (stone >= 1) stands(); else if (Math.random() < dt * 24) puff(1, gx(), base() + 4, 75 * big()); } else if (step === 'done' && up < 1) { up = Math.min(1, up + dt * 1.2); need = true; }
        for (const c of clods) { c.v += dt * 620; c.y += c.v * dt; } clods = clods.filter(c => c.y < base() + 10);
        for (const p of puffs) { p.t += dt * 2; p.x += p.vx * dt; p.y += p.vy * dt; } puffs = puffs.filter(p => p.t < 1);
      }
      if ((!calm && step !== 'photo') || need || clods.length || auto) { need = false; paint(); }
    }
    frame = requestAnimationFrame(loop);
  }
  function size() {
    const w = $('stage').clientWidth, all = $('stage').clientHeight, h = Math.max(160, all - cap - ACTS), r = Math.min(2, self.devicePixelRatio || 1); if (!w || !all) return;
    S = mode === 'cemetery' ? Math.min(clamp(w / 400, .8, layout.last?.closer ?? 1.25), h / 174) : Math.max(.7, Math.min(w / 400, h / 300)); W = w / S; H = h / S; C = all / S; cv.width = Math.round(w * r); cv.height = Math.round(all * r); paint();
  }
  /** Inline the scene sets its own height from the width, and the card adds the words and buttons; in full screen the scene takes what they leave. `closer` lets a cemetery on a big screen grow past its usual size. */
  function layout(o = {}) {
    document.documentElement.classList.toggle('full', !!o.full); $('full').hidden = !o.canFull; icon($('full'), o.full ? 'small' : 'big'); $('full').setAttribute('aria-label', o.full ? 'Leave full screen' : 'Full screen');
    measure(); $('say').style.minHeight = `${cap}px`; cap = Math.max(cap, $('say').offsetHeight); const band = cap + ACTS; $('stage').style.minHeight = o.full ? `${160 + band}px` : '';
    if (o.full) $('stage').style.height = ''; else {
      const w = $('stage').clientWidth;
      let h = clamp(w * .82, 290, 400);
      if (mode === 'cemetery') { S = clamp(w / 400, .8, 1.25); W = w / S; h = (240 + (rows() - 1) * 66) * S; }
      if (o.maxHeight != null) h = Math.min(h, Math.max(160, o.maxHeight - band));
      $('stage').style.height = Math.round(h + band) + 'px';
    }
    layout.last = o; size();
  }
  new ResizeObserver(() => layout(layout.last)).observe($('app'));
  const again = () => { measured = 0; layout(layout.last); }; if (document.fonts?.load) Promise.all(['700 20px Almendra', '400 20px Almendra'].map(f => document.fonts.load(f))).then(again, again);

  const CROWD = ['mug', 'kettle', 'plant', 'bear', 'robot'];
  const tidy = v => ({ ...v, name: String(v.name || 'It'), epitaph: String(v.epitaph || '') });
  frame = requestAnimationFrame(loop); $('say').classList.add('still'); say('Getting ready…'); acts(); layout();
  return {
    layout,
    /** While the AI is still writing. */
    preparing(v = {}) { if (mode !== 'wait') return; if (THINGS_SKY.includes(v.sky)) D.sky = v.sky; const n = typeof v.name === 'string' && v.name ? v.name : v.title; if (n) { paintOn(ctx); bigSize([String(n)]); say(String(n), v.toasts ? 'Stringing up the lights…' : v.graves ? 'Setting out the stones…' : 'Everyone is getting ready…', true); } need = true; },
    party(v) {
      const valid = (s, limit) => typeof s === 'string' && s.trim() && s.length <= limit;
      if (!valid(v.name, 48) || !valid(v.finale, 90) || !Array.isArray(v.toasts) ||
          v.toasts.length < 2 || v.toasts.length > 6 || !v.toasts.every(t => valid(t, 180)))
        return this.trouble('This party couldn’t be shown. Ask for it again.');
      const known = look => typeof look === 'string' && Object.hasOwn(THINGS, look);
      const guests = Array.isArray(v.guests) && v.guests.length >= 2 && v.guests.length <= 4 &&
        v.guests.every(q => known(q?.look) && valid(q.label,24)) ? v.guests.map(({look,label}) => ({look,label})) :
        [{ look: 'bear', label: 'the social secretary' }, { look: 'mug', label: 'here for the refills' }];
      wake();
      D = { name: v.name, finale: v.finale, toasts: v.toasts, look: known(v.look) ? v.look : 'document', guests };
      for (const field of ['entrance','toast','boarding','delay','reply','stamp']) {
        if (valid(v[field], field==='stamp'?36:['delay','reply'].includes(field)?90:100)) D[field]=v[field];
      }
      const shapes = v.drawing?.shapes;
      if (Array.isArray(shapes) && shapes.length && shapes.length<=40 &&
          shapes.every(q => q && typeof q==='object' && Object.keys(q).length<=18 &&
            Object.values(q).every(m => typeof m==='string' ? m.length<=1200 : Number.isFinite(m))))
        D.drawing = { shapes, face: Number.isFinite(v.drawing.face?.x) && Number.isFinite(v.drawing.face?.y) ? v.drawing.face : undefined };
      partySteps = script(D);
      mode = 'party'; measured = 0; auto = false; held = null;
      celebrate(0); layout(layout.last);
    },
    funeral(v, saved) {
      wake();
      D = { ...tidy(v), sky: v.sky || 'dusk', eulogy: (v.eulogy || []).map(String).filter(Boolean) }; if (!D.eulogy.length) D.eulogy = [`We are here for ${D.name}.`];
      const m = (v.mourners || []).filter(q => THINGS[q?.look]).slice(0, 4); D.crowd = m.length ? m : CROWD.filter(k => k !== v.look).slice(0, 4).map(look => ({ look }));
      mode = 'funeral'; step = 'arrive'; flowers = []; clods = []; settle(); laid = null; came = calm ? 1 : 0; line = drop = soil = stone = up = measured = 0; layout(layout.last);
      if (saved?.v === 1 && saved.step === 'done') { flowers = (saved.flowers || []).filter(f => f.x >= 0 && f.x <= 1).slice(0, 40).map(f => ({ ...f, t: OVER })); laid = OVER; came = stone = up = 1; go('done', true); } else go('arrive', true);
    },
    cemetery(v) { wake(); cv.style.touchAction = ''; D = { ...v, title: String(v.title || 'Cemetery'), sky: v.sky || 'dusk', graves: (v.graves || []).map(tidy) }; if (!D.graves.length) return this.trouble('There is nobody here yet.'); mode = 'cemetery'; pick = measured = 0; layout(layout.last); go('visit', true); },
    /** Puts the ceremony away: no frames, no sound, and nothing late can reach the next one. party, funeral and cemetery wake it. */
    rest() { asleep = true; cancelAnimationFrame(frame); hush(); mode = 'wait'; step = 'arrive'; D = { name: '', sky: 'dusk' }; music = []; clods = []; puffs = []; held = latestPhoto = null; drag = 0; auto = false; cv.style.touchAction = ''; $('say').replaceChildren(); $('acts').replaceChildren(); },
    trouble(t) { mode = 'wait'; say(t); acts(); },
    get step() { return mode === 'funeral' || mode === 'party' ? step : mode; },
    draw: paint,
    /** The picture that gets saved, as a canvas, or null outside a ceremony. */
    card,
  };
}
const THINGS_SKY = ['dusk', 'rain', 'night', 'snow', 'noon'];
