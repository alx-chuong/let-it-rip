# Let It RIP

**Hold a funeral for anything, right in your AI chat. Your agent writes the eulogy, you bring the shovel.**

<img src="docs/images/demo.png" alt="A headstone at dusk for IBM Bob, 2025 to any day now, Down for maintenance. Four mourners in small black hats stand around it: a phone, a robot, a page labelled COBOL and a laptop. Bob, a small robot in a blue hard hat, leans out from behind the stone and says: I’m still here.">

https://github.com/user-attachments/assets/7d4cd68b-9666-4ac6-887a-eeaf5d33208d

The film is 42 seconds long and starts muted, so turn the sound on. The scene and sounds are the real app. The chat window is a stand-in, the wait is cut, and the words and drawing were polished, so yours will be different. IBM Bob is alive and well. He belongs to IBM, which had no part in this.

Old shoes. A dead side project. The meeting that should have been an email. Your agent says a few words and draws the departed, then you lower the box, fill in the grave, leave flowers and get a headstone, with a memorial card to keep. For bigger losses, it opens a whole cemetery.

Anything can have a funeral, except real people. And the burial is only for show: nothing is ever deleted, cancelled or changed.

<p>
<img src="docs/images/eulogy.png" width="32%" alt="A running shoe in a cardboard box above an open grave at dusk. A sock, a mug and a teddy bear in small black hats look on. The caption reads: Six years, four half marathons, and one very fast walk away from a goose.">
<img src="docs/images/stone.png" width="32%" alt="A headstone for My running shoes, 2020 to 2026, Went the distance, with flowers on the grave.">
<img src="docs/images/cemetery.png" width="32%" alt="A hillside cemetery at night called The junk drawer, with seven headstones. A lantern lights the one for the left sock.">
</p>

It is an [MCP App](https://modelcontextprotocol.io/extensions/apps/overview), so it isn't tied to one AI. Apps that can show scenes play the whole ceremony. Anywhere else, such as in a terminal, your agent holds the funeral in words.

## Install

### Claude Desktop

On Windows or Mac. You need nothing else.

1. **[Download let-it-rip.mcpb](https://github.com/alx-chuong/let-it-rip/releases/latest/download/let-it-rip.mcpb)**
2. Double-click the file, then choose Install in Claude Desktop.
3. Start a new chat and ask for a funeral.

If double-clicking does nothing, open Settings, Extensions, Advanced settings, Install Extension… in Claude Desktop and pick the file.

### Any other app that runs MCP servers

You need [Node](https://nodejs.org) 20 or newer. First install it:

```
npm install -g https://github.com/alx-chuong/let-it-rip/releases/latest/download/let-it-rip.tgz
```

Then add it to your app:

| App | How to add it | What you get |
| - | - | - |
| Codex | `codex mcp add let-it-rip -- let-it-rip` | Words, in the terminal |
| Claude Code | `claude mcp add --scope user let-it-rip -- let-it-rip` | Words, in the terminal |
| VS Code with Copilot | Run **MCP: Add Server** from the Command Palette, choose Command (stdio) and enter `let-it-rip` | Should show the scene. Not tried yet |
| Goose | Run `goose configure`, add a Command-line Extension and enter `let-it-rip` | Should show the scene. Not tried yet |
| Anything else | Add a local (stdio) server with the command `let-it-rip` and no arguments | The scene if the app supports MCP Apps, words if not |

ChatGPT and claude.ai only take servers with a web address. There is no public one yet, but you can [host your own](#host-it).

## Things to ask for

- "Hold a funeral for my old running shoes, 2020 to 2026"
- "Look at this photo and bury it" (with a photo attached)
- "This meeting should have been an email. Put it to rest."
- "Open a cemetery for products Google shut down"

## Good to know

- In a short chat window, scroll inside the card to reach the buttons. If the whole cemetery won't fit, **Previous** and **Next** take you through every row. The left and right arrow keys also work while a button on the card has focus.
- To replace a photo, choose **Use a photo** again before you begin. Wait for the new picture to appear before saving your memorial card.
- The scene has been tried in Claude Desktop on Windows and in the [MCP Inspector](https://github.com/modelcontextprotocol/inspector). The words have been tried in Codex and Claude Code. On a Mac it passes the automatic tests, but nobody has tried it by hand yet.
- It does not update itself. To update, install the latest file again, the same way as the first time.
- To remove it, open Settings, Extensions in Claude Desktop. In other apps, take it out of the app's MCP servers and run `npm uninstall -g let-it-rip`.
- In Claude Desktop on a work account, your administrator may have turned extensions off.

## Privacy

The desktop extension and command-line server run on your computer. The scene makes no network requests. There is no account, analytics or server of ours. If you connect to a hosted copy, that server receives the tool inputs, including the words and drawing.

- What you ask for and what your agent writes are part of your chat, like anything else you type there.
- A photo you add inside the scene stays in that window unless you save the picture. The saved PNG includes the photo. Your agent never receives the photo itself.
- When you finish a funeral, your agent is told how many flowers you left and whether you added a photo.
- The chat app may remember a finished funeral, so that it looks the same when you come back to the chat.

## Help

[Open an issue](https://github.com/alx-chuong/let-it-rip/issues) for a bug or an idea. For a security problem, see [SECURITY.md](SECURITY.md).

## Work on it

Needs Node 22.22.2 or newer in the 22 line, 24.15 or newer in the 24 line, or 26 and up, because the tests use jsdom. The packed extension itself runs on Node 20 or newer.

```
npm install
npm test          # builds, then runs server and simulated-page tests
npx playwright-core install --only-shell chromium  # once for browser tests
npm run test:browser  # uses the latest build in dist/
npm run pack      # makes dist/let-it-rip.mcpb and dist/let-it-rip.tgz
```

To look at the scene without a chat, open `dist/goodbye-preview.html` in a browser after a build. It plays made-up samples.

| Where | What |
| - | - |
| `apps/goodbye/app.js` | what the AI is told, and the two tools |
| `apps/goodbye/funeral.js` | what a funeral may contain |
| `apps/goodbye/view/` | the scene: `art.js` paints, `scene.js` runs the ceremony, `main.js` talks to the chat |
| `kit/` | shared by every toy: the server and the bundling |
| `docs/design/` | how the ceremony is meant to look and work, and why |
| `src/toys.js` | the list of toys |
| `src/local.js`, `src/hosted.js` | the two ways to run it |
| `.mcp.json` | lets Claude Code use the toy from this folder, after a build |

To add a toy, make `apps/<name>/` with an `app.js` and a `view/`, add it to `src/toys.js`, and add its view to `VIEWS` in `build.mjs`. A toy that needs to remember things between calls needs its own storage: the hosted entry keeps nothing.

To release, update the version in `package.json`, `package-lock.json` and `manifest.json`. Run `npm test`, `npm run test:browser` and `npm run pack` in that order. Attach `dist/let-it-rip.mcpb` and `dist/let-it-rip.tgz` to the GitHub release for the tested commit. The install links above always point to the latest release.

### Host it

`dist/hosted/worker.js` is the same server for the web, at `/mcp`. `wrangler.jsonc` holds the settings for Cloudflare Workers. It has been tested in Cloudflare's own runtime on one computer, never deployed.

Some older clients describe their display support only when they connect. The hosted server forgets that information between requests. In that case it returns both the scene and the full text, asking the agent to read the words if the scene isn't visible.

To repeat that, run `npx wrangler dev`, then in a second terminal `node test/server.test.mjs http://localhost:8787/mcp`. The same check works on the real address once there is one.

1. Sign in to your Cloudflare account with `npx wrangler login`.
2. Put it online with `npx wrangler deploy`. This builds first, then prints the address.
3. In your AI app, add that address with `/mcp` on the end as a custom connector, with no sign-in.

## License

[Apache-2.0](LICENSE). Font: Almendra, SIL Open Font License. The IBM Bob name and character in the picture and film belong to IBM and are not covered by this license.
