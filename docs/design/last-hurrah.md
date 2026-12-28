# The Last Hurrah

Status: built
Code: apps/goodbye/app.js, funeral.js, view/main.js, view/scene.js and view/party.js, view/hurrah.js, view/band.js and view/launch.js

## Assumptions

The chat chooses the tool from the request. A host can offer a picture download. The preview uses fictional samples. Existing funeral and cemetery contracts in [the staged ceremony](goodbye-view.md) still apply to those scenes.

## Choosing a send-off (built)

Ask for a happy send-off, a rooftop party or The Last Hurrah to use last_hurrah. An explicit burial or funeral selects hold_funeral. Collections of graves use open_cemetery. The new tool is read-only and for things and milestones only. No real people, network requests from the scene, remembered progress or completion message.

## Party contract (built)

Party accepts trimmed name (1–48 UTF-16 units), toasts (2–6 strings of 1–180 units each) and finale (1–90 units). Endpoints are inclusive. Outside any range the server rejects the call. Correct the input and retry. Chat writes the words from known details. For New Year use the outgoing year as name and welcome the next year in finale. No calendar or wall clock is consulted.

Optional drawing uses the same 1–40 shape contract as the funeral, ahead of look. Optional guests contains 2–4 objects with look and label (1–24 trimmed units). Older calls without them get a document and two stock guests. Optional entrance, toast and boarding accept 1–100 units each, delay and reply 1–90 each, stamp 1–36. Invalid values fail the tool call. Guest lines follow seating order and wrap. The MC introduces the passenger, the passenger objects at ignition and the crew gets the last word.

Scene hosts get scene = party and the fields above. main.js can also recognize toasts from complete input when the host omits structured content. partyText includes every toast, countdown and cheer for text-only hosts. Invalid party content shows a retry prompt. Cancellation leaves no saved state.

## Rooftop (built)

Use a photo before opening the curtain. Only the latest successful selection replaces the drawing. The image stays in the scene unless the person requests an export. Opening waits during decode. An unreadable image shows a retry message and restores opening.

Pull the cord, tap or drag the microphone between lines and bring the glasses together. The crew reacts as the passenger takes the stage. Decorate the rocket, then cycle among 3 bags. The fourth choice wraps to the first. Drag the passenger into the window or use All aboard. Abandoning a drag resets it. Count down from 3 and tap or trace the fuse. Each gesture has a native button alternative.

Ignition takes 1.8 seconds. The engine stalls for 2.6 seconds before a guest kicks it. Launch lasts 2.4 seconds. Skip launch jumps to the 6-second fireworks show. See finale skips to the punchline. Tap the sky during either to place extra bursts and confetti. Make poster freezes the celebration with the decorated rocket in flight. Replay clears decorations and cargo selection. The intended 45–75 seconds includes reading and gestures. Reduced motion shows settled poses. Focus and full screen follow the shared card.

## Music (built)

An original march in D at 120 beats per minute combines the existing music box with bass, offbeat chords, reed, percussion and synthesized effects. Each cue fades the preceding group. The scene clock drives an 80 ms lookahead. Notes over 160 ms late are dropped. Mute silences output and skips due notes. Unmuting resumes the remaining phrase. Sound failure leaves the visual journey usable.

## Keepsake (built)

Keep the newest 12 stickers and 20 user bursts, replacing the oldest on each further addition. The poster carries the chosen bag, four or fewer guests, passenger, decorations, farewell and comic stamp. Save the picture appears with host support or in a stand-alone local file preview. It exports a 1080 × 1350 PNG of the finished party even during the animation. Repeated presses while pending are ignored. A rejection or cancellation shows Not saved and allows retry. If the host lost its response, check downloads before retrying to avoid duplicates.

## Local acceptance (built)

Check an animated weekly meeting, a year, a habit, a beta, a legacy party without guest fields, and a funeral through its headstone. Check gesture boarding, sound resumption, automatic flight and the reduced-motion skip path. Exercise tool discovery, invalid input, text fallback, keyboard, replay, save dimensions and long lettering in the server, browser and view tests. Live host verification is separate.

## Decisions

1. Reusable rooftop party over a themed burial so happy endings have their own ritual. Approved 2026-12-27.
2. Separate tool over a funeral mood field to preserve existing callers. Approved 2026-12-27.
3. Interactive countdown, sound, replay, fallback and picture over a minimal scene so the user leads the finale and keeps a souvenir. Approved 2026-12-27.
4. Keep local, things-only boundaries over personal farewells to preserve scope. Approved 2026-12-27.
5. Local checks and visual review over a mandatory live walkthrough for local acceptance. Approved 2026-12-27.

6. Stage a roast, toast and ceremonial rocket launch with a cue-driven score and souvenir rather than a short countdown. The passenger and witnesses make each send-off personal. Approved 2026-12-27.

7. Give the party its own physical comedy, four-person cast, customizable launch, local photos, orchestrated cues and souvenir so the user shapes the ending. Approved 2026-12-27.

## Open questions

None.

## Changes

Change 1, 2026-12-27. User approved the five choices and requested implementation.

Change 2, 2026-12-27. User approved the full rocket ceremony, humor, music and expanded examples. Updated Party contract, Rooftop, Music, Keepsake and Local acceptance.

Change 3, 2026-12-27. User approved all seven parity recommendations. Updated Party contract, Rooftop, Music and Keepsake.
