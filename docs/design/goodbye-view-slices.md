# A proper goodbye: the staged ceremony slices

Source: `docs/design/goodbye-view.md` (approved, and built up to change 5, 2026-12-24). A task that says `Goal: slice <id>` is one of these.
Out of scope: a live run in Claude as a release gate (decision 4), chat messages from the scene (decision 3), background sound (decision 10), any change to the tools, their input or the saved state (decision 11), live drawing while Claude writes (decision 15). Slice 1 does run in Claude, but as an experiment, not a gate.

## How to work a slice
- **Read only:** this section, the table, and your slice's entry, then the sections and decisions the entry lists. A section `design: <heading>` is in `docs/design/goodbye-view.md` and runs to the next heading of the same or higher level; ignore a trailing "(designed)", "(built)" or "(postponed)"; do not build what is marked postponed. `design: <heading>, the <name> bullet` (or row, or test) is that item only. `<code file>` (`<name>`) is that function or block. Find a decision by searching for `<number>. **` under Decisions. Not other slices, not the whole design.
- **Follow one hop:** if what you read cites something you need, read that one citation. Report what the entry was missing, so it can be added.
- **Before starting:** the design and this file are committed on the branch you start from; every slice in your row's **After** is `Done`; every decision your entry lists is approved. If not, or if your row says blocked, stop and say why.
- **Ask first:** any change to the design beyond its status tags; building a different shape than a section says; any new dependency; installing anything in Claude Desktop; pushing, opening a PR or merging. If the design and the code disagree, stop and ask.
- **Always true:** no network, no new host call, no chat message (design: Rules and limits, the "No network" bullet). `apps/goodbye/app.js`, `apps/goodbye/funeral.js`, `kit/` and `src/` are not edited.
- **Keep the two pages alike:** `preview.html` repeats the styles and page structure of `index.html`; change both together.
- **Stay in scope:** leave what **Not in this slice** names to its slice. The toy works from start to finish at the end of every slice.
- **Verify:** `npm test`, passing before each commit. It builds, then runs `test/server.test.mjs` and `apps/goodbye/test/view.test.mjs`; to save time, run `node build.mjs` once and then the two test files at the same time. Look at the result as well: `dist/goodbye-preview.html` in a browser at 375 and 760 px wide, and the sheets in `dist/shots/`.
- **Finish:** every **Done when** item checked with its evidence; show the user a few screens of what changed (for information; the approval is slice 6); change a section's tag from `(designed)` to `(built)` when its last part is built; set this slice's row to `Done (<commit>)`. Where what you built differs from a section you read, report it as a design finding; that tag stays `(designed)` and the row is not Done.

| Slice | What | After | Tier | Parallel with | Status |
|---|---|---|---|---|---|
| 1 | Streaming and saving check in Claude | none | | 2, 3, 4 | Done (af85e42) |
| 2 | One card with the words on the picture | none | | 1 | Done (e775c7e) |
| 3 | The staged ceremony and the moving light | 2 | | 1 | Done (28a3eba) |
| 4 | The big stone and the memorial card | 3 | | 1 | Done (7bfc5f5) |
| 5 | The scene draws itself while Claude writes | 1, 3 | | | postponed (decision 15) |
| 6 | Cemetery stones and the review set | 4 | | | Done (6b7a25a) |

Slice 5 is postponed: do not build it. Everything else is done.

## Design findings

None open. The four found while slicing were settled by change 2 of the design, the one found in slice 3, the sky over a cemetery, by change 3, and the answers from slice 1 by change 4.

## Slices

### 1. Streaming and saving check in Claude
- **Builds:** a throwaway build on a branch named `streaming-check`, never merged. The scene shows a small overlay with: how many partial inputs arrived; the time from first to last; the longest `drawing.shapes`, `mourners` and `graves` lists seen in a partial input; whether the last item of a list was ever incomplete and later changed; and the app's name and version. One extra button saves a plain 1080 x 1350 PNG of about 600 KB through `host.savePicture` and shows what the app answered. What is kept is a one-page finding, `docs/design/goodbye-view-streaming.md`: the date, the app and version, the numbers from each run, and a plain answer to both open questions.
- **Read:** design: Open questions; While Claude is writing. `apps/goodbye/view/main.js` (whole file). `apps/goodbye/view/scene.js` (`preparing`). `README.md`: Try it on your computer.
- **Decisions:** 9.
- **Done when:** in Claude Desktop (`real`) the user has asked for one funeral with a drawing and one cemetery of 8 or more graves, and has saved the test picture once and closed the save dialog once; the finding file answers "does it stream nested lists, and how often" and "does saving accept the card"; the user has agreed what the design's Open questions section should now say. Held by review, not by a test.
- **Open inside this slice:** the test build has the same name as the real one, so installing it replaces the user's copy. Say so when asking, and end by having the user install a normal `npm run pack` build again. The repo's `.mcp.json` also loads the toy in Claude Code from `dist/bundle/server.js`; recommended: record that as a second run, but do not use it in place of the Claude Desktop one.
- **Not in this slice:** any change to the real waiting scene (5); the real memorial card (4).

### 2. One card with the words on the picture
- **Builds:** `#band` inside `#stage`, holding `#say` and `#acts`; the painted `bank`; the scene scaled to the part above it; the band height worked out through the new `wrap`; caption fonts, sizes, colours and the 240 ms fade in; the box name wrapped to 2 lines; the lowering step's new small line; painting guarded in the loop, on resize and on layout change. The cemetery uses the same card, with today's stones.
- **Read:** design: Card layout; Names on the box and stones; Rules and limits; Interfaces, the "Page ids", "`art.js` gains" bullets; Failure handling, the "Painting throws" and "Fonts arrive late" rows; Light, the "Bank colour" line; Reduced motion. `apps/goodbye/view/index.html`, `apps/goodbye/view/preview.html`. `apps/goodbye/view/scene.js` (`say`, `acts`, `go`, `box`, `draw`, `loop`, `size`, `layout`, `spot`). `apps/goodbye/view/art.js` (`font`, `fit`, `lines`). `test/harness.mjs` (the lines that fake `clientWidth` and `clientHeight`).
- **Decisions:** 5, 6.
- **Done when:** design: Tests, tests 1, 2 and 11 pass, and test 3 passes for the box; every existing case in `view.test.mjs` passes with no change to what it checks; a test makes one paint throw and shows that the next valid paint appears; at 375 and 760 px, inline and full screen, no caption, button or mourner is covered (by review).
- **Open inside this slice:** the test harness reports a height of 500 for every element except the stage and canvas and loads no fonts, so test 2 must check the height the scene sets, not the page's measured height. Existing tests tap the picture at fixed points (y 220 and 300 at 390 px wide); they should keep working, because the scene keeps today's size above the band.
- **Not in this slice:** the sky moving with the ceremony, "Leave a flower" and all step animations (3); the big stone's name (4); new cemetery stone shapes, glow and arrow keys (6).

### 3. The staged ceremony and the moving light
- **Builds:** every row of the ceremony table, using today's stone at the end; presses that finish the running change and then act; umbrellas in rain; "Leave a flower", the mourners' own flowers and the 40-flower message; `light(kind, day)`, the `day` argument on `hill`, the per-sky changes, deeper shadows, haze, vignette and the sky crossfade; the six-phrase tune, lid knock, bell and vibration; the reduced-motion version of all of it.
- **Read:** design: The ceremony, step by step (with its Flowers, Light, Sound and Reduced motion parts); Rules and limits, the "Things in motion" bullet; Interfaces, the "`art.js` gains" bullet; Failure handling, the "No sound" row. `apps/goodbye/view/scene.js` (the music box block, `go`, `crowd`, `pile`, `box`, `draw`, `landed`, `throwIn`, `filled`, `loop`, and the `pointerup` handler). `apps/goodbye/view/art.js` (`face`, `legs`, `hat`, `flower`, `SKY`, `hill`, `weather`).
- **Decisions:** 2, 7, 10, 12, 14.
- **Done when:** design: Tests, tests 4, 5, 10 and 12 pass, and all earlier tests still pass; the sheets in `dist/shots/` show a different sky at each step for dusk, rain and noon; all five skies have been looked at on arrival and at the stone (by review).
- **Open inside this slice:** "Leave a flower" sits beside "Raise the stone"; recommended: "Raise the stone" stays the main button and "Leave a flower" is a clear one before it. The samples use only four skies; to look at snow, change a sample locally and do not commit it.
- **Not in this slice:** the 150 x 200 stone and the engraving fade (4); the saved card (4); anything while waiting (5).

### 4. The big stone and the memorial card
- **Builds:** `stone(v, x, y, opts)` with portrait, name, years, rule and epitaph, and its order of shrinking; the 600 ms engraving fade; mourners moved clear; the leaning-out joke with its bubble for `leaving`, `dying` and `should_go`; `card()` on the object `start` returns, and "Save the picture" saving it; a finished funeral from before this change reopening at the big stone with its flowers.
- **Read:** design: The stone and the saved picture (all its parts); The ceremony, step by step, the "Raise the stone" row; Flowers, the last two bullets; Light, the `day` paragraph; Data; Interfaces, the "`start(host)`" and "`art.js` gains" bullets; Failure handling, the "card cannot be made" and "saved state" rows. `apps/goodbye/view/scene.js` (`LAST`, `go`, `crowd`, `draw`, `save`, the `funeral` method). `apps/goodbye/view/art.js` (`slab`, `lines`, `thing`). `apps/goodbye/view/main.js` (`savePicture`). `apps/goodbye/test/view.test.mjs` (the "early save" and "saving early, and only once" cases).
- **Decisions:** 8.
- **Done when:** design: Tests, test 9 passes and test 3 passes for the big stone; the "early save" case is rewritten as the design says and passes, and every other earlier test passes unchanged; the test run writes `dist/shots/card-<sample>.png` for the three funeral samples; the stone's top is inside the scene in a 160 px high full-screen scene.
- **Open inside this slice:** space is tight in a 400-unit wide scene. A mourner clear of the stone stands about 119 units from the middle, and one is dropped past 176, so two on a side fit about 57 apart. On the joke side the first moves out to about 149, so the two overlap; recommended: let them, with the outer one lower and in front, as `crowd` already staggers them.
- **Not in this slice:** the cemetery's small stones, which stay as `slab` (6).

### 5. The scene draws itself while Claude writes
- **Postponed** (decision 15): Claude Desktop sends no partial input. The entry is kept for a chat app that does.
- **Builds:** `clean(args)`, exported from `scene.js`; `preparing(args, complete)` and the whole waiting scene for funerals and cemeteries; a hand-over to the result with nothing restarting or moving; the two `main.js` changes; the "Being written" button in `preview.js`.
- **Read:** design: While Claude is writing; Rules and limits, the "`funeral.js` is the one home" bullet; Interfaces, the "`start(host)`", "`clean(args)`", "`main.js`" and "`preview.js`" bullets; Failure handling, the "Partial input" and "call fails" rows; Light, the `day` paragraph. `docs/design/goodbye-view-streaming.md` (whole file, from slice 1). `apps/goodbye/funeral.js` (whole file). `apps/goodbye/years.js`. `apps/goodbye/view/main.js` (whole file). `apps/goodbye/view/preview.js`. `apps/goodbye/view/scene.js` (`plots`, `crowd`, `draw`, `view`, `layout`, and the returned object). `apps/goodbye/view/art.js` (`own`, `thing`, `slab`).
- **Decisions:** 9, 13.
- **Done when:** design: Tests, tests 6, 7 and 8 pass, and all earlier tests still pass; "Being written" plays from empty to arrival in the preview without a jump (by review).
- **Tests:** test 8 runs every hostile input three ways: before the view connects, after it connects, and followed by a valid result.
- **Open inside this slice:** if slice 1 found that no nested lists stream, stop and ask the user whether to build the shape-by-shape, mourner and stone parts; `clean`, the pulsing light and the growing name are worth building either way. `scene.js` cannot be imported in plain Node, because it reads `self` as it loads; to call `clean` from a test, set `globalThis.self = globalThis` before a dynamic `import()`.
- **Not in this slice:** new cemetery stone shapes (6); waiting stones use today's `slab`.

### 6. Cemetery stones and the review set
- **Builds:** three stone shapes with a fixed lean and height for each grave's position; the lantern glow, lift and 1.08 size; left and right arrow keys; then the review set of 43 new and 40 old screens, put in front of the user.
- **Read:** design: Cemetery; Tests, the "Review by the user" paragraph; Reduced motion. `apps/goodbye/view/scene.js` (`visit`, `plots`, the cemetery part of `draw`, the `pointerdown` handler). `apps/goodbye/view/art.js` (`slab`). `apps/goodbye/view/preview.js`. `apps/goodbye/samples.js` (`CEMETERY`).
- **Decisions:** 4.
- **Done when:** a test shows that the arrow keys move the chosen grave and that one grave's stone looks the same before and after visiting others; all automated tests pass; the user has approved the 43 screens or their changes are made; every section tag except the postponed one, and the design's Status line, read `built`.
- **Open inside this slice:** the preview has no 24-grave cemetery, in either version. Recommended: add one to both only while taking screens (repeat the 7 graves, as the existing test does), and do not commit it. Take the old screens from a separate git worktree at `7b30489`, and remove it afterwards.
- **Not in this slice:** new kinds of screens or features the user asks for during review; those are changes to the design first (out of scope).
