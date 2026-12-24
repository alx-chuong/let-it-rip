// Reusable build steps: a view becomes one self-contained HTML file, a server becomes one JS file.
import { build } from 'esbuild';
import { readFile, readdir } from 'node:fs/promises';

const packages = new Set();
const note = r => { for (const f of Object.keys(r.metafile.inputs)) { const m = f.match(/^.*node_modules\/(?:@[^/]+\/)?[^/]+(?=\/)/); if (m) packages.add(m[0]); } return r; };
/** The licence of every package bundled so far. Stops the build if one has none, rather than leaving it out. */
export const licences = async () => (await Promise.all([...packages].sort().map(async dir => {
  const { name, version } = JSON.parse(await readFile(`${dir}/package.json`, 'utf8')), file = (await readdir(dir)).find(f => /^licen[cs]e/i.test(f));
  if (!file) throw Error(`${name} has no licence file`);
  return `${name} ${version}\n\n${(await readFile(`${dir}/${file}`, 'utf8')).trim()}\n`;
}))).join(`\n${'-'.repeat(70)}\n\n`);

export async function inlineView({ html, entry, fonts = [], minify = true }) {
  const js = note(await build({ metafile: true, entryPoints: [entry], bundle: true, minify, format: 'iife', target: 'es2022', write: false, legalComments: 'none' }));
  const faces = await Promise.all(fonts.map(async f => `@font-face{font-family:"${f.family}";font-weight:${f.weight};font-display:swap;src:url(data:font/woff2;base64,${(await readFile(f.file)).toString('base64')}) format("woff2")}`));
  // function replacements, because "$&" in minified code would otherwise be read as a pattern
  return (await readFile(html, 'utf8'))
    .replace('/*FONTS*/', () => faces.join('\n'))
    .replace('<!--SCRIPT-->', () => `<script>${js.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')}</script>`);
}

export const bundleServer = async ({ entry, outfile, views, platform = 'node' }) =>
  note(await build({ metafile: true, entryPoints: [entry], outfile, bundle: true, format: 'esm', platform, target: platform === 'node' ? 'node20' : 'es2022', define: { VIEWS: JSON.stringify(views) }, legalComments: 'eof',
    conditions: platform === 'node' ? undefined : ['workerd', 'worker', 'browser'],
    banner: platform === 'node' ? { js: "import{createRequire as __cr}from'node:module';const require=__cr(import.meta.url);" } : undefined }));
