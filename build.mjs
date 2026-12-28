import { createHash } from 'node:crypto';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { zipSync } from 'fflate';
import { readdir, mkdir, writeFile, copyFile, rename, rm, readFile } from 'node:fs/promises';
import { execFileSync, execSync } from 'node:child_process';
import { inlineView, bundleServer, licences } from './kit/bundle.mjs';

const font = (family, weight, pkg) => ({ family, weight, file: `node_modules/@fontsource/${pkg}/files/${pkg}-latin-${weight}-normal.woff2` });
const VIEWS = { goodbye: { fonts: [font('Almendra', 400, 'almendra'), font('Almendra', 700, 'almendra')] } };

const { name, version, description, license, repository, engines } = JSON.parse(await readFile('package.json', 'utf8')), manifest = JSON.parse(await readFile('manifest.json', 'utf8')), views = {};
await rm('dist', { recursive: true, force: true }); await mkdir('dist/bundle', { recursive: true });
for (const [name, o] of Object.entries(VIEWS)) {
  views[name] = await inlineView({ html: `apps/${name}/view/index.html`, entry: `apps/${name}/view/main.js`, ...o });
  console.log(`${name} view: ${(views[name].length / 1024).toFixed(0)} KB`);
}
await bundleServer({ entry: 'src/local.js', outfile: 'dist/bundle/server.js', views });
await bundleServer({ entry: 'src/hosted.js', outfile: 'dist/hosted/worker.js', views, platform: 'neutral' });
await writeFile('dist/goodbye-preview.html', await inlineView({ html: 'apps/goodbye/view/preview.html', entry: 'apps/goodbye/view/preview.js', ...VIEWS.goodbye }));
await writeFile('dist/bundle/package.json', JSON.stringify({ name, version, description, type: 'module', license, repository, engines, bin: { [name]: 'server.js' } }, null, 2)); // bin makes it a command once it is installed
await writeFile('dist/bundle/manifest.json', JSON.stringify({ ...manifest, version }, null, 2));
await copyFile('icon.png', 'dist/bundle/icon.png'); await copyFile('LICENSE', 'dist/bundle/LICENSE');
await writeFile('dist/bundle/THIRD-PARTY-LICENSES', await licences());
await copyFile('node_modules/@fontsource/almendra/LICENSE', 'dist/bundle/FONT-LICENSE');
if (process.argv.includes('--pack')) { // the same files twice: for a double-click in Claude Desktop, and for npm install in every other app
  // Official schema from @anthropic-ai/mcpb 2.1.2, see kit/MCPB-LICENSE.
  const schema = JSON.parse(await readFile('kit/mcpb-manifest-v0.3.schema.json', 'utf8'));
  const validator = addFormats(new Ajv());
  if (!validator.validate(schema, { ...manifest, version })) throw Error(validator.errorsText());
  const files = {};
  for (const file of await readdir('dist/bundle')) files[file] = await readFile('dist/bundle/' + file);
  await writeFile('dist/' + name + '.mcpb', zipSync(files));
  execSync('npm pack ./dist/bundle --pack-destination dist --silent'); await rename(`dist/${name}-${version}.tgz`, `dist/${name}.tgz`);
  const sums = [];
  for (const file of [name + '.mcpb', name + '.tgz']) {
    const digest = createHash('sha256').update(await readFile('dist/' + file)).digest('hex');
    sums.push(digest + '  ' + file);
  }
  // Source archives may have no Git metadata. Never claim a clean build in that case.
  let source = null;
  try {
    const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    if (!git('rev-parse', '--show-prefix')) {
      source = { revision: git('rev-parse', 'HEAD'), modified: Boolean(git('status', '--porcelain')) };
    }
  } catch { /* no checkout */ }
  const lockSHA256 = createHash('sha256').update(await readFile('package-lock.json')).digest('hex');
  const provenance = { name, version, repository, source, node: process.version, lockSHA256, sums };
  await writeFile('dist/provenance.json', JSON.stringify(provenance, null, 2) + '\n');
  await writeFile('dist/SHA256SUMS', sums.join('\n') + '\n');
}
