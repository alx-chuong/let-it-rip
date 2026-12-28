import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { legacy, postLegacy } from './legacy.mjs';
import { authorized } from './hosted.mjs';
import { CANCELLED, SNOOZE, NEW_YEAR, LAUNCH, RUNNERS, CEMETERY } from '../apps/goodbye/samples.js';

const { tools } = await legacy('tools/list');
const { contents } = await legacy('resources/read', { uri: tools[0]._meta.ui.resourceUri });
const browser = await chromium.launch();
console.log('Chromium', browser.version());
const errors = [];
try {
  const page = await browser.newPage({ reducedMotion: 'reduce', hasTouch: true });
  page.setDefaultTimeout(5000);
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const unexpected = route => { errors.push('Unexpected network request'); return route.abort(); };
  await page.context().route('**/*', unexpected);
  await page.context().routeWebSocket('**/*', socket => { errors.push('Unexpected WebSocket'); return socket.close(); });
  await page.route('https://goodbye.example/', route => route.request().isNavigationRequest() && route.request().frame() === page.mainFrame() ? route.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' }) : unexpected(route));
  await page.route('https://goodbye.example/mcp', async route => {
    const req = route.request();
    if (req.frame() !== page.mainFrame() || req.method() !== 'POST') return unexpected(route);
    const response = await authorized(new Request(req.url(), { method: req.method(), headers: req.headers(), body: req.postData() }));
    await route.fulfill({ status: response.status, contentType: response.headers.get('content-type'), body: await response.text() });
  });

  // Real bundled view in a fixed iframe. Only the host handshake and save dialog are simulated.
  async function open(input, width, height, full = false) {
    const name = input.toasts ? 'last_hurrah' : input.graves ? 'open_cemetery' : 'hold_funeral';
    await page.goto('https://goodbye.example/');
    const result = await page.evaluate(postLegacy, { method: 'tools/call', params: { name, arguments: input } });
    assert.match(result.content[0].text, /in your reply instead/);
    for (const line of input.eulogy ?? (input.toasts && [...input.toasts, input.finale]) ?? input.graves.map(g => g.epitaph)) assert.ok(result.content[0].text.includes(line));
    console.log('ok   legacy HTTP text and view data for', name);
    await page.setViewportSize({ width, height });
    await page.evaluate(({ html, result, full, width, height }) => {
      document.body.style.margin = '0';
      const frame = document.createElement('iframe');
      frame.style.cssText = 'border:0; display:block; width:100vw; height:100vh';
      const send = msg => frame.contentWindow.postMessage({ jsonrpc: '2.0', ...msg }, '*');
      window.onmessage = ({ data: m }) => {
        if (m.method === 'ui/initialize') send({ id: m.id, result: {
          protocolVersion: m.params.protocolVersion, hostInfo: { name: 'test', version: '1' },
          hostCapabilities: { downloadFile: {} },
          hostContext: { displayMode: full ? 'fullscreen' : 'inline', availableDisplayModes: ['inline', 'fullscreen'],
            containerDimensions: { width, height }, safeAreaInsets: { top: full ? 0 : 8, bottom: full ? 0 : 12, left: 0, right: 0 } },
        } });
        if (m.method === 'ui/notifications/initialized') send({ method: 'ui/notifications/tool-result', params: result });
        if (m.method === 'ui/download-file') {
          window.png = m.params.contents[0].resource.blob;
          send({ id: m.id, result: {} });
        }
      };
      frame.srcdoc = html;
      document.body.append(frame);
    }, { html: contents[0].text, result, full, width, height });
    const ui = page.frameLocator('iframe');
    await ui.locator('#acts button').first().waitFor();
    await ui.locator('#c').evaluate(async () => { await document.fonts.ready; });
    return ui;
  }

  const ui = await open(RUNNERS, 320, 300);
  const button = label => ui.getByRole('button', { name: label, exact: true });
  // Scroll by touch/wheel before clicking. Playwright auto-scroll alone can reveal overflow:hidden controls.
  await page.mouse.move(155, 220);
  await page.mouse.wheel(0, 500);
  await page.waitForFunction(() => document.querySelector('iframe').contentDocument.querySelector('#acts').getBoundingClientRect().bottom <= 300);
  assert.ok((await button('Begin').boundingBox()).y > 0);
  console.log('ok   320x300 inline actions reachable with safe-area insets');

  // Hold the first decoded image until the second one is visible.
  const file = ui.locator('#file');
  const holdPhoto = () => file.evaluate(() => {
    const Original = window.Image;
    window.Image = function () {
      window.Image = Original;
      const image = new Original();
      image.addEventListener('load', e => {
        e.stopImmediatePropagation();
        window.releasePhoto = () => image.onload();
      }, { once: true });
      return image;
    };
  });
  async function photo(color) {
    const base64 = await page.evaluate(color => {
      const c = document.createElement('canvas'), ctx = c.getContext('2d');
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, c.width, c.height);
      return c.toDataURL().split(',')[1];
    }, color);
    await file.setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: Buffer.from(base64, 'base64') });
  }
  const jpg = await page.evaluate(() => document.createElement('canvas').toDataURL('image/jpeg').split(',')[1]);
  const buffer = Buffer.alloc(10_000_001);
  Buffer.from(jpg, 'base64').copy(buffer);
  const jpeg = { name: 'photo.jpg', mimeType: 'image/jpeg' };
  await file.setInputFiles({ ...jpeg, buffer });
  await ui.getByText(/10 MB/).waitFor();
  await file.setInputFiles({ ...jpeg, buffer: buffer.subarray(0, 10_000_000) });
  await ui.getByText(/Saving sends/).waitFor();
  await file.setInputFiles({ ...jpeg, buffer: Buffer.alloc(1) });
  await ui.getByText(/wouldn’t open/).waitFor();
  await holdPhoto();
  await photo('#ff00ff');
  await page.waitForFunction(() => !!document.querySelector('iframe').contentWindow.releasePhoto);
  await photo('#00ff00');
  await ui.getByText('The photo stays here. Saving sends the picture to your chat app.').waitFor();
  await file.evaluate(() => window.releasePhoto());
  const oversized = Buffer.alloc(24);
  Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex').copy(oversized);
  oversized.writeUInt32BE(6001, 16);
  oversized.writeUInt32BE(4000, 20);
  await file.setInputFiles({ name: 'large.png', mimeType: 'image/png', buffer: oversized });
  await ui.getByText(/24 megapixels/).waitFor();
  for (const label of ['Begin', 'Go on', 'Go on', 'Go on', 'Close the lid', 'Lower the box', 'Fill it in', 'Raise the stone', 'Save the picture']) await button(label).tap();
  await button('Saved').waitFor();
  const countColors = () => page.evaluate(async () => {
    const image = new Image();
    image.src = 'data:image/png;base64,' + window.png;
    await image.decode();
    const c = document.createElement('canvas');
    c.width = image.width; c.height = image.height;
    const ctx = c.getContext('2d');
    ctx.drawImage(image, 0, 0);
    const data = ctx.getImageData(0, 0, c.width, c.height).data;
    let green = 0, pink = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (!data[i] && data[i + 1] === 255 && !data[i + 2]) green++;
      if (data[i] === 255 && !data[i + 1] && data[i + 2] === 255) pink++;
    }
    return { green, pink };
  });
  const counts = await countColors();
  assert.ok(counts.green > 1000 && counts.pink === 0, JSON.stringify(counts));
  console.log('ok   latest photo in exported PNG', counts);

  const graves = Array.from({ length: 24 }, (_, i) => ({ name: 'Stone ' + i, epitaph: 'Here lies ' + i, look: 'sock' }));
  const yard = await open({ ...CEMETERY, graves }, 500, 300, true);
  const selected = async i => assert.equal(await yard.locator('#say small').textContent(), graves[i].name);
  // Locate the actual stone faces in this one-row viewport, then tap every one.
  for (let i = 0; i < graves.length;) {
    await selected(i);
    const centers = await yard.locator('#c').evaluate(async canvas => {
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const { width } = canvas;
      const data = canvas.getContext('2d').getImageData(0, 55, width, 95).data;
      const xs = [];
      for (let j = 0; j < data.length; j += 4) {
        // The vignette darkens the two outer stones.
        if (data[j] >= 175 && data[j] <= 207 && Math.abs(data[j] - data[j + 1] - 12) < 4 &&
            Math.abs(data[j] - data[j + 2] - 2) < 5) xs[j / 4 % width] = true;
      }
      const centers = [];
      for (let x = 0; x < width; x++) {
        if (!xs[x]) continue;
        const start = x;
        while (xs[x]) x++;
        if (x - start >= 20) centers.push((start + x) / 2);
      }
      return centers;
    });
    assert.ok(centers.length > 0 && centers.length <= graves.length - i, JSON.stringify(centers));
    for (let k = centers.length - 1; k >= 0; k--) {
      await page.touchscreen.tap(centers[k], 95);
      await selected(i + k);
    }
    await page.touchscreen.tap(centers.at(-1), 95);
    await yard.getByRole('button', { name: 'Next' }).tap();
    i += centers.length;
  }
  await selected(0);
  await yard.getByRole('button', { name: 'Previous' }).tap();
  await selected(23);
  console.log('ok   24 visible, tappable graves in 500x300 fullscreen, with wraparound');
  for (const sample of [CANCELLED, NEW_YEAR, SNOOZE, LAUNCH, { name: 'Old tabs', toasts: ['So many.', 'So little RAM.'], finale: 'Memory unlocked!' }]) {
    const animated = sample === CANCELLED;
    await page.emulateMedia({ reducedMotion: animated ? 'no-preference' : 'reduce' });
    const party = await open(sample, animated ? 420 : 320, 600);
    const press = async name => party.getByRole('button', { name, exact: true }).tap();
    const caption = async text => assert.ok((await party.locator('#say').innerText()).includes(text));
    await caption('The Last Hurrah');
    assert.ok((await party.locator('#c').getAttribute('aria-label')).includes(sample.name));
    const canvas = party.locator('#c');
    // Observe the actual synth scheduling, including resumed playback within one cue.
    if (animated) await canvas.evaluate(() => {
      window.pitches = [];
      const start = OscillatorNode.prototype.start;
      OscillatorNode.prototype.start = function(...args) {
        window.pitches.push(this.frequency.value);
        return start.apply(this, args);
      };
    });
    const shot = async (name, ms) => {
      if (!animated) return;
      await page.waitForTimeout(ms);
      await page.screenshot({ path: 'dist/' + name + '.png' });
    };
    if (!animated) await press('Turn sound off');
    if (sample === SNOOZE) {
      await holdPhoto();
      await photo('#00ff00');
      await page.waitForFunction(() => !!document.querySelector('iframe').contentWindow.releasePhoto);
      assert.equal(await party.getByRole('button', {name:'Open curtains'}).getAttribute('aria-disabled'), 'true');
      await file.evaluate(() => window.releasePhoto());
      await caption('Photo ready');
    }
    await shot('welcome', 100);
    await press('Open curtains');
    await shot('entrance', 3050);
    for (const [i, text] of sample.toasts.entries()) {
      if (animated && i===0) {
        await page.mouse.move(130,250);
        await page.mouse.down();
        await page.mouse.move(286,239,{steps:10});
        await page.mouse.up();
      } else if (i===1 && !animated) await page.keyboard.press('Enter');
      else await press('Pass the mic');
      await caption(text);
      if (sample.guests) await caption(sample.guests[i%sample.guests.length].label);
      if (i === 0) await shot('mic', 600);
    }
    await press('Raise a glass');
    await shot('glass', 1450);
    if (animated) await page.touchscreen.tap(140, 154);
    else await press('Clink!');
    await press('Bring out the rocket');
    await shot('board', 2100);
    if (animated) {
      await page.touchscreen.tap(210,113);
      await caption('Stickers on board · 1');
    }
    await press('Add sticker');
    await caption('Stickers on board');
    await press('Pack cargo');
    await press('Change bag');
    await caption('Emergency cake');
    await press('Boarding');
    if (animated) {
      await page.mouse.move(210, 290); await page.mouse.down();
      await page.mouse.move(210, 145, { steps: 8 }); await page.mouse.up();
    } else await press('All aboard');
    if (animated) {
      // Some touch devices cancel capture after the hatch has accepted the passenger.
      await canvas.dispatchEvent('pointercancel');
      // The calendar's light face must already be inside the hatch after dragging.
      await page.waitForTimeout(100);
      assert.ok(await canvas.evaluate(c => {
        const scale = c.width / 420;
        const pixels = c.getContext('2d').getImageData(188*scale,156*scale,44*scale,38*scale).data;
        return pixels.some((r, i) => i % 4 === 0 && r > 140 && pixels[i+1] > 130 && pixels[i+2] > 160);
      }), 'dragged passenger fell back to the carpet');
    }
    await shot('loaded', 1750);
    for (const n of [3, 2, 1]) { await press(n === 3 ? 'Count down' : 'Keep counting'); await caption(String(n)); }
    await shot('fuse', 300);
    if (animated) await page.touchscreen.tap(288, 286);
    else await press('Light the fuse');
    await caption('Stand back');
    if (animated) {
      await press('Turn sound off');
      await page.waitForTimeout(420);
      const muted = await canvas.evaluate(() => pitches.length);
      await page.waitForTimeout(350);
      assert.equal(await canvas.evaluate(() => pitches.length), muted);
      await press('Turn sound on');
      await shot('stall', 1820);
      await caption(sample.delay);
      await shot('flight', 2550);
      const played = await canvas.evaluate(() => pitches);
      assert.ok(played.length > muted && new Set(played).size > 15, 'score did not resume');
      await shot('burst', 2650);
      await press('Firework');
      await party.getByText(sample.finale, { exact: true }).waitFor({ timeout: 12000 });
    } else {
      await press('Skip launch');
      await press('See finale');
    }
    await caption(sample.finale);
    await shot('cheer', 2400);
    await press('Firework');
    if (animated) await page.touchscreen.tap(270,81);
    await press('Make poster');
    await caption(sample.stamp || 'One way');
    await press('Save the picture');
    await page.waitForFunction(() => window.png);
    const picture = Buffer.from(await page.evaluate(() => window.png), 'base64');
    assert.equal(picture.readUInt32BE(16), 1080);
    assert.equal(picture.readUInt32BE(20), 1350);
    if (animated) {
      const { writeFileSync } = await import('node:fs');
      writeFileSync('dist/meeting-poster.png',picture);
    }
    if (sample === SNOOZE) assert.ok((await countColors()).green > 50, 'missing passenger photo');
    await shot('souvenir', 100);
    if (sample === NEW_YEAR || sample === LAUNCH) await page.screenshot({ path: 'dist/' + (sample === NEW_YEAR ? 'year' : 'launch') + '.png' });
    await press('Replay');
    await caption('The Last Hurrah');
    assert.ok((await party.locator('#c').getAttribute('aria-label')).includes(sample.name));
    console.log('ok   party', sample.name);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
