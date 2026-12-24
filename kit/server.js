// Turns a list of toys into one MCP server. The same factory backs the local (stdio) and hosted (fetch) entries.
import { McpServer } from '@modelcontextprotocol/server';
import { registerAppResource, registerAppTool, RESOURCE_MIME_TYPE } from '@modelcontextprotocol/ext-apps/server';

/**
 * A toy is { name, title, html, instructions, ui?, tools }.
 *   html   its whole view as one HTML document
 *   ui     resource metadata: csp, prefersBorder, availableDisplayModes...
 *   tools  [{ name, config, run, visibility? }]; visibility ['app'] hides a tool from Claude and leaves it to the view
 */
export function toyServer({ name, title, version, apps }) {
  const seen = new Set(), claim = n => { if (seen.has(n)) throw Error(`"${n}" is used twice`); seen.add(n); };
  for (const a of apps) { claim(a.name); a.tools.forEach(t => claim(t.name)); }
  return () => {
    const server = new McpServer({ name, title, version }, { instructions: apps.map(a => a.instructions).join('\n\n') });
    for (const a of apps) {
      // the version is part of the address, so a chat app never shows an old copy of the view
      const uri = `ui://${name}/${a.name}-${version}.html`, _meta = { ui: a.ui ?? {} };
      for (const t of a.tools) registerAppTool(server, t.name, { ...t.config, _meta: { ui: { resourceUri: uri, ...(t.visibility && { visibility: t.visibility }) } } }, t.run);
      registerAppResource(server, a.title, uri, { mimeType: RESOURCE_MIME_TYPE, _meta }, async () => ({ contents: [{ uri, mimeType: RESOURCE_MIME_TYPE, text: a.html, _meta }] }));
    }
    return server;
  };
}
