import assert from 'node:assert/strict';
import { writeFileSync, mkdirSync } from 'node:fs';
import { server, page, wait, createCanvas } from '../../../test/harness.mjs';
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

const until = async (f, ms = 12000) => { for (const t = Date.now(); Date.now() - t < ms; await wait(50)) if (f()) return; };
async function full(name, f, o) {
  const ui = await open('hold_funeral', f, o), shots = []; assert.match(ui.first, /coat/); assert.ok(ui.text().startsWith(f.name)); await wait(2300); shots.push(await ui.shot());
  ui.press('Begin'); for (const [i, l] of f.eulogy.entries()) { assert.equal(ui.text(), l); if (i === 0) { await wait(50); shots.push(await ui.shot()); } ui.press(i < f.eulogy.length - 1 ? 'Go on' : 'Close the lid'); }
  ui.press('Lower the box'); await wait(700); shots.push(await ui.shot()); await until(() => /Now the earth/.test(ui.text())); assert.match(ui.text(), /Now the earth/);
  if (o?.rub) { ui.touch('pointerdown', 195, 220); for (let i = 0; i < 40; i++) ui.touch('pointermove', i % 2 ? 230 : 160, 220); ui.touch('pointerup', 195, 220); } else { ui.press('Fill it in'); await wait(900); shots.push(await ui.shot()); await until(() => /Leave a flower/.test(ui.text())); }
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
  (async () => { const ui = await open('hold_funeral', RUNNERS, { reduced: true, w: 320 }); ui.press('Begin'); for (let i = 0; i < 3; i++) ui.press('Go on'); ui.press('Close the lid'); ui.press('Lower the box'); ui.press('Fill it in'); ui.press('Raise the stone'); assert.ok(ui.text().startsWith(RUNNERS.epitaph)); assert.deepEqual(ui.errors, []); console.log('ok   reduced motion, 320 wide'); })(),
  (async () => { const ui = await open('hold_funeral', RUNNERS, { caps: { downloadFile: undefined, viewState: undefined, updateModelContext: undefined }, reduced: true, context: { availableDisplayModes: ['inline'] } }); assert.ok(ui.$('full').hidden); ui.press('Begin'); for (let i = 0; i < 3; i++) ui.press('Go on'); for (const b of ['Close the lid', 'Lower the box', 'Fill it in', 'Raise the stone']) ui.press(b); assert.deepEqual(ui.buttons(), ['Hold it again']); assert.deepEqual(ui.errors, []); console.log('ok   an app that offers no saving, memory or full screen'); })(),
  (async () => { const ui = await open('hold_funeral', RUNNERS); ui.press('Full screen'); await wait(60); assert.deepEqual(ui.log.modes, ['fullscreen']); assert.ok(ui.win.document.documentElement.classList.contains('full')); ui.press('Leave full screen'); await wait(60); assert.ok(!ui.win.document.documentElement.classList.contains('full')); console.log('ok   full screen and back'); })(),
  (async () => { const nasty = { ...RUNNERS, name: '<img src=x onerror=alert(1)>', drawing: { shapes: [{ kind: 'path', d: 'not a path', fill: 'url(#x)' }, { kind: 'polygon', points: 'a,b', fill: 'zzz' }, { kind: 'rect', x: 0, y: 0, w: 0, h: 0, r: 50, stroke: '#000' }, { kind: 'ellipse', fill: 'none' }, { kind: 'line' }, { kind: 'text' }] } }; const ui = await open('hold_funeral', nasty); await wait(200); assert.equal(ui.win.document.querySelectorAll('#say img').length, 0); assert.deepEqual(ui.errors, []);
    const c = await page(html); const b = await c.connect(client); await b.sendToolCancelled({ reason: 'x' }); await wait(40); assert.match(c.text(), /Called off/); console.log('ok   hostile names, broken drawings, a cancelled call'); })(),
]);
process.exit(0);
