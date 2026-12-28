// The same scene without a chat around it, playing made-up samples. For looking at, on any phone.
import { start } from './scene.js';
import { CANCELLED, SNOOZE, NEW_YEAR, LAUNCH, RUNNERS, REPO, MEETING, CEMETERY } from '../samples.js';
const SAMPLES = [['Weekly meeting', CANCELLED], ['Snooze', SNOOZE], ['New Year', NEW_YEAR], ['Beta', LAUNCH], ['Old shoes', RUNNERS], ['Dead repo', REPO], ['A meeting', MEETING], ['Junk drawer', CEMETERY]];
const host = { chat: !!self.claude }, scene = start(host), row = document.getElementById('row');
const base = document.createElement('p'); base.id = 'note'; base.textContent = 'Sample send-offs. In chat, ask for The Last Hurrah or a funeral for anything that’s finished.';
document.getElementById('app').append(base);
const show = i => { [...row.querySelectorAll('button')].forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); }); const v = SAMPLES[i][1]; v.toasts ? scene.party(v) : v.graves ? scene.cemetery(v) : scene.funeral(v); };
SAMPLES.forEach(([n], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = () => show(i); row.querySelector(SAMPLES[i][1].toasts ? '#parties' : '#funerals').append(b); });
// A stand-alone preview can offer the same user-initiated PNG download.
if (!self.claude && self === top && location.protocol === 'file:') {
  host.savePicture = async (png, name) => {
    const link = document.createElement('a');
    link.download = (name.replace(/[^a-z0-9]+/gi, '-') || 'goodbye') + '.png';
    link.href = URL.createObjectURL(png);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    return true;
  };
}
show(0);
self.claude?.use?.('downloads').then(d => { if (d) host.savePicture = async (png, name) => { await d.save({ filename: `${name.replace(/[^\w]+/g, '-').toLowerCase()}.png`, data: png }); return true; }; }).catch(() => {});
