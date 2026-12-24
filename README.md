# let-it-rip

Small toys that open inside a Claude chat. One MCP connector, called Chat toys for now, with one toy so far.

**A proper goodbye** holds a short funeral for anything that is finished, or ought to be. Claude writes the eulogy and draws the departed. You lower the box, fill in the grave, leave flowers and get a headstone. It can also open a whole cemetery. It only shows a scene: it never deletes or changes anything, and it keeps nothing.

## Try it on your computer

1. Run `npm install` and `npm run pack`, then open `dist/chat-toys.mcpb` with Claude Desktop (Mac or Windows) and press Install.
2. Start a new chat and ask for something like:
   - "Hold a funeral for my old running shoes, 2020 to 2026"
   - "Look at this photo and bury it" (with a photo attached)
   - "Open a cemetery for products Google shut down"

## Work on it

Needs Node 22.22.2 or newer in the 22 line, 24.15 or newer in the 24 line, or 26 and up, because the tests use jsdom. The packed extension itself runs on Node 20 or newer.

```
npm install
npm test          # builds, then runs everything
npm run pack      # makes dist/chat-toys.mcpb
```

| Where | What |
| - | - |
| `apps/goodbye/app.js` | what Claude is told, and the two tools |
| `apps/goodbye/funeral.js` | what a funeral may contain |
| `apps/goodbye/view/` | the scene: `art.js` paints, `scene.js` runs the ceremony, `main.js` talks to the chat |
| `kit/` | shared by every toy: the server and the bundling |
| `src/toys.js` | the list of toys |
| `src/local.js`, `src/hosted.js` | the two ways to run it |

To add a toy, make `apps/<name>/` with an `app.js` and a `view/`, add it to `src/toys.js`, and add its view to `VIEWS` in `build.mjs`. A toy that needs to remember things between calls needs its own storage: the hosted entry keeps nothing.

## Hosting it later

`dist/worker.js` is the same server for a host that takes fetch-style handlers, such as Cloudflare Workers, at `/mcp`. It has been tested with local requests only, never deployed.

Fonts: Grenze and Grenze Gotisch, SIL Open Font License.
