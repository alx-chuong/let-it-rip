import assert from 'node:assert/strict';
import { writeFileSync, mkdirSync } from 'node:fs';
import { server, page, wait, createCanvas, loadImage } from '../../../test/harness.mjs';
import { RUNNERS, REPO, MEETING, CEMETERY } from '../samples.js';
mkdirSync('dist/shots', { recursive: true });
const client = await server(), { tools } = await client.listTools();
const html = (await client.readResource({ uri: tools.find(t => t.name === 'hold_funeral')._meta.ui.resourceUri })).contents[0].text;
async function open(tool, args, o = {}) {
  const ui = await page(html, o); const bridge = await ui.connect(client); if (o.context?.viewState) await wait(30);
  await bridge.sendToolInputPartial({ arguments: { name: args.name, title: args.title } }); await wait(40); ui.first = ui.text();
  await bridge.sendToolInput({ arguments: args }); await bridge.sendToolResult(await client.callTool({ name: tool, arguments: args })); await wait(60); ui.bridge = bridge; return ui;
}
async function sheet(name, shots, cols = 3) { const w = shots[0].width, h = Math.max(...shots.map(s => s.height)), c = createCanvas(w * cols, h * Math.ceil(shots.length / cols)), x = c.getContext('2d'); shots.forEach((s, i) => x.drawImage(s, i % cols * w, Math.floor(i / cols) * h)); writeFileSync(`dist/shots/${name}.png`, c.toBuffer('image/png')); }

const button = (ui, t) => [...ui.win.document.querySelectorAll('#acts button')].find(b => b.textContent === t), focused = ui => ui.win.document.activeElement.textContent;
// jsdom keeps the focus on a disabled button and browsers don't, so check that it is never really disabled
const busy = (ui, t) => { const b = button(ui, t); assert.equal(b.disabled, false, `${t} would drop the focus`); assert.equal(b.getAttribute('aria-disabled'), 'true'); };
const until = async (f, ms = 12000) => { for (const t = Date.now(); Date.now() - t < ms; await wait(50)) if (f()) return; };
async function full(name, f, o) {
  const ui = await open('hold_funeral', f, o), shots = []; assert.match(ui.first, /coat/); assert.ok(ui.text().startsWith(f.name)); await wait(2300); shots.push(await ui.shot());
  ui.press('Begin'); for (const [i, l] of f.eulogy.entries()) { assert.equal(ui.text(), l); if (i === 0) { await wait(50); shots.push(await ui.shot()); } ui.press(i < f.eulogy.length - 1 ? 'Go on' : 'Close the lid'); }
  button(ui, 'Lower the box').focus(); ui.press('Lower the box'); busy(ui, 'Lower the box'); await wait(700); shots.push(await ui.shot()); await until(() => /Now the earth/.test(ui.text())); assert.match(ui.text(), /Now the earth/); assert.equal(focused(ui), 'Fill it in');
  if (o?.rub) { ui.touch('pointerdown', 195, 220); for (let i = 0; i < 40; i++) ui.touch('pointermove', i % 2 ? 230 : 160, 220); ui.touch('pointerup', 195, 220); } else { ui.press('Fill it in'); busy(ui, 'Fill it in'); await wait(900); shots.push(await ui.shot()); await until(() => /Leave a flower/.test(ui.text())); }
  assert.match(ui.text(), /Leave a flower/); for (const x of [150, 185, 215, 240]) { ui.touch('pointerdown', x, 300); ui.touch('pointerup', x, 300); }
  ui.press('Raise the stone'); await wait(4200); shots.push(await ui.shot()); assert.ok(ui.text().startsWith(f.epitaph)); assert.match(ui.log.context[0], /left 4 flowers/); assert.equal(ui.log.state.flowers.length, 4);
  ui.press('Save the picture'); await wait(80); assert.match(ui.log.files[0].uri, /\.png$/); assert.ok(ui.log.files[0].blob.length > 1000);
  await sheet(name, shots); assert.deepEqual(ui.errors, []); console.log(`ok   ${name}: whole ceremony, ${ui.log.files[0].uri}`); return ui;
}
await Promise.all([
  full('shoes', RUNNERS, { rub: true }).then(async ui => {
    const again = await open('hold_funeral', RUNNERS, { context: { viewState: ui.log.state } }); assert.ok(again.text().startsWith(RUNNERS.epitaph), 'reopened chat should show the stone'); again.press('Hold it again'); assert.deepEqual(again.buttons(), ['Use a photo', 'Begin']); console.log('ok   a reopened chat still shows the headstone');
  }),
  full('repo', REPO), full('meeting', MEETING, { w: 700 }),
  (async () => { const ui = await open('open_cemetery', CEMETERY); await wait(60); const shots = [await ui.shot()]; assert.ok(ui.text().startsWith('Survived by')); ui.press('Next'); assert.ok(ui.text().startsWith('It used to sing')); ui.press('Previous'); ui.press('Previous'); assert.ok(ui.text().startsWith('Nobody looked inside')); await wait(60); shots.push(await ui.shot());
    const big = await open('open_cemetery', { ...CEMETERY, title: 'Everything', sky: 'snow', graves: Array.from({ length: 24 }, (_, i) => ({ ...CEMETERY.graves[i % 7], name: `${CEMETERY.graves[i % 7].name} ${i + 1}` })) }); await wait(60); shots.push(await big.shot()); await sheet('cemetery', shots); assert.deepEqual([...ui.errors, ...big.errors], []); console.log('ok   cemetery, 7 and 24 graves'); })(),
  (async () => { const ui = await open('hold_funeral', RUNNERS, { reduced: true, w: 320 }); ui.press('Begin'); for (let i = 0; i < 3; i++) ui.press('Go on'); ui.press('Close the lid'); ui.press('Lower the box'); ui.press('Fill it in'); ui.press('Raise the stone'); assert.ok(ui.text().startsWith(RUNNERS.epitaph)); await wait(40); assert.match(ui.log.context[0], /left 0 flowers/); assert.equal(ui.log.state.flowers.length, 1); assert.deepEqual(ui.errors, []); console.log('ok   reduced motion, 320 wide, no flowers left'); })(),
  (async () => { const ui = await open('hold_funeral', { ...RUNNERS, status: 'leaving' }, { reduced: true }); ui.press('Begin'); for (let i = 0; i < 3; i++) ui.press('Go on'); for (const b of ['Close the lid', 'Lower the box', 'Fill it in', 'Raise the stone', 'Save the picture']) ui.press(b);
    busy(ui, 'Save the picture'); [...ui.win.document.querySelectorAll('#acts button')].at(-1).click(); await wait(1500); assert.equal(ui.log.files.length, 1, 'a second press while saving should do nothing'); ui.press('Saved'); await wait(80); assert.equal(ui.log.files[0].blob, ui.log.files[1].blob, 'an early save should show the finished stone'); console.log('ok   saving early, and only once'); })(),
  (async () => { const ui = await open('open_cemetery', CEMETERY); button(ui, 'Previous').focus(); ui.press('Previous'); assert.equal(focused(ui), 'Previous'); button(ui, 'Next').focus(); ui.press('Next'); assert.equal(focused(ui), 'Next'); console.log('ok   the keyboard stays on Previous or Next'); })(),
  (async () => { const { died, ...f } = RUNNERS, ui = await open('hold_funeral', f); assert.equal(ui.$('say').querySelector('small').textContent, 'born 2020'); console.log('ok   a gone thing with no end date'); })(),
  (async () => { const ui = await open('hold_funeral', RUNNERS); ui.press('Begin'); for (let i = 0; i < 3; i++) ui.press('Go on'); for (const b of ['Close the lid', 'Lower the box']) ui.press(b); await until(() => button(ui, 'Fill it in')); ui.press('Fill it in'); await until(() => button(ui, 'Raise the stone')); ui.press('Raise the stone'); ui.press('Save the picture');
    const grey = s => { const c = createCanvas(s.width, s.height).getContext('2d'); c.drawImage(s, 0, 0); const d = c.getImageData(0, 0, s.width, s.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] === 0xcf && d[i + 1] === 0xc3 && d[i + 2] === 0xcd) n++; return n; };
    await wait(2500); const early = grey(await loadImage(Buffer.from(ui.log.files[0].blob, 'base64'))), late = grey(await ui.shot()); assert.ok(late > 500, `stone not found, ${late}`); assert.ok(early > late * .9, `early save shows ${early} of ${late}`); console.log('ok   an early save shows the whole stone'); })(),
  (async () => { const pink = async width => { const ui = await open('hold_funeral', { ...RUNNERS, drawing: { shapes: [{ kind: 'rect', x: 10, y: 10, w: 80, h: 80, fill: '#fff', stroke: '#ff00ff', width }] } }, { reduced: true }), s = await ui.shot(), c = createCanvas(s.width, s.height).getContext('2d'); c.drawImage(s, 0, 0); const d = c.getImageData(0, 0, s.width, s.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 240 && d[i + 1] < 20 && d[i + 2] > 240) n++; return n; };
    assert.ok(await pink(3) > 0); assert.equal(await pink(0), 0); console.log('ok   an outline of width 0 is not drawn'); })(),
  (async () => { const ui = await open('hold_funeral', RUNNERS, { caps: { downloadFile: undefined, viewState: undefined, updateModelContext: undefined }, reduced: true, context: { availableDisplayModes: ['inline'] } }); assert.ok(ui.$('full').hidden); ui.press('Begin'); for (let i = 0; i < 3; i++) ui.press('Go on'); for (const b of ['Close the lid', 'Lower the box', 'Fill it in']) ui.press(b); button(ui, 'Raise the stone').focus(); ui.press('Raise the stone'); assert.deepEqual(ui.buttons(), ['Hold it again']); assert.equal(focused(ui), 'Hold it again'); assert.deepEqual(ui.errors, []); console.log('ok   an app that offers no saving, memory or full screen'); })(),
  (async () => { const ui = await open('hold_funeral', RUNNERS); ui.press('Full screen'); await wait(60); assert.deepEqual(ui.log.modes, ['fullscreen']); assert.ok(ui.win.document.documentElement.classList.contains('full')); ui.press('Leave full screen'); await wait(60); assert.ok(!ui.win.document.documentElement.classList.contains('full')); console.log('ok   full screen and back'); })(),
  (async () => { const nasty = { ...RUNNERS, name: '<img src=x onerror=alert(1)>', drawing: { shapes: [{ kind: 'path', d: 'not a path', fill: 'url(#x)' }, { kind: 'polygon', points: 'a,b', fill: 'zzz' }, { kind: 'rect', x: 0, y: 0, w: 0, h: 0, r: 50, stroke: '#000' }, { kind: 'ellipse', fill: 'none' }, { kind: 'line' }, { kind: 'text' }] } }; const ui = await open('hold_funeral', nasty); await wait(200); assert.equal(ui.win.document.querySelectorAll('#say img').length, 0); assert.deepEqual(ui.errors, []);
    const c = await page(html); const b = await c.connect(client); await b.sendToolCancelled({ reason: 'x' }); await wait(40); assert.match(c.text(), /Called off/); console.log('ok   hostile names, broken drawings, a cancelled call'); })(),
]);
process.exit(0);
