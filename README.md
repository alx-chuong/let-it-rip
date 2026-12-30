# Let It RIP

**Give anything a proper send-off in your AI chat.** Bring a shovel or a rocket.

## A proper goodbye

**Watch IBM Bob attend his own funeral.** The 42-second video starts muted, so turn on the sound.

https://github.com/user-attachments/assets/7d4cd68b-9666-4ac6-887a-eeaf5d33208d

<details>
<summary>Still image and demo notes</summary>

<img src="docs/images/demo.png" alt="A headstone at dusk for IBM Bob, 2025 to any day now, Down for maintenance. Four mourners in small black hats stand around it: a phone, a robot, a page labelled COBOL and a laptop. Bob, a small robot in a blue hard hat, leans out from behind the stone and says: I’m still here.">

The scene and sounds are the real app. The chat window is a stand-in, the wait is cut, and the words and drawing were polished, so yours will be different. IBM Bob is alive and well. He belongs to IBM, which had no part in this.

</details>

> “Hold a funeral for my running shoes. They got me through four half marathons.”

Your agent draws the departed and writes the eulogy. Lower the box, fill the grave, leave flowers and raise the headstone. Save a memorial card, or open a cemetery for a whole collection of finished things.

<p>
<img src="docs/images/eulogy.png" width="32%" alt="A running shoe in a cardboard box above an open grave at dusk. A sock, a mug and a teddy bear in small black hats look on. The caption reads: Six years, four half marathons, and one very fast walk away from a goose.">
<img src="docs/images/stone.png" width="32%" alt="A headstone for My running shoes, 2020 to 2026, Went the distance, with flowers on the grave.">
<img src="docs/images/cemetery.png" width="32%" alt="A hillside cemetery at night called The junk drawer, with seven headstones. A lantern lights the one for the left sock.">
</p>

## The Last Hurrah

> “We finally cancelled the weekly meeting. Give it The Last Hurrah.”

Four guests have prepared remarks. The third coffee opens with “It brought nine people together every Tuesday.” Then the phone comes off mute.

Pull the curtain cord, pass the mic and clink glasses. Decorate the rocket, pack emergency cake and drag the guest of honour aboard. Light the fuse, then tap the sky to set off your own fireworks. The band follows your cues.

<p>
<img src="docs/images/hurrah-roast.png" width="32%" alt="A phone labelled “muted since May” takes the mic and adds “Against their will.”">
<img src="docs/images/hurrah-launch.png" width="32%" alt="A calendar marked 60 min takes off in a decorated rocket with a bag of emergency cake.">
<img src="docs/images/hurrah-finale.png" width="32%" alt="The guests dance under fireworks. The punchline reads “This could have been a firework.”">
</p>

Choose **Make poster** to keep the cast, stickers, carry-on and fireworks together. Use **Save the picture** where your chat supports downloads. [See the souvenir poster](docs/images/hurrah-poster.png).

Both ceremonies are for things and milestones, never real people. Nothing gets deleted, archived or cancelled. You’ll still have to take the meeting off your calendar.

Let It RIP is an [MCP App](https://modelcontextprotocol.io/extensions/apps/overview), so it isn't tied to one AI. Apps that can show scenes play the whole ceremony. Anywhere else, such as in a terminal, your agent gives the send-off in words.

## Play it in a browser

`npm run build:web` makes a small static website with eight prepared send-offs, for a page of your own. Nothing to install, and no AI involved. See [the website edition](docs/web-edition.md).

## Install

The links below follow the [latest release](https://github.com/alx-chuong/let-it-rip/releases/latest). To update, repeat the installation and start a new chat. The Last Hurrah requires v0.2.0 or later.

**Upgrading to v0.2.1?** Local installs need no token. If you [host your own server](#host-it), configure the bearer token and rate limiter before upgrading. Text-only clients now get simpler tool descriptions, and the scene checks photo dimensions before opening an image.

### Claude Desktop

On Windows or Mac the extension needs a Node 24 or 26 runtime. If the desktop runtime is incompatible, use the command-line installation below with your own supported Node.

1. **[Download let-it-rip.mcpb](https://github.com/alx-chuong/let-it-rip/releases/latest/download/let-it-rip.mcpb)**
2. Double-click the file, then choose Install in Claude Desktop.
3. Start a new chat and ask for a funeral or a party.

If double-clicking does nothing, open Settings, Extensions, Advanced settings, Install Extension… in Claude Desktop and pick the file.

### Any other app that runs MCP servers

You need [Node](https://nodejs.org) 24 or 26 LTS. Use the latest patch. First install the package:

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

- "Throw The Last Hurrah for our recurring meeting. It could have been an email."
- "Celebrate the end of my snooze-button habit."
- "Give 2026 The Last Hurrah for New Year’s Eve!"
- "Throw a rooftop party to send off our beta."
- "Hold a funeral for my old running shoes, 2020 to 2026"
- "Look at this photo and bury it" (with a photo attached)
- "This meeting should have been an email. Put it to rest."
- "Open a cemetery for products Google shut down"

## Good to know

- Every gesture has a button alternative. Use Tab and Enter to play with a keyboard. The scene respects reduced motion. The speaker button mutes music and sound effects.
- **Replay** starts the party over and clears the decorations. Save the poster first if you want a copy.
- In a short chat window, scroll inside the card to reach the buttons. If the whole cemetery won't fit, **Previous** and **Next** take you through every row. The left and right arrow keys also work while a button on the card has focus.
- To replace a photo, choose **Use a photo** again before you begin. At a party, wait for **Photo ready** before opening the curtains. The photo replaces the drawing on stage and in the poster.
- The original funeral has been tried in Claude Desktop on Windows and the [MCP Inspector](https://github.com/modelcontextprotocol/inspector). The Last Hurrah has been tested locally in Chromium with a simulated chat host. Live Claude Desktop and hands-on Mac testing of the party are still outstanding.
- To remove it, open Settings, Extensions in Claude Desktop. In other apps, take it out of the app's MCP servers and run `npm uninstall -g let-it-rip`.
- In Claude Desktop on a work account, your administrator may have turned extensions off.

## Privacy

The desktop extension and command-line server run on your computer. The scene makes no network requests. There is no account, analytics or server of ours. If you connect to a hosted copy, that server receives the tool inputs, including the words and drawing.

- What you ask for and what your agent writes are part of your chat, like anything else you type there.
- Choose a JPEG or PNG up to 10 MB and 24 megapixels. The scene processes it locally. When you press Save, the chat app receives the finished PNG including the cropped photo, even if the download later fails. The scene does not send photo bytes to the model. Photos attached directly to chat follow your chat provider’s policies.
- If the host supports context updates, the app tells your agent how many flowers you left and whether you added a photo. The party sends no completion update.
- The chat app may remember a finished funeral, so that it looks the same when you come back to the chat.

## Tool profiles for MCP hosts

Clients declaring capabilities without MCP Apps HTML support discover text tools without scene artwork, weather or mourners. Party guest roles and looks stay paired. Older calls with artwork still validate. Missing capability information keeps both the full tool definitions and the text fallback alongside scene data.

For patterned artwork, a shape can include `"repeat": 4, "dx": 12, "dy": 0` to paint four copies including the original, stepping right by 12 each time. Use 2–8 copies and at most 40 painted shapes per drawing, including copies.

Hosts that have verified rendering and recovery from `structuredContent` can advertise `experimental: { "let-it-rip/compact-results": {} }` alongside MCP Apps HTML support. This replaces the duplicate text with a short receipt. If rendering fails, present the structured words or reconnect without the flag and repeat the read-only call. Leave it off for clients relying on the text transcript.

## Help

[Open an issue](https://github.com/alx-chuong/let-it-rip/issues) for a bug or an idea. For a security problem, see [SECURITY.md](SECURITY.md).

## Work on it

Use the latest Node 24 LTS (24.15+ for jsdom) or 26 LTS. The packaged server also requires Node 24 or 26.

```
npm ci
npm test          # builds, then runs server and simulated-page tests
npx playwright-core install --only-shell chromium  # once for browser tests
npm run test:browser  # uses the latest build in dist/
npm run pack      # writes both installers, checksums and provenance to dist/
```

### Check a release

Starting with v0.2.1, download `SHA256SUMS` and `provenance.json` from the same release as your installer. Compare `source.revision` with the commit linked from the release tag and check that `source.modified` is `false`.

- On Windows, run `Get-FileHash -Algorithm SHA256 .\let-it-rip.mcpb` in PowerShell. Substitute `let-it-rip.tgz` for the command-line package.
- On macOS or Linux, run `shasum -a 256 let-it-rip.mcpb` or `shasum -a 256 let-it-rip.tgz`.

Match the hash to the line for your file in `SHA256SUMS`, ignoring letter case. Stop if anything is missing or differs. These files are unsigned and rely on a trusted release channel.

To look at the scene without a chat, open `dist/goodbye-preview.html` in a browser after a build. It plays made-up samples. Open the local file directly for a browser download of the souvenir.

| Where | What |
| - | - |
| `apps/goodbye/app.js` | what the AI is told, and the three tools |
| `apps/goodbye/funeral.js` | input schemas and text fallbacks for all three tools |
| `apps/goodbye/view/` | `scene.js` runs the ceremonies, `art.js` draws shared objects and `main.js` talks to the chat |
| `apps/goodbye/view/hurrah.js`, `party.js`, `launch.js`, `band.js` | party script, rooftop and poster, rocket and guests, music and effects |
| `kit/` | shared by every toy: the server and the bundling |
| `docs/design/` | how the ceremony is meant to look and work, and why |
| `src/toys.js` | the list of toys |
| `src/local.js`, `src/hosted.js` | the two ways to run it |
| `.mcp.json` | lets Claude Code use the toy from this folder, after a build |

To add a toy, make `apps/<name>/` with an `app.js` and a `view/`, add it to `src/toys.js`, and add its view to `VIEWS` in `build.mjs`. A toy that needs to remember things between calls needs its own storage: the hosted entry keeps nothing.

### Publish a release

1. Update the version in `package.json`, `package-lock.json` and `manifest.json`. Commit the release changes.
2. From a clean checkout run `npm test`, `npm run test:browser` and `npm run pack` in that order. Each build replaces `dist/`.
3. [Check both installers](#check-a-release) against the tested commit. Stop if source metadata is missing or the checkout was modified.
4. Tag that commit and attach `let-it-rip.mcpb`, `let-it-rip.tgz`, `SHA256SUMS` and `provenance.json` from the same build to the GitHub release.

### Host it

`dist/hosted/worker.js` is the same server for the web, at `/mcp`. `wrangler.jsonc` holds the settings for Cloudflare Workers. It has been tested in Cloudflare's own runtime on one computer, never deployed.

Some older clients describe their display support only when they connect. The hosted server forgets that information between requests. In that case it returns both the scene and the full text, asking the agent to read the words if the scene isn't visible.

Since v0.2.1, the Worker requires both the `MCP_TOKEN` secret and the `MCP_LIMIT` binding in `wrangler.jsonc`. Missing either returns HTTP 503. A missing or incorrect bearer token from the client returns 401. Clients without bearer header support can use local stdio. No OAuth sign-in flow is provided.

1. Generate a unique random 32-byte token encoded as hex. For local development set `MCP_TOKEN` in ignored `.dev.vars` and run `npx wrangler dev`. In a separate terminal supply the same `MCP_TOKEN` through the environment and run `node test/server.test.mjs http://localhost:8787/mcp`.
2. Check the rate-limit namespace in `wrangler.jsonc` is unique in your Cloudflare account. Use `npx wrangler secret put MCP_TOKEN` for a separate production token. Keep it out of source, URLs and chat. Deploy only when authorized.
3. Configure the client to send `Authorization: Bearer <token>` over HTTPS to the trusted worker’s `/mcp`. Rotate the secret and update clients if exposed. See [security boundaries](SECURITY.md).

## License

[Apache-2.0](LICENSE). Font: Almendra, SIL Open Font License. The IBM Bob name and character in the picture and film belong to IBM and are not covered by this license.
