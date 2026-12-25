// Same server over HTTP for any fetch-style host, such as Cloudflare Workers. Keeps nothing between requests.
import { createMcpHandler } from '@modelcontextprotocol/server';
import { createServer } from './toys.js';
const mcp = createMcpHandler(createServer);
export default {
  async fetch(request) {
    const { pathname } = new URL(request.url);
    if (pathname === '/mcp') return mcp.fetch(request);
    return new Response(pathname === '/' ? 'Let it RIP. Add this address with /mcp on the end to your AI app as a custom connector.' : 'Not found', { status: pathname === '/' ? 200 : 404 });
  },
};
