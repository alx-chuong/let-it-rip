# A proper goodbye: streaming and saving in Claude Desktop

Finding of slice 1. Tested by the user on 2026-12-24 in Claude Desktop on Windows, which names itself "Claude 1.0.0" to the scene. The test build (branch `streaming-check`) counted what the app sent.

## Answers

- **Does it stream nested lists, and how often?** No. Neither run received any partial input. The scene got the whole input and the result together, 0.1 s after it started.
- **Does saving accept the card?** Yes. A 1080 x 1350 PNG of about 596 KB was saved whole, and a cancelled save was reported as not saved.

## Numbers

| | Funeral (asked for with a drawing) | Cemetery (asked for with 10 products) |
|---|---|---|
| Partial inputs | 0 | 0 |
| Longest `drawing.shapes`, `mourners`, `graves` in a partial input | 0, 0, 0 | 0, 0, 0 |
| Whole input, result | 0.1 s, 0.1 s | 0.1 s, 0.1 s |
| App can save files | yes | yes |
| Save 1 | 595 KB, accepted, 3.2 s | not tried |
| Save 2 | 596 KB, accepted, 3.1 s | not tried |
| Save 3 (cancelled) | 596 KB, refused, 1.0 s | not tried |

The user watched the cemetery run and saw everything appear at once.

## Limits

- One run of each, in one app. Other chat apps, claude.ai in a browser and Claude Code were not tried, and may send partial input.
- The counts restart if the scene is loaded again. The cemetery run was asked for with the chat kept open, to rule that out.
- The test build does count partial input when an app sends it: its own test sends four and finds four.
