// Turns a list of toys into one MCP server. The same factory backs the local (stdio) and hosted (fetch) entries.
import { McpServer } from '@modelcontextprotocol/server';
import { getUiCapability, registerAppResource, registerAppTool, RESOURCE_MIME_TYPE } from '@modelcontextprotocol/ext-apps/server';

/**
 * A toy is { name, title, html, instructions, ui?, tools }.
 *   html   its whole view as one HTML document
 *   ui     resource metadata: csp, prefersBorder, availableDisplayModes...
 *   tools  [{ name, config, run(input, { scene }), visibility? }]; visibility ['app'] hides a tool from the AI and leaves it to the view
 *          scene is false when the app said what it can do and left out showing views
 */
export function toyServer({ name, title, version, apps }) {
  const seen = new Set(), claim = n => { if (seen.has(n)) throw Error(`"${n}" is used twice`); seen.add(n); };
  for (const a of apps) { claim(a.name); a.tools.forEach(t => claim(t.name)); }
  return () => {
    const server = new McpServer({ name, title, version }, { instructions: apps.map(a => a.instructions).join('\n\n') });
    // Newer apps say what they can do with every request, older ones once, when they connect. The hosted entry forgets that, so an app it knows nothing about counts as one that shows scenes.
    const scene = ctx => { const can = ctx.mcpReq?.envelope?.['io.modelcontextprotocol/clientCapabilities'] ?? server.server.getClientCapabilities(); return !can || !!getUiCapability(can)?.mimeTypes?.includes(RESOURCE_MIME_TYPE); };
    for (const a of apps) {
      // the version is part of the address, so a chat app never shows an old copy of the view
      const uri = `ui://${name}/${a.name}-${version}.html`, _meta = { ui: a.ui ?? {} };
      for (const t of a.tools) registerAppTool(server, t.name, { ...t.config, _meta: { ui: { resourceUri: uri, ...(t.visibility && { visibility: t.visibility }) } } }, async (input, ctx) => {
        const seen = scene(ctx), { structuredContent, ...rest } = await t.run(input, { scene: seen });
        return seen && structuredContent ? { ...rest, structuredContent } : rest; // it is for the view, and some apps without one hand it to the AI in place of the text
      });
      registerAppResource(server, a.title, uri, { mimeType: RESOURCE_MIME_TYPE, _meta }, async () => ({ contents: [{ uri, mimeType: RESOURCE_MIME_TYPE, text: a.html, _meta }] }));
    }
    return server;
  };
}
