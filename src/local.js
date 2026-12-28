// Runs on the person's own computer, started by their AI app.
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { createServer } from './toys.js';
if (![24, 26].includes(Number(process.versions.node.split('.')[0]))) {
  console.error('Let It RIP requires Node.js 24 or 26 LTS.');
  process.exit(1);
}
serveStdio(createServer);
