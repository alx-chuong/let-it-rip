// Runs on the person's own computer, started by their AI app.
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { createServer } from './toys.js';
serveStdio(createServer);
