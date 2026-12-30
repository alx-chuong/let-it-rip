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
  // added from bytes and not with @font-face, because the content policy in the MCP Apps spec blocks fonts from data: addresses
  const faces = JSON.stringify(await Promise.all(fonts.map(async f => [f.family, { weight: String(f.weight) }, (await readFile(f.file)).toString('base64')])));
  const load = `<script>if(self.FontFace)for(const[n,o,d]of ${faces})document.fonts.add(new FontFace(n,Uint8Array.from(atob(d),c=>c.charCodeAt(0)),o))</script>`;
  // function replacements, because "$&" in minified code would otherwise be read as a pattern
  return (await readFile(html, 'utf8'))
    .replace('<!--SCRIPT-->', () => `${load}<script>${js.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')}</script>`);
}

export const bundleServer = async ({ entry, outfile, views, platform = 'node' }) =>
  note(await build({ metafile: true, entryPoints: [entry], outfile, bundle: true, format: 'esm', platform, target: platform === 'node' ? 'node24' : 'es2022', define: { VIEWS: JSON.stringify(views) }, legalComments: 'eof',
    conditions: platform === 'node' ? undefined : ['workerd', 'worker', 'browser'],
    banner: platform === 'node' ? { js: "#!/usr/bin/env node\nimport{createRequire as __cr}from'node:module';const require=__cr(import.meta.url);" } : undefined }));

/** Bundles files for a static site into `outdir` under names that change with their contents, and says which name each entry got. */
export async function bundleSite({ entries, outdir }) {
  const { metafile } = note(await build({ metafile: true, entryPoints: entries, outdir, bundle: true, minify: true, format: 'iife', target: ['es2022', 'safari16'], legalComments: 'none', entryNames: '[name]-[hash]', assetNames: '[name]-[hash]', loader: { '.woff2': 'file' } }));
  return Object.fromEntries(Object.entries(metafile.outputs).filter(([, o]) => o.entryPoint).map(([file, o]) => [o.entryPoint, file.slice(outdir.length + 1)]));
}
