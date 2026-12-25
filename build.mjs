import { mkdir, writeFile, copyFile, rm, readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { inlineView, bundleServer, licences } from './kit/bundle.mjs';

const font = (family, weight, pkg) => ({ family, weight, file: `node_modules/@fontsource/${pkg}/files/${pkg}-latin-${weight}-normal.woff2` });
const VIEWS = { goodbye: { fonts: [font('Grenze', 400, 'grenze'), font('Grenze', 600, 'grenze'), font('Grenze Gotisch', 600, 'grenze-gotisch')] } };

const { version } = JSON.parse(await readFile('package.json', 'utf8')), manifest = JSON.parse(await readFile('manifest.json', 'utf8')), views = {};
await rm('dist', { recursive: true, force: true }); await mkdir('dist/bundle', { recursive: true });
for (const [name, o] of Object.entries(VIEWS)) {
  views[name] = await inlineView({ html: `apps/${name}/view/index.html`, entry: `apps/${name}/view/main.js`, ...o });
  console.log(`${name} view: ${(views[name].length / 1024).toFixed(0)} KB`);
}
await bundleServer({ entry: 'src/local.js', outfile: 'dist/bundle/server.js', views });
await bundleServer({ entry: 'src/hosted.js', outfile: 'dist/hosted/worker.js', views, platform: 'neutral' });
await writeFile('dist/goodbye-preview.html', await inlineView({ html: 'apps/goodbye/view/preview.html', entry: 'apps/goodbye/view/preview.js', ...VIEWS.goodbye }));
await writeFile('dist/bundle/package.json', '{"type":"module"}\n');
await writeFile('dist/bundle/manifest.json', JSON.stringify({ ...manifest, version }, null, 2));
await copyFile('icon.png', 'dist/bundle/icon.png'); await copyFile('LICENSE', 'dist/bundle/LICENSE');
await writeFile('dist/bundle/THIRD-PARTY-LICENSES', await licences());
await writeFile('dist/bundle/FONT-LICENSE', (await Promise.all(['grenze', 'grenze-gotisch'].map(p => readFile(`node_modules/@fontsource/${p}/LICENSE`, 'utf8')))).join('\n\n'));
if (process.argv.includes('--pack')) execFileSync('node', ['node_modules/@anthropic-ai/mcpb/dist/cli/cli.js', 'pack', 'dist/bundle', 'dist/let-it-rip.mcpb'], { stdio: 'inherit' });
