# Approved comp — build status panel and work scenes (D70)

Moe approved these recordings on 2026-12-21 ("This is good"). They are the spec for the look and the motion of v0.23.

The comp was drawn on the live `tensquads.com/interview` page in a headless browser. Nothing was deployed. That page uses fixed colours, so the comp shows hex values. The build uses Agent-UI tokens only (see "Colours").

## Files

| File | What it shows |
|---|---|
| `market-full.mp4` | Whole screen at the Market stage, 14.5 s, 30 frames a second. |
| `market-panel.mp4` | The right panel at the Market stage, close up. |
| `website-full.mp4` | Whole screen at the Website stage. The work view scrolls to the section in work. |
| `website-panel.mp4` | The right panel at the Website stage, close up. |
| `market-05s.jpg`, `market-done.jpg` | Stills at 5.6 s and 13.9 s. |
| `website-02s.jpg`, `website-05s.jpg`, `website-08s.jpg`, `website-done.jpg` | Stills at 2.0 s, 5.6 s, 8.4 s and 13.9 s. |
| `market-panel-steps.jpg`, `website-panel-steps.jpg` | Six panel frames in a row. They show one search and one section from start to end. |
| `mock.mjs` | The script that drew the comp. It holds every size, position, time and easing value. It is not product code. Do not copy its structure: it sets inline styles frame by frame. |

To read one frame of a video: `ffmpeg -ss <seconds> -i market-panel.mp4 -frames:v 1 frame.png`.

## Layout of the panel

The panel is the inline-end rail (about 390 px wide at a 1440 px viewport, 310 px minimum). From the top:

1. Heading "Build status" and "Step n of m".
2. Stage meter: one segment for each stage. Done stages are full. The running stage fills with its progress.
3. "Now" card: the working squadmate at 44 px, a title, a status line, a progress bar, then one work scene, then an optional footer row.
4. "Done" list: one row for each finished stage (squadmate at 30 px with the done badge, name, one result line).
5. "Next" list: one row for each waiting stage (dimmed squadmate, name, one line).

The panel has no text box and no buttons. The owner talks to Petra only on the inline-start side.

## Market scene (`SearchActivity`)

- Search line: search icon, the query, a caret while it types, and the count of sources read.
- Field: a centre hub and up to eight source pills in fixed places round it. Small dots stand between them.
- Status line: a live dot and one sentence ("Reading · Reviews", "Found · 657 reviews").
- Findings row under the scene: one chip for each finding.

One search runs as follows (times from the start of the search, see `mock.mjs`):

| Time | What happens | Duration and easing |
|---|---|---|
| 0 s | The query types in. | 0.75 s, linear by letter |
| 0.75 s | A ring grows from the hub. Small dots flash as it passes. | 1.1 s, `ease-enter` |
| 0.85 s, 1.15 s | A line draws from the hub to each source of this search. | 0.35 s, `ease-enter` |
| 1.15 s, 1.45 s | The source goes to "reading" (info colours, pulsing dot). | 0.18 s fade |
| 1.25 s to 2.5 s | Dots travel from the source back to the hub, two for each source. The hub beats when one arrives. | 0.45 s each, `ease-move` |
| 2.25 s, 2.55 s | The source goes to "done" (success colours, drawn tick). Its line turns to a quiet grey. The source count rolls to the new value. | tick 0.32 s `ease-enter`; count 0.45 s `ease-move` |
| 2.7 s | The finding chip pops in. The matching number in the work view finishes its count. | 0.32 s, `ease-pop` |

The comp runs four searches, 3.25 s apart. In the product the host sends these events; no timer inside the component moves a source or the progress.

## Website scene (`SiteBuildMap`)

- A small browser bar with the site address.
- A page map: a navigation row, then one slot for each section.
- A status line and one chip for each section.

One section builds as follows (times from the start of the section):

| Time | What happens | Duration and easing |
|---|---|---|
| before | The slot is a dashed outline with the section name in it. | — |
| 0 s | The outline takes the info colour. The name fades out. | 0.2 s |
| 0.3 s on | Parts drop in as placeholders, one after the other (move 7 px, scale from 0.88). A light moves across the slot. | 0.34 s each, `ease-enter`; step at most 0.2 s; light period 1.15 s |
| 2.05 s on | Each part takes its final colour. | 0.3 s, `ease-move` |
| 2.8 s | The outline becomes a quiet solid line. The chip of the section turns to success colours with a drawn tick. | 0.28 s; tick 0.34 s `ease-enter` |

Part layouts in the comp (inner width 300 px): hero slot 54 px high (two headline bars, a button, an image block), grid slot 42 px (a title bar and four tiles), row slot 28 px (an icon block, two lines, a button), map slot 28 px (a map block, two lines, a pill). Exact boxes are the `P` list in `mock.mjs`.

## Work view (inline-start side)

- Market: the research feed (`ActivityFeed`) and the stat tiles follow the same events. A step is queued, then running, then done. Its count is hidden until the first source of that search is read, then it counts up. A stat tile shows a placeholder until its value lands.
- Website (`WebsiteBuildFrame`): a waiting section is a dashed outline with its tag dimmed and placeholders for the title, the body and the content block. The section in work has the info outline and the "Building" label. Its title rises in at 0.9 s, its body at 1.25 s, and its content appears from the top down from 1.45 s for 1.2 s (`ease-move`). The view scrolls to each new section 0.3 s before it starts (0.75 s, `ease-move`).
- A Petra bar is docked under the work view: Petra at 30 px, her latest line, two suggestion chips and one input "Ask Petra".

## Panel motion

- Only the working squadmate moves (the library `running` state). All other portraits are still (D33).
- The title and the status line rise 6 px and fade in when their text changes (0.26 s, `ease-enter`).
- The progress bar and the meter segment move with `ease-move` (0.5 s) when work lands. A light travels along the bar every 1.6 s while a stage runs.
- When the stage is done, every loop stops and the title changes ("Machu finished the market check").

## Reduced motion

With `prefers-reduced-motion` or `[data-ts-motion-reduced]`: no ring, no travelling dots, no moving light, no typing, no drop, no top-down reveal and no smooth scroll. State changes fade. Text and counts show their final value at once. Every state stays readable from words and icons.

## Colours

| Comp | Build |
|---|---|
| Blue outline, blue text, pale blue fill (reading, building) | the `--ts-info-*` tokens |
| Green text, pale green fill, tick (done, findings) | the `--ts-success-*` tokens |
| Near-black bars, hub, filled meter | `--ts-primary-solid` |
| Grey lines, dots, waiting outlines | `--ts-border-subtle`, `--ts-border-strong` |
| Card and sheet fills | `--ts-surface`, `--ts-surface-secondary`, `--ts-canvas` |
| Dark green tiles in the page map | the neutral placeholder tokens; do not add a brand colour |

Every colour has a word or an icon beside it. The comp is light theme only; the build must also pass in dark.

## Not approved yet

These ideas were offered to Moe on 2026-12-21. Do not build them until a task names them: a handoff animation between stages, a finding that travels from the panel to the work view, real source names, a 3D squadmate in the Now card, and richer effects in the work view (typed headline, dealt menu items, map pins that drop).
