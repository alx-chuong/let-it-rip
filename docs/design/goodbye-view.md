# A proper goodbye: the staged ceremony

Status: built, except the part marked postponed
Code: `apps/goodbye/view/` (`index.html`, `preview.html`, `scene.js`, `art.js`), `apps/goodbye/test/view.test.mjs`. Not touched: `apps/goodbye/app.js`, `apps/goodbye/funeral.js`, `kit/`, `src/`.

Before this design the funeral was a nice picture with plain text and buttons under it: steps cut hard from one to the next, the light never changed, and the epitaph was not on the stone. This design turns it into one card that plays like a short film: the words sit on the picture, each step flows into the next, the sky moves through the ceremony, the stone carries the epitaph, and the saved picture is a designed card. A scene that builds itself while Claude is still writing is designed too, but postponed (decision 15). It changes nothing about what Claude sends and adds nothing the toy can do outside its own window. "Today" below means the toy as it was before this design, at commit `7b30489`.

## Assumptions

- The view still runs in a sandboxed frame with no network, inline or full screen, as `app.js` declares today.
- One font, Almendra, in two weights (decision 16). No other font, image or dependency.
- Sound stays on by default with the mute button, as today.
- The inline funeral card may be 12 px taller than today's toy: 430 to 540 px against 418 to 528 px, before a long caption grows it.
- The cemetery gets the shared parts (card layout, light) and the small changes under "Cemetery". It gets no new feature beyond those.
- Text in "quotes" below is the exact wording shown to the person.

## Card layout (built)

The whole toy is one rounded card (`#stage`, radius 14 px). Nothing is drawn on the chat's own background, so it looks the same in light and dark themes.

- The canvas `#c` fills the card. The bottom of the card is the **bank**: a dark foreground slope with a wavy, grassy top edge, painted on the canvas.
- `#band` is an HTML block laid over the bank. It holds the caption `#say` (still `aria-live="polite"`) and the buttons `#acts`, in that order. Taps on the band do not reach the picture.
- The **scene** (hill, grave, mourners) is the part of the card above the bank. Today's scaling rule in `size()` applies to the scene's height, not the card's. A **scene unit** is one unit of that scaled space (`W` and `H` in `scene.js`). Nothing a person must tap or watch is ever under the band.
- Inline funeral: card height = scene height + band height. Scene height = 0.82 x card width, kept between 290 and 400 px. If the chat gives a maximum height, the scene shrinks first, down to 220 px; below that the card is taller than the maximum, as today.
- Inline cemetery: scene height stays today's rule, `(240 + (rows - 1) x 66) x scale`, plus the band.
- Full screen: the card fills the window, the band is measured the same way, the scene takes the rest (at least 160 px).
- Band height = caption block + 62 px for the buttons. The caption block is the height of the **tallest** caption this funeral will show at the current width, at least 78 px. Counted: the name with its years, every eulogy line, the epitaph with its small line, and every fixed prompt with its small line. It is measured again only when the width changes, so the card does not change height from one line to the next.
- The height is worked out with the canvas's text measuring through `wrap` (see Interfaces), not by reading the page's layout, and is set on the caption block as a minimum. A caption that still turns out taller (a photo message, or the browser wrapping one line more) makes the block grow to fit; it does not shrink back.
- While waiting, the caption block is 78 px. When the result arrives the band is measured and the card may grow once, downward. The scene keeps its height then, unless a maximum from the chat forces it to shrink.

### Caption type (built)

| Text | Font | Size steps |
| - | - | - |
| Name on arrival, epitaph at the end, cemetery epitaph | Almendra 700, line height 1.1 | 28, 24, 21 px: steps down while the text needs more than 3 lines |
| Eulogy lines and prompts | Almendra 400, line height 1.24 | 23, 20, 18 px: steps down while the tallest line needs more than 5 lines |
| Small second line | Almendra 400 | 17 px |

One size is chosen per funeral, not per line. Caption width is at most 640 px, centred. Colours: caption `#ffe9d2`, small line `#e9cdbb`. Main button: `#ffe9d2` with `#2b1436` text. Other buttons: clear, 1 px border `rgba(255,233,210,.45)`, `#ffe9d2` text. Focus ring in the band: 3 px `#ffe9d2`, 2 px away. Button sizes stay as today (46 px high, 12 px radius).

When a press changes the caption, the text is replaced at once and the new text fades in over 240 ms while rising 6 px. There is no fade out, so the page text is always current. A name that grows while waiting is replaced in place with no fade.

## The ceremony, step by step (built)

Steps, button labels and prompts stay as today, with two additions: the lowering step gets the small line "Drag the box down, or use the button.", and the flowers step gets a second button "Leave a flower" (see "Flowers").

| When | Lasts | What happens |
| - | - | - |
| Begin | 900 ms | The grave opens (0 to full size in the first 400 ms). The box rises around the departed, which shrinks from 1.25 to 0.86 size and shuts its eyes at the end. |
| Go on | caption fade | Mourner number (line mod mourners) bows its head for 600 ms and sheds a tear. The next phrase of the tune plays. |
| Close the lid | 700 ms | The lid drops 30 px and lands at 450 ms with a knock and a 90 ms squash. The bow pops up (to 1.15 size, then 1). The ropes fade in. |
| Lowering | drag or 1.7 s | As today. Mourners lean 5 degrees toward the grave and their eyes follow the box. |
| Box lands | 500 ms | Thud (today's), 8 puffs of dust, the scene bumps 3 px for 120 ms, every mourner hops 4 px once. |
| Soil full | 300 ms | The mound swells to 1.06 and settles to 1. |
| Each flower | 600 ms | Stem grows for 350 ms, then the head opens to 1.1 size and settles, with today's note. |
| Raise the stone | 1.4 s + 600 ms | The stone rises with dust at its foot. A bell sounds when it stops. The engraving fades in over 600 ms. Mourners lift their hats for 1.2 s. |

A press is never ignored because something is still moving: it finishes the running change at once and then does its own job. The two existing waits stay: "Lower the box" and "Fill it in" are busy until their step ends.

In rain, mourners at even positions hold an umbrella.

### Flowers (built)

- Tapping the picture plants a flower, as today (limit 40; its height is kept on the ground). At 40 the small line reads "That is plenty." and further taps do nothing.
- "Leave a flower" plants one at the next free spot on a fixed arc in front of the grave, so the step works from the keyboard. It counts the same as a tap.
- After the person's first flower, each mourner on screen (at most 4) lays one flower of its own, 600 ms apart, on its side of the grave. If the person leaves none, the mourners lay theirs as the stone rises. These are not counted in what Claude is told and are not saved; they are shown again whenever the finished funeral is reopened.
- If the person leaves none, one flower is still shown in the middle and Claude is told 0, as today.

### Light (built)

The sky is the progress bar. A value `day` runs from 0 to 1: arrival 0; eulogy lines from 0.1 (first) to 0.45 (last), evenly; lowering 0.55; filling 0.7; flowers 0.85; stone 1. Each change eases over 1.2 s. `day` stays 0 in a cemetery and in the waiting scene. A cemetery's sun or moon stands at 78 px and its stars are at today's number and brightness, whatever the table's first values are, so that it keeps the sky it has today. A change of sky kind, at any time, crossfades over 600 ms.

| Sky | Sun or moon, height above the hill line | Colours | Also |
| - | - | - | - |
| dusk | 78 to 14 px (it sets behind the far hills) | blend toward the night colours, 0 to 60% | stars brighten from 40% to 100% |
| noon | 150 to 70 px | blend toward the dusk colours, 0 to 45% | |
| night | moon rises, 40 to 120 px | unchanged | stars go from 26 to 42 |
| rain | stays at 78 px, brightens from 35% to 80% | unchanged | rain thins to 30% of its drops |
| snow | 78 to 40 px | blend toward the night colours, 0 to 30%; the snow on the hill stays white | |

At every `day`: ground shadows under figures grow from 6 to 10 px deep and from 30% to 42% dark; a soft haze sits between the far hills and the hill; the card edges darken by up to 25% (a vignette).

Bank colour: dusk `#21142b`, rain `#1b2530`, night `#0a0f24`, snow `#2b3757`, noon `#1d3a2a`.

### Sound (built)

Same music-box voice. Each "Go on" plays the next phrase of one tune (6 phrases, one per possible eulogy line) so the ceremony plays a whole melody; the bell at the stone resolves it. New single sounds: lid knock, bell. There is no looping or background sound. Where the device supports it, the box landing and the stone stopping also give a 12 ms vibration, unless sound is muted.

### Reduced motion (built)

With reduced motion every change above jumps straight to its end state: no fades, particles, bump, hops or growing flowers. `day` still changes, in one jump per step. A screenshot taken 50 ms after a press equals one taken 2 s later.

## The stone and the saved picture (built)

### Names on the box and stones (built)

The name on the box wraps to 2 lines before it shrinks (13 px down to 8.5 px), and is cut with "…" only after both. On the big stone it wraps to 3 lines (17 px down to 11 px).

### The big stone (built)

At the end the stone is 150 x 200 scene units, standing at the grave. From the top: the portrait oval (44 x 54), the name (Almendra 700), the years (Almendra 700, 11 px), a 40-wide rule, the epitaph (Almendra 400, 11 px down to 9 px, up to 4 lines, 122 wide). No engraving sits in the bottom 34 units, so the mound never covers it. If it does not all fit, sizes step down together, then the oval shrinks to 36 x 44, then the epitaph on the stone ends in "…". The caption always shows the whole epitaph.

- Where the scene is too short for it (a small full-screen window), the whole stone is scaled down so its top is at least 12 units below the top of the scene.
- Mourners move out to stay at least 8 units clear of the stone; none that was on screen is pushed off.
- For a thing that is not gone yet (`leaving`, `dying`, `should_go`), today's joke stays: the thing leans out from behind the stone's right edge, the stone hiding its near side, and mourners on that side stand a further 30 units out. Its speech bubble sits above it, inside the card and clear of the corner buttons.

### The memorial card (built)

"Save the picture" saves a card made for sharing, not a copy of the screen: a 1080 x 1350 px PNG.

- Sky and hills at `day` 1; the big stone 520 px wide in the middle; up to 4 mourners beside it; the person's flowers and the mourners' flowers.
- On the bank: the last eulogy line (Almendra 400, 40 px, up to 5 lines), and under it "A proper goodbye · " plus today's date in the person's locale (Almendra 700, 24 px, 70% strength).
- A photo the person added appears in the oval, as it does in today's saved picture. The speech bubble is left out, as today.
- The file name rule and the "Saved" / "Not saved" button text stay as today.

## While Claude is writing (postponed)

Not in the first version: Claude Desktop sends nothing while Claude writes, so nobody there would see it (decision 15). Until it is built, the wait looks and behaves as it does today. The design is kept as approved, for when a chat app sends partial input.

`preparing(args, complete)` is called with whatever part of the input has arrived; `complete` is true when it is the whole input (`main.js` passes it from `ontoolinput`). Each call carries a full snapshot, and the scene shows the latest one.

**Cleaning comes first.** Partial input has not passed the schema, so `clean(args)` runs on every snapshot before anything is stored. It applies every field and bound of `funeral.js`, field for field, but repairs instead of rejecting:

- A field the schema does not name is dropped. A value of the wrong type is dropped. A snapshot that is not an object counts as empty.
- Text longer than its limit is cut to the limit. A number outside its range is moved to the nearest end of the range.
- `sky`, `look`, `status` and a shape's `kind` must be exactly one of the schema's values, checked against a plain list of those values; otherwise dropped. (Looking a value up as a key on an object is not a check: `"constructor"` would pass.)
- A list longer than its limit is cut to the limit first; the "last item waits" rule below then applies to what is left. So 500 shapes show 39 while waiting and 40 on `complete`.
- A list item that is not an object is dropped. An item with a bad field keeps its place and loses only that field: a grave whose name is a number is a stone reading "It", as an empty name is today.

What the waiting scene shows:

- Until a top-level `name` (funeral) or a `title` (cemetery) arrives: the funeral layout with an empty, softly pulsing light on the ground where the departed will stand (period 1.6 s; steady with reduced motion). `name` keeps the funeral layout. `title` switches to the cemetery layout, and the light goes. If both are present, `title` wins, as it does for the result in `main.js`.
- `sky`: the sky changes to it over 600 ms.
- `name` or `title`: shown in the caption as it grows, with today's small lines.
- `look`: that ready-made drawing fades in on the spot. If `drawing` then arrives, the ready-made drawing fades out over 250 ms as the first shape appears.
- `drawing.shapes`: each shape fades in over 250 ms, starting when it is first shown; several may fade at once. **The last shape in a growing list is not painted** until `complete`, because it may be half written. If a later snapshot has fewer shapes, the extra ones go at once. The face is painted once `face` has arrived or on `complete`.
- `eulogy` has started: the small line becomes "Writing a few words…".
- `mourners`: each one with a valid `look` walks in. The last in a growing list waits for `complete`, and labels appear only on `complete`.
- `graves` (cemetery): each grave except the last in a growing list rises as a stone over 300 ms. Stones fill rows from the left so none moves when more arrive, unless the chat's maximum height forces the rows closer, and the card grows by one row at a time. The last row centres once, over 300 ms, on `complete`.

The departed stands at the same place and size as in the arrival step. When the result arrives, anything still fading in is shown in full at once; nothing already on screen disappears, restarts or moves (beyond the cemetery row changes above); and mourners already present do not walk in again.

Partial input is only stored when it arrives; painting happens at most once per frame. Once an error or cancel message is shown, later partial input is ignored.

## Cemetery (built)

- Same card layout: the chosen grave's epitaph and name in the caption, "Previous" and "Next" in the band.
- Stones come in 3 shapes (round top as today, pointed, square with shoulders), each leaning up to 3 degrees and up to 8% taller or shorter. Shape, lean and height are fixed by the grave's position in the list, so they never change between visits.
- The chosen stone has a soft lantern glow, lifts 3 px (today's) and is 1.08 size, replacing today's yellow disc.
- Left and right arrow keys do the same as "Previous" and "Next" while focus is in the card.

## Rules and limits (built)

- Built view size: at most 360 KB (313 KB before this design, 326 KB as built, 295 KB with Almendra). Past it, the build's test fails.
- Things in motion at once: 90 clods (today's), 24 dust puffs, 40 + 4 flowers. Past a limit, new ones are not made.
- Narrowest supported card: 280 px. Narrower may clip.
- `funeral.js` is the one home of the input limits; `clean` (postponed) repeats all of them. The ones the layout in this design relies on: eulogy line 180 characters, 6 lines; epitaph 90; name and title 48; dates 14; 40 shapes; 4 mourners; 24 graves. One item past a list limit is dropped; one character past a text limit is cut.
- A paint error never escapes the scene. Painting is guarded wherever it is called (the frame loop, a resize, a layout change), and a guarded paint that fails puts the canvas state back as it found it.
- No network, no new host call, no chat message. The only things sent out stay as today: the finish note to Claude, the saved view state, the saved picture.

## Data (built)

Unchanged. The saved view state stays `{ v: 1, step: 'done', flowers: [{ x, y, k }] }`, so a funeral finished before this change reopens at the big stone with its flowers.

## Interfaces (built)

- Page ids kept: `#app`, `#stage`, `#c`, `#say`, `#acts`, `#mute`, `#full`, `#file`. New: `#band`. `#say` and `#acts` move inside `#stage`. `preview.html` repeats the styles of `index.html` and changes with it.
- `start(host)` in `scene.js` returns the same object, plus `card()`, which returns the 1080 x 1350 canvas. Postponed: `preparing` gains its second argument, `complete`. `host` is unchanged.
- Postponed: `clean(args)` is exported from `scene.js`. It returns a new object and never throws.
- Postponed: `main.js`, two changes: `ontoolinput` calls `scene.preparing(p.arguments, true)`; and each call held back until the view is connected is run on its own, so one that fails cannot stop the ones behind it.
- Postponed: `preview.js` gains a fifth sample button, "Being written", which replays the repo sample through `preparing` as growing snapshots over 4 s and then shows it.
- `art.js` gains: `light(kind, day, still)` (the blended colours; `still` is for a cemetery, which keeps the sky it has today), a `day` argument on `hill` and `weather`, `bank(W, H, top, kind)`, `stone(v, x, y, opts)` (the big stone), and `wrap(text, width, px, maxLines, minPx, face)` returning `{ lines, px, cut }`, which the captions, the box, the big stone and the title of a cemetery use and tests can call. `face` is the weight and family to measure in, such as `'400 Almendra'`; left out, it is `'700 Almendra'`. A last argument, `whole`, is for the captions: a browser does not break a word such as `node_modules` at its join, so their lines are counted without that break.

## Failure handling (built)

| What goes wrong | What the person sees | State and retry |
| - | - | - |
| Postponed: partial input is missing, malformed or hostile | Bad parts are dropped by `clean`; with none at all, the pulsing light until the result, then mourners walk in as today | Nothing thrown; the result replaces everything |
| Painting throws, for any reason, from the frame loop or a resize | That paint is skipped | The next frame is still scheduled and the canvas state is restored, so a later valid result paints normally |
| The call fails or is cancelled while waiting | Today's messages. Postponed: anything drawn while waiting is cleared; later partial input is ignored | Asking again opens a new card |
| The card cannot be made or the chat refuses the file | "Not saved", button usable again | Safe to press again. If the chat reports success but the person closed its save dialog, the button says "Saved"; that case cannot be told apart |
| The app can't show scenes, such as a terminal | The AI holds the funeral in its reply: every line of the eulogy, then the stone | The result says so, and leaves out the data for the scene. If the app shows the scene after all, it plays from what the AI asked for |
| No sound or no vibration on the device | Silent | None |
| Fonts arrive late | The band is measured again once, when fonts are ready | Card height may change once |
| A saved state from before this change | Opens at the big stone | Flower positions kept |

## Tests (built)

The gate is two parts, both needed for the first version.

**Automated: every existing case in `view.test.mjs` still passes, plus 9 new ones.** Tests 6, 7 and 8 belong to live drawing and are postponed with it; the numbers are kept. One existing case is rewritten: "an early save shows the whole stone" compares an early saved card with a late saved card, since the card is no longer a copy of the screen.

1. `#say` and `#acts` are inside `#stage`.
2. At 320 px wide, the card height is the same at every eulogy line of the repo sample.
3. `wrap` reports `cut: false` for the names of the three funeral samples, on the box and on the big stone.
4. The sky pixel at the top left differs between the arrival and stone screenshots of the dusk sample.
5. Without reduced motion, pressing every button in order with no waits between presses (except the two busy steps) reaches the stone with no errors.
6. (Postponed) A partial input with three shapes in three colours shows the first two colours and not the third; the full input shows all three.
7. (Postponed) The departed's position is the same within 2 px just before and just after the result arrives.
8. (Postponed) Hostile partial inputs raise no errors and show no "[object Object]": `null`, wrong types, a `shapes` that is a string or `{ length: 1 }`, a grave whose name is a number (2 graves in, 1 stone reading "It" while waiting), 500 shapes (39 painted while waiting), a title that is an object, `status: "__proto__"`, `look: "constructor"`, a `born` of 100,000 characters, a stroke width of 5000, and `name` with `title` together (cemetery layout). The same inputs sent before the view connects do not stop a valid result behind them. A valid result sent afterwards still paints the arrival. A partial input sent after a cancel leaves "Called off. Nobody was buried." on screen. `clean` returns the largest valid funeral and the 24-grave cemetery unchanged.
9. The saved PNG is 1080 x 1350 and holds stone-grey pixels.
10. "Leave a flower" pressed once, then "Raise the stone": Claude is told "left 1 flower".
11. The built view is at most 360 KB.
12. With reduced motion, screenshots 50 ms after "Lower the box" and "Raise the stone" equal those 2 s later.

**Review by the user: 43 new screens next to 40 old ones.** Test screenshots hold only the canvas, so review screens are taken from `dist/goodbye-preview.html` in a real browser at 375 and 760 px wide: 3 funeral samples x 6 steps and the cemetery at 7 and 24 graves (40 screens, also taken from commit `7b30489` as the "before" set). The other 3 are the memorial cards: the files the test run saves, written to `dist/shots/card-<sample>.png`. The user approves them or names what to change.

## Decisions

1. **The first version includes all four parts: staged ceremony, words in the scene, engraved keepsake, live drawing.** Chosen by the user. Rejected: shipping live drawing later, although how the chat streams input is not yet observed. Approved by the user 2026-12-24. Live drawing was later postponed by decision 15.
2. **Keep the flat storybook look and deepen it with light, shadow, depth and motion.** Lowest risk; all 14 ready-made drawings and Claude's own drawings keep working. Rejected: a paper-diorama restyle; leaving the art alone. Approved by the user 2026-12-24.
3. **Show only: the scene never sends a chat message.** Keeps the promise that the toy only shows a scene. Rejected: labelled buttons that post in the person's name. Approved by the user 2026-12-24.
4. **Done means tests pass and the user approves the screens.** Rejected: also requiring a live run in Claude; tests alone. Approved by the user 2026-12-24.
5. **The caption is real page text over the picture, not painted on the canvas.** Screen readers, wrapping and text scaling keep working. Rejected: painting the words, which is simpler to save but silent to assistive tools. Assumed first (the current view already promises this with `aria-live`); approved by the user 2026-12-24.
6. **Caption and buttons both sit on a painted dark bank at the bottom of the card.** One card with colours it controls in any theme, and the sky stays clear. Rejected: buttons under the card on the chat's background (colours cannot be controlled there); the caption in the sky (collides with the sun, the cemetery title and the corner buttons). Assumed first (the question put to the user said "one button below", which fits either reading); approved by the user 2026-12-24.
7. **The sky shows progress; there is no step counter or dots.** Assumed first (a counter makes a ceremony feel like a form); approved by the user 2026-12-24.
8. **The saved picture is a separate 1080 x 1350 card.** The screen's size depends on the device and its words are not on the canvas. Rejected: saving the canvas as it is. Assumed first (follows from decisions 1 and 5); approved by the user 2026-12-24.
9. **While input streams, the last item of a growing list is not painted.** It may be half written. Rejected: painting it and repainting as it changes, which flickers. Assumed first (a safety rule for untrusted, incomplete input); approved by the user 2026-12-24.
10. **No looping or background sound.** A loop is intrusive in a chat. Rejected: rain and wind ambience. Assumed first (the cautious default; easy to add later); approved by the user 2026-12-24.
11. **No change to the tools, their wording, the input shape or the saved state.** Claude's side and old chats keep working. Rejected: new input fields such as a colour theme. Assumed first (nothing in this design needs one); approved by the user 2026-12-24.
12. **A press finishes the running animation and then acts; it is never dropped.** Rejected: locking buttons during transitions. Assumed first (the tests already press faster than any animation); approved by the user 2026-12-24.
13. **Partial input is cleaned by a hand-written `clean` in the view, which repeats the limits of `funeral.js` and repairs instead of rejecting.** Partial input never passed the schema, and one bad value could otherwise stop the picture for good. Rejected: running the zod schema in the view, which would add the whole library to a 313 KB page and rejects incomplete input outright. Assumed first (a safety rule; test 8 holds the two copies of the limits together); approved by the user 2026-12-24.
14. **A cemetery's sky does not move: its `day` stays 0.** A cemetery has no steps to show progress through, and it keeps the sky it has today. Rejected: a later time of day for a sadder mood, which would change every existing cemetery's look. Approved by the user 2026-12-24.
15. **Live drawing is postponed; the first version has the other three parts.** Claude Desktop sent no partial input in either test run and gave the scene everything at once, 0.1 s after it started, so the code would never be seen there. Decisions 9 and 13 stay approved and apply when it is built. Rejected: building all of it for other chat apps, none of which was tried; building only the pulsing light, which would show for 0.1 s. Approved by the user 2026-12-24.

16. **The font is Almendra, in two weights, added from bytes in the page's script.** Chosen by the user from nine sets shown in the real scenes. The content policy in the MCP Apps spec blocks fonts from `data:` addresses, which is how Grenze was loaded, so a strict chat app showed Georgia. Rejected: keeping Grenze Gotisch and Grenze; Fraunces, which was recommended; Cinzel, whose capitals spoil names such as `Novel_draft_FINAL`. Approved by the user 2026-12-24.

## Open questions

None open. Both were settled by the test run of 2026-12-24 in Claude Desktop on Windows, one funeral and one cemetery:

- **Does the chat app send partial input for nested lists as they grow, and how often?** Claude Desktop sends none. Other chat apps were not tried; one that does send it is the reason to take up "While Claude is writing" again.
- **Does the chat's file saving accept the card?** Yes. A 1080 x 1350 picture of about 596 KB was saved whole, and a cancelled save was reported as not saved.

## Changes

- Change 1, 2026-12-24: initial design, approved by the user on 2026-12-24, with decisions 5 to 13 confirmed.
- Change 2, 2026-12-24: four fixes found while slicing: `wrap` takes a font (Interfaces); `day` is 0 in a cemetery and while waiting (Light, decision 14); cemetery stones may move closer when the chat limits the height (While Claude is writing); two changes in `main.js`, not one (Code line). Approved by the user on 2026-12-24.
- Change 3, 2026-12-24: a cemetery keeps today's sun, moon and stars (Light), because the table's first values contradicted decision 14. Found in slice 3. Approved by the user on 2026-12-24.
- Change 4, 2026-12-24: live drawing is postponed (decision 15) and both open questions are answered, after the test run in Claude Desktop. The parts it touched are marked postponed; the review set is 43 new screens and there are 9 new tests. Approved by the user on 2026-12-24.
- Change 5, 2026-12-24: built, and the review screens approved by the user. No decision changed. Written down from building it: `wrap` has a last argument for the captions (Interfaces).
- Change 6, 2026-12-24: no decision changed. Written down from the code: `light` has a last argument for a cemetery, `weather` takes `day`, and the title of a cemetery uses `wrap` (Interfaces); the size as built (Rules and limits); what "today" means (introduction).
- Change 7, 2026-12-24: the font is Almendra instead of Grenze Gotisch and Grenze (decision 16), and it loads under the strictest content policy. Approved by the user on 2026-12-24.
- Change 8, 2026-12-24: apps that can't show scenes get the funeral in words (Failure handling). Found by trying Codex and Claude Code in a terminal: both were told that the funeral was on screen, so the person never saw the eulogy. No decision changed.
