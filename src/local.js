// Runs on the person's own computer, started by Claude Desktop.
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { createServer } from './toys.js';
serveStdio(createServer);
