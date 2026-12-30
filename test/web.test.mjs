// The website edition in real browsers, served from dist/web under Gecko Road's own path and headers. Independent parts run side by side.
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, readFile, readdir, rm } from 'node:fs/promises';
import { promisify } from 'node:util';
import { chromium, firefox, webkit, devices } from 'playwright-core';
import { serve } from './web-host.mjs';
import { newYear } from '../apps/goodbye/web/new-year.js';
import { CANCELLED, SNOOZE, NEW_YEAR, LAUNCH, RUNNERS, REPO, MEETING, CEMETERY } from '../apps/goodbye/samples.js';

const PATH = '/projects/let-it-rip/play/', SHOTS = 'dist/web-shots', run = promisify(execFile), made = [];
const build = async (out, ...args) => { made.push(out); await run(process.execPath, ['web.mjs', '--out', out, ...args]); return out; };
await mkdir(SHOTS, { recursive: true });

/* ---------- the build itself ---------- */
const [plain, again, sited] = await Promise.all([build('dist/web-test-a'), build('dist/web-test-b'), build('dist/web-test-site', '--site', 'https://geckoroad.com' + PATH.slice(0, -1), '--home', '/projects/let-it-rip/')]);
const read = async dir => Object.fromEntries(await Promise.all((await readdir(dir)).sort().map(async f => [f, (await readFile(`${dir}/${f}`)).toString('base64')])));
assert.deepEqual(await read(plain), await read(again)); assert.deepEqual(await read(plain), await read('dist/web'));
const page0 = await readFile('dist/web/index.html', 'utf8'), page1 = await readFile(sited + '/index.html', 'utf8');
for (const html of [page0, page1]) { assert.doesNotMatch(html, /<script(?![^>]* src=)|<style|\son\w+=|<!--/); }
assert.doesNotMatch(page0, /(src|href)="\/|canonical|About the project/);
assert.match(page1, /rel="canonical" href="https:\/\/geckoroad\.com\/projects\/let-it-rip\/play\/"/); assert.match(page1, /src="\/projects\/let-it-rip\/play\/web-/); assert.match(page1, /href="\/projects\/let-it-rip\/">About the project/);
for (const f of ['index.html', 'LICENSE.txt', 'THIRD-PARTY-LICENSES.txt', 'build.json']) assert.ok(!(await readFile('dist/web/' + f, 'utf8')).includes('\r'), f + ' depends on the checkout');
assert.match(await readFile('dist/web/THIRD-PARTY-LICENSES.txt', 'utf8'), /almendra[\s\S]*SIL OPEN FONT LICENSE/i);
for (const bad of [['--site', 'nope'], ['--site', 'javascript:alert(1)'], ['--site', 'https://a.example/?q'], ['--home', 'javascript:alert(1)'], ['--home', '//evil.example'], ['--out', '../x'], ['--out', 'dist/bundle']]) await assert.rejects(run(process.execPath, ['web.mjs', ...bad]), e => e.code === 1, bad.join(' '));
console.log('ok   builds: the same twice, relative by default, absolute for --site, no inline script, licences, bad options');
assert.deepEqual(newYear(NEW_YEAR, new Date(2026, 11, 30)), NEW_YEAR);
for (const [d, name, next] of [[new Date(2027, 0, 5), '2026', '2027'], [new Date(2027, 6, 1), '2027', '2028'], [new Date(2031, 11, 31), '2031', '2032']]) { const v = newYear(NEW_YEAR, d); assert.equal(v.name, name); assert.match(v.finale, RegExp(next)); }
console.log('ok   New Year says goodbye to the right year');

const host = await serve({ [PATH]: 'dist/web', '/site/': sited, '/elsewhere/deep/er/': plain }), sitedHost = await serve({ [PATH]: sited });
const errors = [], browser = await chromium.launch(); console.log('Chromium', browser.version());

/** A page that writes down everything it should not do, and what it paints and plays. */
async function visit(at = '', { from = browser, name = 'chromium', origin = host.origin, path = PATH, ...options } = {}) {
  const context = await from.newContext({ viewport: { width: 1000, height: 760 }, acceptDownloads: true, ...options }), page = await context.newPage(); page.setDefaultTimeout(9000); page.setDefaultNavigationTimeout(30000); // a browser that has just started on a busy computer is slow to open its first page
 
  page.on('pageerror', e => errors.push(`${name}: ${e.message}`)); page.on('console', m => { if (m.type() === 'error') errors.push(`${name}: ${m.text()}`); });
  page.on('request', r => { if (!r.url().startsWith(origin + '/') && !/^(data|blob):/.test(r.url())) errors.push('Unexpected request to ' + r.url()); }); page.on('websocket', () => errors.push('Unexpected WebSocket'));
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', e => console.error('CSP ' + e.violatedDirective + ' ' + e.blockedURI));
    Object.assign(window, { paints: 0, frames: 0, notes: 0, masters: [] });
    const clear = CanvasRenderingContext2D.prototype.clearRect; CanvasRenderingContext2D.prototype.clearRect = function (...a) { window.paints++; return clear.apply(this, a); };
    const raf = window.requestAnimationFrame; window.requestAnimationFrame = f => raf(t => { window.frames++; f(t); });
    if (!window.OscillatorNode) return;
    const begin = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (...a) { window.notes++; return begin.apply(this, a); };
    const join = AudioNode.prototype.connect; AudioNode.prototype.connect = function (to, ...a) {
      if (to instanceof AudioDestinationNode && this instanceof GainNode) { const m = { level: 1 }, set = this.gain.setTargetAtTime.bind(this.gain); this.gain.setTargetAtTime = (v, ...b) => { m.level = v; return set(v, ...b); }; window.masters.push(m); }
      return join.call(this, to, ...a);
    };
  });
  await page.goto(origin + path + at); await page.evaluate(() => document.fonts.ready.then(() => 0));
  const ui = {
    page, context, press: async (...names) => { for (const n of names) await page.locator('#acts').getByRole('button', { name: n, exact: true }).click(); },
    said: text => page.locator('#say').getByText(text, { exact: true }).waitFor(), card: title => page.locator('#pick').getByRole('link', { name: title }),
    get: k => page.evaluate(k => window[k], k), wait: ms => page.waitForTimeout(ms),
    save: async title => { const [d] = await Promise.all([page.waitForEvent('download'), ui.press('Save the picture')]); assert.equal(d.suggestedFilename(), title); const b = await readFile(await d.path()); assert.equal(b.toString('latin1', 1, 4), 'PNG'); assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], [1080, 1350]); await page.locator('#told').getByText('Your picture is downloading.').waitFor(); return b; },
  };
  return ui;
}
const calm = { reducedMotion: 'reduce' }, phone = { hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 };
const count = (page, b, [r, g, b2]) => page.evaluate(async ([src, r, g, b]) => { const i = new Image(); i.src = 'data:image/png;base64,' + src; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let k = 0; k < d.length; k += 4) if (d[k] === r && d[k + 1] === g && d[k + 2] === b) n++; return n; }, [b.toString('base64'), r, g, b2]);
const colour = async (page, c) => ({ name: 'p.png', mimeType: 'image/png', buffer: Buffer.from(await page.evaluate(c => { const v = document.createElement('canvas'), x = v.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 300, 150); return v.toDataURL().split(',')[1]; }, c), 'base64') });

async function funeral(ui, v, title, file) {
  await ui.card(title).click(); await ui.said(v.name); await ui.press('Begin');
  for (const [i, line] of v.eulogy.entries()) { await ui.said(line); await ui.press(i < v.eulogy.length - 1 ? 'Go on' : 'Close the lid'); }
  await ui.press('Lower the box', 'Fill it in', 'Leave a flower', 'Leave a flower', 'Raise the stone'); await ui.said(v.epitaph); return ui.save(file);
}
/** From the curtains to the poster. Nobody presses Skip launch: the fuse, the stall and the flight all play out. */
async function party(ui, v, title, file, name) {
  await ui.card(title).click(); await ui.said('The Last Hurrah'); await ui.press('Open curtains'); await ui.said(v.entrance);
  for (const t of v.toasts) { await ui.press('Pass the mic'); await ui.said(t); }
  await ui.press('Raise a glass', 'Clink!'); await ui.said(v.toast); await ui.press('Bring out the rocket', 'Add sticker', 'Add sticker', 'Pack cargo', 'Change bag'); await ui.said('Emergency cake'); await ui.press('Boarding'); await ui.said(v.boarding);
  await ui.press('All aboard', 'Count down', 'Keep counting', 'Keep counting'); const lit = Date.now(); await ui.press('Light the fuse'); await ui.said('Stand back…'); await ui.said(v.delay); await ui.said(v.reply);
  assert.match(await ui.page.locator('#c').getAttribute('aria-label'), /rocket taking off/); const at = () => ui.page.locator('#c').evaluate(c => c.toDataURL()), still = await ui.page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches); if (name) { await ui.wait(name === 'mobile' ? 750 : 250); await ui.page.screenshot({ path: `${SHOTS}/flight-${name}.png`, fullPage: true }); } const before = await at(); await ui.wait(300); assert.ok(still || await at() !== before, 'the rocket did not move');
  await ui.said('Light up the sky!'); assert.ok(Date.now() - lit > 6500, 'the flight was cut short'); await ui.press('Firework'); await ui.said(v.finale); if (name) { await ui.wait(1500); await ui.press('Firework'); await ui.wait(350); await ui.page.screenshot({ path: `${SHOTS}/finale-${name}.png`, fullPage: true }); }
  await ui.press('Make poster'); await ui.said(v.stamp); const png = await ui.save(file); await ui.press('Replay'); await ui.said('The Last Hurrah'); return png;
}
const shot = (ui, name) => ui.page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true });

const TESTS = {
  async 'funeral: running shoes, normal motion, and hold it again'() { const ui = await visit(); await funeral(ui, RUNNERS, /My running shoes/, 'let-it-rip-my-running-shoes-memorial.png'); await ui.press('Hold it again'); await ui.said(RUNNERS.name); await ui.press('Begin'); await ui.said(RUNNERS.eulogy[0]); },
  async 'funeral: side project'() { await funeral(await visit('', calm), REPO, /My abandoned side project/, 'let-it-rip-my-abandoned-side-project-memorial.png'); },
  async 'funeral: the meeting that was an email'() { await funeral(await visit('', calm), MEETING, /The meeting that was an email/, 'let-it-rip-the-meeting-that-was-an-email-memorial.png'); },
  async 'party: weekly meeting, whole flight, desktop'() { await party(await visit('', { viewport: { width: 1440, height: 900 } }), CANCELLED, /The weekly meeting/, 'let-it-rip-the-weekly-meeting-poster.png', 'desktop'); },
  async 'party: snooze, whole flight, phone size'() { await party(await visit('', phone), SNOOZE, /My snooze habit/, 'let-it-rip-my-snooze-habit-poster.png', 'mobile'); },
  async 'party: beta, whole flight, reduced motion'() { await party(await visit('', calm), LAUNCH, /A product beta/, 'let-it-rip-a-product-beta-poster.png'); },
  async 'party: New Year, whole flight, reduced motion'() { await party(await visit('', calm), newYear(NEW_YEAR), /New Year/, 'let-it-rip-new-year-poster.png'); },

  async 'cemetery: buttons, arrow keys, taps, wraparound'() {
    const ui = await visit('', calm), all = CEMETERY.graves; await ui.card(/Explore the junk drawer/).click();
    for (const v of all) { await ui.said(v.epitaph); await ui.press('Next'); } await ui.said(all[0].epitaph); await ui.press('Previous'); await ui.said(all.at(-1).epitaph);
    await ui.page.keyboard.press('ArrowRight'); await ui.said(all[0].epitaph); await ui.page.keyboard.press('ArrowLeft'); await ui.said(all.at(-1).epitaph);
    const box = await ui.page.locator('#c').boundingBox(), seen = new Set(); for (let y = box.y + 90; y < box.y + box.height - 160; y += 26) for (let x = 20; x < box.width; x += 40) { await ui.page.mouse.click(box.x + x, y); seen.add(await ui.page.locator('#say span').textContent()); } assert.equal(seen.size, all.length, 'a stone cannot be clicked');
  },

  async 'keyboard only, from the first Tab to the picture and back'() {
    const ui = await visit('', calm), { page } = ui, key = k => page.keyboard.press(k), focused = () => page.evaluate(() => document.activeElement.textContent), ring = async () => assert.equal(await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle), 'solid');
    await key('Tab'); assert.match(await focused(), /My running shoes/); await ring(); await key('Enter');
    for (const label of ['Begin', 'Go on', 'Go on', 'Go on', 'Close the lid', 'Lower the box', 'Fill it in', 'Raise the stone', 'Save the picture']) { await page.waitForFunction(l => document.activeElement.textContent === l, label); await ring(); await key('Enter'); }
    await page.locator('#told button').first().waitFor(); await key('Tab'); assert.equal(await focused(), 'Open the picture'); await key('Enter'); const img = page.locator('#picture img'); await page.locator('#picture img[src]').waitFor(); assert.match(await img.getAttribute('src'), /^data:image\/png/); assert.equal(await img.evaluate(i => i.decode().then(() => i.naturalWidth)), 1080);
    await key('Escape'); await img.waitFor({ state: 'hidden' }); assert.equal(await focused(), 'Open the picture');
    await page.locator('#which').focus(); await page.locator('#which').selectOption('beta'); await ui.said('The Last Hurrah'); assert.equal(await page.evaluate(() => document.activeElement.id), 'which');
    await page.goBack(); await ui.said(RUNNERS.name); await page.goBack(); await page.locator('#pick').waitFor(); assert.match(await focused(), /My running shoes/); await page.goForward(); await ui.said(RUNNERS.name); await page.goForward(); await ui.said('The Last Hurrah'); assert.equal(await page.locator('#which').inputValue(), 'beta');
  },

  async 'touch: the box, the earth, flowers, and a party by hand'() {
    const ui = await visit('#running-shoes', phone), { page } = ui, cdp = await ui.context.newCDPSession(page), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    const drag = async pts => { await touch('touchStart', ...pts[0]); for (const p of pts.slice(1)) { await touch('touchMove', ...p); await ui.wait(16); } await touch('touchEnd'); }, line = (a, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => a.map((v, k) => v + (b[k] - v) * i / n));
    await ui.wait(2200); await ui.press('Begin'); await ui.wait(900); await ui.press('Go on'); await ui.wait(700); await shot(ui, 'funeral-mobile'); await ui.press('Go on', 'Go on', 'Close the lid'); await ui.said('Let it down gently.'); await ui.wait(800);
    const c = await page.locator('#c').boundingBox(), band = await page.locator('#band').boundingBox(), y = band.y - 86; assert.equal(await page.locator('#c').evaluate(e => e.style.touchAction), 'none'); await drag(line([195, y - 40], [195, y + 90])); await ui.said('Now the earth.');
    await drag(Array.from({ length: 60 }, (_, i) => [195 + 55 * Math.sin(i * .9), y])); await ui.said('Leave a flower.'); await page.touchscreen.tap(150, y + 40); await page.touchscreen.tap(240, y + 40); await ui.wait(1300); await ui.press('Raise the stone'); await ui.wait(3300); await ui.save('let-it-rip-my-running-shoes-memorial.png'); await shot(ui, 'stone-mobile'); assert.equal(await page.evaluate(() => scrollY), 0); assert.ok(c.height > 500);
    await page.locator('#next').tap(); await ui.said(REPO.name); await page.locator('#which').selectOption('snooze'); await ui.said('The Last Hurrah'); const s = 390 / 400, floor = (await page.locator('#band').boundingBox()).y - 34 * s, spot = (x, up) => [195 + x * s, floor - up * s];
    const top = await page.locator('#c').boundingBox(), cord = [195 + 132 * s, top.y + (floor - top.y) * .52]; await drag(line(cord, [cord[0], cord[1] + 90])); await ui.said(SNOOZE.entrance); await ui.press('Pass the mic', 'Pass the mic', 'Pass the mic', 'Pass the mic', 'Raise a glass'); await ui.wait(1500); await drag(line(spot(-67, 137), spot(20, 137))); await ui.said(SNOOZE.toast);
    await ui.press('Bring out the rocket'); await ui.wait(1500); await page.touchscreen.tap(...spot(0, 100)); await ui.page.getByText('Stickers on board · 1').waitFor(); await ui.press('Pack cargo', 'Boarding'); await drag(line(spot(0, 30), spot(0, 150))); await ui.said('Window seat. No layovers.'); await ui.press('Count down', 'Keep counting', 'Keep counting'); await page.touchscreen.tap(...spot(74, 30)); await ui.said('Stand back…');
  },

  async 'sound: none before a press, mute, and none left over after a switch'() {
    const ui = await visit('#weekly-meeting'); await ui.wait(900); assert.equal(await ui.get('notes'), 0, 'sound before any press');
    await ui.press('Open curtains'); await ui.wait(500); assert.ok(await ui.get('notes') > 0); const mute = ui.page.locator('#mute'); await mute.click(); assert.equal(await mute.getAttribute('aria-label'), 'Turn sound on'); await ui.wait(100); const n = await ui.get('notes'); await ui.press('Pass the mic'); await ui.wait(500); assert.equal(await ui.get('notes'), n, 'a muted scene played'); assert.equal(await ui.page.evaluate(() => masters.at(-1).level), 0);
    await ui.page.locator('#next').click(); await ui.press('Open curtains'); await ui.wait(400); assert.equal(await ui.get('notes'), n, 'the next one forgot the mute'); await mute.click(); await ui.press('Pass the mic'); await ui.wait(400); const m = await ui.get('notes'); assert.ok(m > n);
    await ui.page.locator('#which').selectOption('running-shoes'); const left = await ui.get('notes'); await ui.wait(700); assert.ok((await ui.get('masters')).every(o => o.level === 0), 'old notes still sound'); assert.equal(await ui.get('notes'), left, 'the party plays on');
    await ui.press('Begin'); await ui.wait(50); const k = await ui.get('masters'); assert.equal(k.at(-1).level, 1); await ui.page.locator('#back').click(); await ui.wait(60); assert.ok((await ui.get('masters')).every(o => o.level === 0), 'notes follow the visitor back');
  },

  async 'idle: the front page and a hidden scene paint nothing'() {
    const ui = await visit(), still = async why => { const a = [await ui.get('paints'), await ui.get('frames')]; await ui.wait(500); assert.deepEqual([await ui.get('paints'), await ui.get('frames')], a, why); };
    await ui.page.mouse.move(2, 2); await ui.wait(2300); await still('front page'); const p = await ui.get('paints'); await ui.card(/A product beta/).hover(); await ui.wait(300); assert.ok(await ui.get('paints') > p + 3, 'a card should move under the pointer'); await ui.page.mouse.move(2, 2); await ui.wait(100); await still('after hover');
    await ui.card(/The weekly meeting/).click(); await ui.press('Open curtains'); const q = await ui.get('paints'); await ui.wait(300); assert.ok(await ui.get('paints') > q + 3); await ui.page.mouse.move(2, 2); await ui.page.locator('#back').click(); await ui.page.mouse.move(2, 2); await ui.wait(200); await still('back on the front page');
  },
  async 'the front page picture is finished after a deep link, an early exit and reduced motion'() {
    const picture = ui => ui.page.locator('#dusk').evaluate(c => c.toDataURL()), want = await visit(); await want.wait(2300); const done = await picture(want), wrong = [], same = async (ui, why) => { await ui.page.locator('#pick').waitFor(); await ui.wait(300); if (await picture(ui) !== done) wrong.push(why); };
    const deep = await visit('#running-shoes'); await deep.said(RUNNERS.name); await deep.page.locator('#back').click(); await same(deep, 'after a deep link');
    const early = await visit(); await early.wait(300); await early.card(/A product beta/).click(); await early.said('The Last Hurrah'); await early.page.locator('#back').click(); await same(early, 'after leaving during the entrance');
    const quiet = await visit('', calm); await quiet.page.emulateMedia({ reducedMotion: 'no-preference' }); await same(quiet, 'after reduced motion is turned off'); assert.deepEqual(wrong, []);
  },
  async 'a slow picture never opens over the next ceremony'() {
    const ui = await visit('#running-shoes', calm), { page } = ui, to = ['Begin', 'Go on', 'Go on', 'Go on', 'Close the lid', 'Lower the box', 'Fill it in', 'Raise the stone'], wrong = [];
    await page.evaluate(() => { const read = FileReader.prototype.readAsDataURL; FileReader.prototype.readAsDataURL = function (b) { window.late = () => new Promise(r => { this.addEventListener('load', () => setTimeout(r, 50)); read.call(this, b); }); }; });
    for (const [id, why] of [['#again', 'start over'], ['#next', 'the next one'], ['#back', 'the front page']]) { await ui.press(...to, 'Save the picture'); await page.getByRole('button', { name: 'Open the picture' }).click(); await page.waitForFunction(() => window.late); await page.locator(id).click(); await ui.wait(60); await page.evaluate(async () => { await late(); window.late = null; }); if (await page.locator('#picture').evaluate(d => d.open && (d.close(), true))) wrong.push('opened over ' + why); } assert.deepEqual(wrong, []);
  },
  async 'reduced motion: nothing moves by itself'() {
    const ui = await visit('', calm); await ui.wait(400); const p = await ui.get('paints'); await ui.card(/New Year/).hover(); await ui.wait(400); assert.equal(await ui.get('paints'), p); await ui.card(/My running shoes/).click(); await ui.press('Begin'); await ui.wait(300); const q = await ui.get('paints'); await ui.wait(400); assert.equal(await ui.get('paints'), q); assert.equal(await ui.page.locator('#say span').evaluate(e => getComputedStyle(e).animationName), 'none');
  },

  async 'switching half way: every next ceremony opens at its beginning and stays there'() {
    const ui = await visit('#running-shoes'), { page } = ui, to = id => page.locator('#which').selectOption(id); await ui.press('Begin', 'Go on', 'Go on', 'Go on', 'Close the lid', 'Lower the box'); await to('meeting-email'); await ui.said(MEETING.name); await ui.wait(2200); await ui.said(MEETING.name); await ui.press('Begin'); await ui.said(MEETING.eulogy[0]);
    await to('weekly-meeting'); for (const b of ['Open curtains', 'Pass the mic', 'Pass the mic', 'Pass the mic', 'Pass the mic', 'Raise a glass', 'Clink!', 'Bring out the rocket', 'Pack cargo', 'Boarding', 'All aboard', 'Count down', 'Keep counting', 'Keep counting', 'Light the fuse']) await ui.press(b); await to('cemetery'); await ui.wait(3000); await ui.said(CEMETERY.graves[0].epitaph); assert.equal(await page.locator('#c').evaluate(e => e.style.touchAction), '');
    await to('beta'); await ui.said('The Last Hurrah'); await ui.press('Open curtains'); await page.locator('#again').click(); await ui.said('The Last Hurrah'); await page.locator('#next').click(); assert.match(page.url(), /#new-year$/); await page.locator('#next').click(); assert.match(page.url(), /#running-shoes$/); await ui.said(RUNNERS.name);
    assert.equal(await page.title(), 'My running shoes | Let It RIP'); await page.goto(host.origin + PATH + '#nonsense'); await page.locator('#pick').waitFor();
  },

  async 'photos stay here, reach the picture, and never the next ceremony'() {
    const ui = await visit('#running-shoes', calm), { page } = ui, file = page.locator('#file'); await file.setInputFiles(await colour(page, '#00ff00')); await page.getByText('The photo stays here unless you save the picture.').waitFor();
    await ui.press('Begin', 'Go on', 'Go on', 'Go on', 'Close the lid', 'Lower the box', 'Fill it in', 'Raise the stone'); assert.ok(await count(page, await ui.save('let-it-rip-my-running-shoes-memorial.png'), [0, 255, 0]) > 1000);
    await page.locator('#next').click(); await ui.said(REPO.name); await page.evaluate(() => { const O = Image; window.Image = function () { window.Image = O; const i = new O(); i.addEventListener('load', e => { e.stopImmediatePropagation(); window.late = () => i.onload(); }, { once: true }); return i; }; }); await file.setInputFiles(await colour(page, '#ff00ff')); await page.waitForFunction(() => window.late);
    await page.locator('#next').click(); await ui.said(MEETING.name); await page.evaluate(() => late()); await ui.press('Begin', 'Go on', 'Go on', 'Go on', 'Close the lid', 'Lower the box', 'Fill it in', 'Raise the stone'); const png = await ui.save('let-it-rip-the-meeting-that-was-an-email-memorial.png'); assert.equal(await count(page, png, [255, 0, 255]) + await count(page, png, [0, 255, 0]), 0);
  },
  async 'a failed download says so, shows the picture, and can be tried again'() {
    const ui = await visit('#side-project', calm), { page } = ui; await ui.press('Begin', 'Go on', 'Go on', 'Go on', 'Close the lid', 'Lower the box', 'Fill it in', 'Raise the stone'); await page.evaluate(() => { window.real = URL.createObjectURL; URL.createObjectURL = () => { throw Error('no'); }; });
    await ui.press('Save the picture'); await page.getByText('The download didn’t start. Try again, or open the picture.').waitFor(); await page.getByRole('button', { name: 'Open the picture' }).click(); assert.equal(await page.locator('#picture img[src]').evaluate(i => i.decode().then(() => i.naturalHeight)), 1350); await page.getByRole('button', { name: 'Close' }).click();
    await page.evaluate(() => { URL.createObjectURL = real; }); const [d] = await Promise.all([page.waitForEvent('download'), ui.press('Not saved')]); assert.match(d.suggestedFilename(), /side-project-memorial/); await page.locator('#acts').getByRole('button', { name: 'Saved' }).waitFor();
  },

  async 'any folder, a missing last slash, and an install link'() {
    for (const [origin, path] of [[host.origin, '/elsewhere/deep/er/'], [sitedHost.origin, PATH.slice(0, -1)]]) { const ui = await visit('#cemetery', { ...calm, origin, path }); await ui.said(CEMETERY.graves[0].epitaph); assert.ok(await ui.page.evaluate(() => document.fonts.check('700 20px Almendra'))); }
    const ui = await visit(); for (const text of ['These eight are prepared samples.', 'your own AI writes one', 'runs without any AI']) assert.ok((await ui.page.locator('#pick').innerText()).includes(text)); assert.equal(await ui.page.locator('.links a').first().getAttribute('href'), 'https://github.com/alx-chuong/let-it-rip#install');
  },
  async 'still pictures for the record'() {
    await Promise.all([[{ viewport: { width: 1440, height: 900 } }, 'desktop'], [phone, 'mobile']].map(async ([o, n]) => { const ui = await visit('#cemetery', o); await ui.press('Next'); await ui.wait(300); await shot(ui, 'cemetery-' + n); if (n === 'mobile') return; await ui.page.locator('#which').selectOption('running-shoes'); await ui.wait(2200); await ui.press('Begin'); await ui.wait(900); await ui.press('Go on'); await ui.wait(700); await shot(ui, 'funeral-' + n); await ui.press('Go on', 'Go on', 'Close the lid', 'Lower the box', 'Fill it in', 'Leave a flower', 'Leave a flower', 'Raise the stone'); await ui.wait(3300); await shot(ui, 'stone-' + n); }));
  },
};
for (const [w, h] of [[320, 568], [390, 844], [768, 1024], [1440, 900], [660, 800], [390, 480], [844, 390], [320, 300]]) TESTS[`layout ${w}x${h}`] = async () => {
  const ui = await visit('', { ...calm, viewport: { width: w, height: h }, hasTouch: w < 800 }), { page } = ui;
  const fits = async why => {
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), why + ' is too wide');
    for (const r of await page.evaluate(() => [...document.querySelectorAll('#pick a, #play a, #play button, #play select')].filter(e => e.getClientRects().length).map(e => { scrollTo(0, scrollY + e.getBoundingClientRect().y - innerHeight / 2); /* as a visitor can, unlike scrollIntoView, which also moves clipped boxes */ const b = e.getBoundingClientRect(), t = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return { ok: e.contains(t), x: b.x >= 0 && b.right <= innerWidth + .5, big: b.height >= 43.5 || !!e.closest('#note'), text: e.textContent }; }))) assert.ok(r.ok && r.x && r.big, `${why}: ${JSON.stringify(r)}`);
    const say = page.locator('#say'); if (await say.isVisible()) assert.ok(await say.evaluate(e => e.offsetHeight + document.getElementById('acts').offsetHeight + 100 < document.getElementById('stage').offsetHeight), why + ' leaves no room for the scene');
  };
  await fits('front page'); if (h > 480) { await page.evaluate(() => scrollTo(0, 0)); await shot(ui, `picker-${w}`); }
  await ui.card(/The meeting that was an email/).click(); await fits('arrive'); await ui.press('Begin'); await fits('words'); await ui.press('Go on', 'Go on', 'Go on', 'Close the lid'); await fits('lower'); await ui.press('Lower the box', 'Fill it in'); await fits('flowers'); await ui.press('Raise the stone', 'Save the picture'); await page.locator('#told button').first().waitFor(); await fits('stone'); await page.getByRole('button', { name: 'Open the picture' }).click(); const close = page.getByRole('button', { name: 'Close' }); await close.scrollIntoViewIfNeeded(); await close.click();
  await page.locator('#which').selectOption('cemetery'); await fits('cemetery'); await page.locator('#next').click(); await fits('party'); await ui.press('Open curtains', 'Pass the mic'); await fits('roast');
};
/** The same journey in the other engines, where they are installed. Emulated phones, not real ones. */
for (const [name, engine, options] of [['webkit', webkit, devices['iPhone 14']], ['firefox', firefox, {}]]) TESTS[`${name}: a funeral, a cemetery and a launch`] = async () => {
  let from; try { from = await engine.launch(); } catch (e) { if (!/Executable doesn't exist/.test(e.message)) throw e; return 'skipped, not installed'; }
  try {
    const ui = await visit('', { from, name, ...options, ...calm }); await funeral(ui, RUNNERS, /My running shoes/, 'let-it-rip-my-running-shoes-memorial.png'); await ui.page.getByRole('button', { name: 'Open the picture' }).click(); assert.equal(await ui.page.locator('#picture img[src]').evaluate(i => i.decode().then(() => i.naturalWidth)), 1080); await ui.page.getByRole('button', { name: 'Close' }).click();
    await ui.page.locator('#which').selectOption('cemetery'); await ui.press('Next'); await ui.said(CEMETERY.graves[1].epitaph); await ui.page.locator('#back').click(); assert.ok(await ui.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await party(ui, CANCELLED, /The weekly meeting/, 'let-it-rip-the-weekly-meeting-poster.png'); return from.version();
  } finally { await from.close(); }
};

const only = process.argv[2], todo = Object.entries(TESTS).filter(([n]) => !only || n.includes(only)); let failed = 0;
try {
  await Promise.all(Array.from({ length: 6 }, async () => { for (let t; (t = todo.shift());) try { const more = await t[1](); console.log('ok  ', t[0], more ?? ''); } catch (e) { failed++; console.log('FAIL', t[0], '\n', e.stack); } }));
  assert.deepEqual(errors, []); assert.equal(failed, 0);
} finally { await browser.close(); host.close(); sitedHost.close(); for (const d of made) await rm(d, { recursive: true, force: true }); }
