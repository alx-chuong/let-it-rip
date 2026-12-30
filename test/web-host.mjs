// Serves a folder the way geckoroad.com does: under a subfolder, with the headers of its netlify.toml (read 2026-12-30).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

export const HEADERS = {
  'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
  'Content-Security-Policy': "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; img-src 'self' data:; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; connect-src 'self'; form-action 'self'",
};
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8' };
/** `folders` maps a path that ends in a slash to a folder. Without its last slash the path gives the same page, so that this can be tested too. */
export async function serve(folders) {
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://x').pathname, at = Object.keys(folders).find(p => path.startsWith(p) || path + '/' === p), name = at && (path.slice(at.length) || 'index.html');
    try { if (!at || !/^[\w.-]+$/.test(name)) throw 0; const body = await readFile(`${folders[at]}/${name}`); res.writeHead(200, { ...HEADERS, 'Content-Type': TYPES[extname(name)] }).end(body); } catch { res.writeHead(404, HEADERS).end(); }
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  return { origin: `http://localhost:${server.address().port}`, close: () => { server.closeAllConnections(); server.close(); } };
}
