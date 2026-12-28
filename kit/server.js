// Turns a list of toys into one MCP server. The same factory backs the local (stdio) and hosted (fetch) entries.
import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/server';
import { getUiCapability, registerAppResource, registerAppTool, RESOURCE_MIME_TYPE } from '@modelcontextprotocol/ext-apps/server';

/**
 * A toy is { name, title, html, instructions, ui?, tools }.
 *   html   its whole view as one HTML document
 *   ui     resource metadata: csp, prefersBorder, availableDisplayModes...
 *   tools  [{ name, config, run(input, { scene, compact }), visibility? }]; visibility ['app'] hides a tool from the AI and leaves it to the view
 *          scene is false when the app said what it can do and left out showing views
 */
export function toyServer({ name, title, version, apps }) {
  const seen = new Set(), claim = n => { if (seen.has(n)) throw Error(`"${n}" is used twice`); seen.add(n); };
  for (const a of apps) { claim(a.name); a.tools.forEach(t => claim(t.name)); }
  // Build the alternate discovery records once, even for stateless HTTP.
  const words = new Map();
  for (const a of apps) for (const t of a.tools) {
    const schema = a.wordsOnly?.[t.name];
    if (schema) words.set(t.name, {
      description: t.config.describe(false), inputSchema: z.toJSONSchema(schema, { io: 'input' }),
    });
  }
  return () => {
    const server = new McpServer({ name, title, version }, { instructions: apps.map(a => a.instructions).join('\n\n') });
    // Stateless legacy HTTP loses the handshake. Keep the view data in that case,
    // but only tell the model a scene is visible when the client advertised it.
    const capabilities = ctx => ctx.mcpReq?.envelope?.['io.modelcontextprotocol/clientCapabilities'] ?? server.server.getClientCapabilities();
    const scene = ctx => {
      const can = capabilities(ctx);
      return can == null ? undefined : !!getUiCapability(can)?.mimeTypes?.includes(RESOURCE_MIME_TYPE);
    };
    server.server.use('tools/list', async (request, ctx, next) => {
      const result = await next(request, ctx);
      if (scene(ctx) !== false) return result;
      return { ...result, tools: result.tools.map(tool => {
        const profile = words.get(tool.name);
        return profile ? { ...tool, ...profile } : tool;
      }) };
    });
    for (const a of apps) {
      // the version is part of the address, so a chat app never shows an old copy of the view
      const uri = `ui://${name}/${a.name}-${version}.html`, _meta = { ui: a.ui ?? {} };
      for (const t of a.tools) {
        const { describe, ...config } = t.config;
        if (describe) config.description = describe(true);
        registerAppTool(server, t.name, { ...config, _meta: { ui: { resourceUri: uri, ...(t.visibility && { visibility: t.visibility }) } } }, async (input, ctx) => {
          const seen = scene(ctx);
          const compact = seen === true && !!capabilities(ctx).experimental?.['let-it-rip/compact-results'];
          const { structuredContent, ...rest } = await t.run(input, { scene: seen, compact });
          return seen !== false && structuredContent ? { ...rest, structuredContent } : rest; // some text-only apps hand the scene to the AI in place of the text
        });
      }
      registerAppResource(server, a.title, uri, { mimeType: RESOURCE_MIME_TYPE, _meta }, async () => ({ contents: [{ uri, mimeType: RESOURCE_MIME_TYPE, text: a.html, _meta }] }));
    }
    return server;
  };
}
