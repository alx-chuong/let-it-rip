# Let it RIP

Small toys that open inside a Claude chat. The first one is **A proper goodbye**: a short funeral for anything that is finished, or ought to be.

<p>
<img src="docs/images/eulogy.png" width="32%" alt="A running shoe in a cardboard box above an open grave at dusk. A sock, a mug and a teddy bear in small black hats look on. The caption reads: Six years, four half marathons, and one very fast walk away from a goose.">
<img src="docs/images/stone.png" width="32%" alt="A headstone for My running shoes, 2020 to 2026, Went the distance, with flowers on the grave.">
<img src="docs/images/cemetery.png" width="32%" alt="A hillside cemetery at night called The junk drawer, with seven headstones. A lantern lights the one for the left sock.">
</p>

Claude writes the eulogy and draws the departed. You lower the box, fill in the grave, leave flowers and get a headstone, with a memorial card to save. It can also open a whole cemetery.

It only shows a scene. It never deletes, cancels or changes anything.

## Install

You need [Claude Desktop](https://claude.com/download) on Windows or Mac. Nothing else.

1. **[Download let-it-rip.mcpb](https://github.com/alx-chuong/let-it-rip/releases/latest/download/let-it-rip.mcpb)**
2. Double-click the file, then choose Install in Claude Desktop.
3. Start a new chat and ask for a funeral.

If double-clicking does nothing, open Settings, Extensions, Advanced settings, Install Extension… in Claude Desktop and pick the file.

Things to ask for:

- "Hold a funeral for my old running shoes, 2020 to 2026"
- "Look at this photo and bury it" (with a photo attached)
- "This meeting should have been an email. Put it to rest."
- "Open a cemetery for products Google shut down"

Good to know:

- It works in Claude Desktop only, not on claude.ai or in the phone apps. It has been used on Windows; on a Mac it has not been tried by hand yet.
- It does not update itself. To update, download the latest file and install it again.
- To remove it, open Settings, Extensions in Claude Desktop.
- On a work account, your administrator may have turned extensions off.

## Privacy

The toy runs on your own computer. It has no account, no analytics and no server of ours, and it makes no network requests.

- What you ask for and what Claude writes are part of your Claude chat, like anything else you type there.
- A photo you add inside the scene stays in that window. It is not sent to Claude.
- When you finish a funeral, Claude is told how many flowers you left and whether you added a photo.
- The chat app may remember a finished funeral, so that it looks the same when you come back to the chat.

## Help

[Open an issue](https://github.com/alx-chuong/let-it-rip/issues) for a bug or an idea. For a security problem, see [SECURITY.md](SECURITY.md).

## Work on it

Needs Node 22.22.2 or newer in the 22 line, 24.15 or newer in the 24 line, or 26 and up, because the tests use jsdom. The packed extension itself runs on Node 20 or newer.

```
npm install
npm test          # builds, then runs everything
npm run pack      # makes dist/let-it-rip.mcpb
```

To look at the scene without Claude, open `dist/goodbye-preview.html` in a browser after a build. It plays made-up samples.

| Where | What |
| - | - |
| `apps/goodbye/app.js` | what Claude is told, and the two tools |
| `apps/goodbye/funeral.js` | what a funeral may contain |
| `apps/goodbye/view/` | the scene: `art.js` paints, `scene.js` runs the ceremony, `main.js` talks to the chat |
| `kit/` | shared by every toy: the server and the bundling |
| `docs/design/` | how the ceremony is meant to look and work, and why |
| `src/toys.js` | the list of toys |
| `src/local.js`, `src/hosted.js` | the two ways to run it |
| `.mcp.json` | lets Claude Code use the toy from this folder, after a build |

To add a toy, make `apps/<name>/` with an `app.js` and a `view/`, add it to `src/toys.js`, and add its view to `VIEWS` in `build.mjs`. A toy that needs to remember things between calls needs its own storage: the hosted entry keeps nothing.

To release, raise the version in `package.json`, run `npm test` and `npm run pack`, and attach `dist/let-it-rip.mcpb` to a GitHub release. The install link above always points to the latest one.

### Host it

`dist/hosted/worker.js` is the same server for the web, at `/mcp`. `wrangler.jsonc` holds the settings for Cloudflare Workers. It has been tested in Cloudflare's own runtime on one computer, never deployed.

To repeat that, run `npx wrangler dev`, then in a second terminal `node test/server.test.mjs http://localhost:8787/mcp`. The same check works on the real address once there is one.

1. Sign in to your Cloudflare account with `npx wrangler login`.
2. Put it online with `npx wrangler deploy`. This builds first, then prints the address.
3. In Claude, add that address with `/mcp` on the end as a custom connector, with no sign-in.

## License

[Apache-2.0](LICENSE). Fonts: Grenze and Grenze Gotisch, SIL Open Font License.
