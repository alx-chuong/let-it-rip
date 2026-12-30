// The website edition, a folder of static files: node web.mjs [--site https://host/path/] [--home /about/]. See docs/web-edition.md.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { bundleSite, licences } from './kit/bundle.mjs';

const { values: { site, home, out } } = parseArgs({ options: { site: { type: 'string' }, home: { type: 'string' }, out: { type: 'string', default: 'dist/web' } } });
const stop = text => { console.error(text); process.exit(1); };
if (!/^dist\/[\w-]+$/.test(out) || ['dist/bundle', 'dist/hosted'].includes(out)) stop('--out must be a folder of its own directly in dist, such as dist/web');
let url = null;
if (site !== undefined) {
  url = URL.canParse(site) ? new URL(site) : stop('--site must be a full address, such as https://example.com/play/');
  if (!/^https?:$/.test(url.protocol) || url.search || url.hash || url.username || url.password) stop('--site must be a plain http or https address');
  if (!url.pathname.endsWith('/')) url.pathname += '/';
}
if (home !== undefined && !/^(https?:\/\/[^/]|\/(?!\/))/.test(home)) stop('--home must start with / or https://');

const lf = s => s.replaceAll('\r\n', '\n'); // the same files from a Windows checkout as from any other
const text = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`), hash = b => createHash('sha256').update(b).digest('hex');
await rm(out, { recursive: true, force: true }); await mkdir(out, { recursive: true });
const entries = ['apps/goodbye/web/web.js', 'apps/goodbye/web/web.css'], names = await bundleSite({ entries, outdir: out });
const copy = async (from, name) => { const to = `${name}-${hash(await readFile(from)).slice(0, 8).toUpperCase()}.png`; await copyFile(from, `${out}/${to}`); return to; };
const icon = await copy('icon.png', 'icon'), base = url?.pathname ?? './', html = await readFile('apps/goodbye/web/index.html', 'utf8'), about = html.match(/<meta name="description" content="([^"]+)"/)[1];
const head = [`<link rel="icon" type="image/png" href="${text(base + icon)}">`, `<link rel="apple-touch-icon" href="${text(base + icon)}">`, `<link rel="stylesheet" href="${text(base + names[entries[1]])}">`];
if (url) { // a shared link needs full addresses
  const image = await copy('docs/images/hurrah-finale.png', 'share');
  head.push(`<link rel="canonical" href="${text(url.href)}">`, ...Object.entries({ type: 'website', title: 'Let It RIP', description: about, url: url.href, image: url.href + image, 'image:alt': 'Party guests dance under fireworks on a rooftop.' }).map(([k, v]) => `<meta property="og:${k}" content="${text(v)}">`), '<meta name="twitter:card" content="summary_large_image">');
}
const parts = { HEAD: head.join('\n'), HOME: home === undefined ? '' : `<a href="${text(home)}">About the project</a>`, SCRIPT: `<script src="${text(base + names[entries[0]])}" defer></script>` };
await writeFile(`${out}/index.html`, lf(html).replace(/<!--(HEAD|HOME|SCRIPT)-->/g, (_, k) => parts[k]));
await writeFile(`${out}/LICENSE.txt`, lf(await readFile('LICENSE', 'utf8'))); await writeFile(`${out}/THIRD-PARTY-LICENSES.txt`, lf(await licences()));

// No clock in here, so the same source always gives the same files.
let source = null; try { const git = (...a) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); if (!git('rev-parse', '--show-prefix')) source = { revision: git('rev-parse', 'HEAD'), modified: !!git('status', '--porcelain') }; } catch { /* no checkout */ }
const files = {}; for (const f of (await readdir(out)).sort()) files[f] = hash(await readFile(`${out}/${f}`));
const { name, version } = JSON.parse(await readFile('package.json', 'utf8'));
await writeFile(`${out}/build.json`, JSON.stringify({ name, version, source, base, files }, null, 2) + '\n');
let size = 0; for (const f of Object.keys(files)) size += (await readFile(`${out}/${f}`)).length;
console.log(`${out}: ${Object.keys(files).length + 1} files, ${(size / 1024).toFixed(0)} KB, for ${url?.href ?? 'any folder'}`);
