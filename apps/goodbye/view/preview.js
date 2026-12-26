// The same scene without a chat around it, playing made-up samples. For looking at, on any phone.
import { start } from './scene.js';
import { RUNNERS, REPO, MEETING, CEMETERY } from '../samples.js';
const SAMPLES = [['Old shoes', RUNNERS], ['Dead repo', REPO], ['A meeting', MEETING], ['Junk drawer', CEMETERY]];
const host = {}, scene = start(host), row = document.getElementById('row');
const base = document.createElement('p'); base.id = 'note'; base.textContent = 'Made-up samples. In a chat, your agent writes and draws each one for you.';
document.getElementById('app').append(base);
const show = i => { [...row.children].forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); }); const v = SAMPLES[i][1]; v.graves ? scene.cemetery(v) : scene.funeral(v); };
SAMPLES.forEach(([n], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = () => show(i); row.append(b); });
show(0);
self.claude?.use?.('downloads').then(d => { if (d) host.savePicture = async (png, name) => { await d.save({ filename: `${name.replace(/[^\w]+/g, '-').toLowerCase()}.png`, data: png }); return true; }; }).catch(() => {});
