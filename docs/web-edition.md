# The website edition

A folder of static files that plays eight prepared send-offs in any browser: three funerals, four parties and the Junk Drawer cemetery. It needs no server code, AI, MCP host or CDN, and it has no tracking.

The ceremonies are the ones the chat app plays. Only the front page and the bar around the scene are new, in `apps/goodbye/web`. The words come from `apps/goodbye/samples.js`.

## Build

```sh
npm ci
npm run build:web
```

This writes `dist/web`, about 190 KB before compression. The addresses inside are relative, so the folder works under any path that ends in a slash.

For Gecko Road, build it for its real address:

```sh
npm run build:web -- --site https://geckoroad.com/projects/let-it-rip/play/ --home /projects/let-it-rip/
```

In Git Bash on Windows, put `MSYS_NO_PATHCONV=1` in front. Otherwise it changes `/projects/…` into a Windows path, and the build stops.

| Option | What it does |
|---|---|
| `--site URL` | Uses full paths for the files, so the page also works without its last slash. Adds a canonical link and a sharing picture. |
| `--home URL` | Adds an “About the project” link to the front page. |
| `--out dist/name` | Writes to another folder in `dist`. |

`npm run build` empties `dist`, so run `build:web` after it.

## Files

| File | Notes |
|---|---|
| `index.html` | Do not cache for long. It names the current files. |
| `web-*.js`, `web-*.css`, `almendra-*.woff2`, `icon-*.png`, `share-*.png` | The name changes with the contents, so these can be cached for good. |
| `build.json` | Version, Git revision, whether there were uncommitted changes, and a SHA-256 for each file. The same source gives the same files. |
| `LICENSE.txt`, `THIRD-PARTY-LICENSES.txt` | Keep these with the rest. Almendra is under the SIL Open Font License. |

## Ownership and updates

This repository owns everything in the folder. Never edit the copy on a website. Change it here, test, build, and replace the whole folder. The version is the one in `package.json`.

New Year follows the calendar: until July it says goodbye to last year, and after that to this one.

## Test

```sh
npm run test:web
```

It builds the site and serves it under Gecko Road’s path and security headers. It plays every send-off, including the whole rocket flight, in Chromium. Shorter runs use WebKit and Firefox if Playwright has them. Screenshots go to `dist/web-shots`. The headers are a copy in `test/web-host.mjs`, so update them if the website’s change.

CI runs the Chromium part on Linux. WebKit and Firefox run only where they are installed.

## Limits

- Phones are emulated in the tests. Try saving a picture on a real iPhone and Android phone before launch.
- Some browsers inside other apps block downloads. “Open the picture” shows it for saving by hand.
- A photo is only read in the page. It leaves the device only if the visitor shares the saved picture.
- A change to the reduced motion setting reaches an open ceremony after a reload.

## Handoff for the Gecko Road session

1. In this repository, run the Gecko Road build command above.
2. Copy all of `dist/web` into `public/projects/let-it-rip/play/` of the website. Remove the old copy first when updating.
3. On `/projects/let-it-rip/`, link to `/projects/let-it-rip/play/` with an ordinary link, such as “Play it now”. **Do not use an iframe.** The site’s `X-Frame-Options: DENY` and `frame-ancestors 'none'` block it.
4. Leave the security headers in `netlify.toml` alone. Everything works under them.
5. To open one send-off directly, add `#running-shoes`, `#side-project`, `#meeting-email`, `#cemetery`, `#weekly-meeting`, `#snooze`, `#beta` or `#new-year`.
6. Say that these are prepared samples, and that the installed app has the visitor’s own AI write one.
7. Optional: long caching for the files with changing names. The sitemap does not find pages in `public`, so add `/projects/let-it-rip/play/` if it should be listed.
8. After deploying a preview, open the page, play one funeral and one party, save a picture, and check the console for policy errors.
