// Reusable build steps: a view becomes one self-contained HTML file, a server becomes one JS file.
import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';

export async function inlineView({ html, entry, fonts = [], minify = true }) {
  const js = await build({ entryPoints: [entry], bundle: true, minify, format: 'iife', target: 'es2022', write: false, legalComments: 'none' });
  const faces = await Promise.all(fonts.map(async f => `@font-face{font-family:"${f.family}";font-weight:${f.weight};font-display:swap;src:url(data:font/woff2;base64,${(await readFile(f.file)).toString('base64')}) format("woff2")}`));
  // function replacements, because "$&" in minified code would otherwise be read as a pattern
  return (await readFile(html, 'utf8'))
    .replace('/*FONTS*/', () => faces.join('\n'))
    .replace('<!--SCRIPT-->', () => `<script>${js.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')}</script>`);
}

export const bundleServer = ({ entry, outfile, views, platform = 'node' }) =>
  build({ entryPoints: [entry], outfile, bundle: true, format: 'esm', platform, target: platform === 'node' ? 'node20' : 'es2022', define: { VIEWS: JSON.stringify(views) }, legalComments: 'eof',
    conditions: platform === 'node' ? undefined : ['workerd', 'worker', 'browser'],
    banner: platform === 'node' ? { js: "import{createRequire as __cr}from'node:module';const require=__cr(import.meta.url);" } : undefined });
