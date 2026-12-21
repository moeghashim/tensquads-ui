# Comp — stage handoff and travelling finding (D73)

These recordings are the spec for the two motions of v0.24: what moves, from where to where, and in which order.

They were recorded on the real onboarding template (main bf2feed8) in a headless browser at 1440 × 900, English, light theme. The script `mock.js` was added to the page and drew the motion on top of the real UI. Nothing was deployed.

## Files

| File | What it shows |
|---|---|
| `handoff-and-finding.mp4` | Real speed, 19.4 s. The live Market run: four findings travel, one for each search. Then the change to the Website stage with the handoff (at about 13.8 s). |
| `finding-slow.mp4` | One finding at one third of the speed: the chip arrives in the panel, a copy travels to the "Reviews read" tile, the number pops. |
| `handoff-slow.mp4` | The Market to Website handoff at one third of the speed. |
| `finding-steps.jpg` | Six frames of one finding, in reading order. |
| `handoff-steps.jpg` | Six frames of the handoff, in reading order. |
| `mock.js` | The script that drew the comp. It is not product code. It clones nodes with inline styles, finds elements by `data-slot`, and uses timers. Do not copy its structure. Read it for the order and the values only. |

To read one frame of a video: `ffmpeg -ss <seconds> -i handoff-slow.mp4 -frames:v 1 frame.png`.

## Stage handoff (`BuildStatus`)

The handoff plays when the running stage changes, for example from Market to Website.

Before the change: Machu is in the "Now" card. Angkor is in the first "Next" row ("Website").

After the change: Angkor is in the "Now" card. Machu is in a new "Done" row ("Market") under "Idea".

| Order | What happens | Comp value | Token to use |
|---|---|---|---|
| 1 | The portrait of the stage that was running travels from the "Now" card to the portrait place of its new row. It shrinks from 44 px to 30 px on the way. | 544 ms | `--ts-duration-spring-smooth`, the "smooth" preset of the internal layout helper |
| 2 | The portrait of the new running stage travels from the place of its old row into the "Now" card. It grows from 30 px to 44 px. | 544 ms, starts 140 ms after 1 | Same. The 140 ms delay is optional; both portraits may start together. |
| 3 | Rows that stay ("Idea", "Menu", "Launch") glide to their new places. | 544 ms | Same |
| 4 | The text of the new row rises 6 px and fades in when its portrait is more than half way. The row shows a light success tint that fades. | rise 700 ms from the start; tint 900 ms | Rise: the existing rise of the panel. Tint: `--ts-duration-spring-gentle`, `--ts-ease-basic` |
| 5 | The new scene and the footer rise 6 px and fade in when the portrait arrives in the "Now" card. | 780 ms from the start, visible from 45% | The existing rise of the panel, with a delay |

The title, the status line, the step text and the meter change as they do today.

The two portraits cross on the way. Each one stays fully visible for its whole path: nothing clips it, and it is painted above the scene and the rows.

In the comp each portrait lifts a little at the middle of its path (scale 1.08, 10 px up). This lift is optional. A straight move with the scale change is accepted.

The same motion runs backwards when the owner goes to an earlier stage.

**Reduced motion**: nothing travels and nothing scales. The portraits, the rows and the scene show at their final places with one fade (`--ts-duration-basic`, `--ts-ease-basic`).

## Travelling finding (onboarding template, Market stage)

One search ends as follows. Finding `i` fills stat tile `i` ("Competitors found", "Reviews read", "Menu items compared", "Hours windows checked").

| Order | What happens | Comp value | Token to use |
|---|---|---|---|
| 1 | The finding chip pops into "Found so far" in the panel, as it does today. The stat tile still shows "—". | 260 ms hold | Animation delay of `--ts-duration-enter` (the time of the chip's own pop). No timer in code. |
| 2 | A copy of the chip lifts off and travels in a straight line to the place of the number in its stat tile. The chip itself stays in the panel. | 544 ms | `--ts-duration-spring-smooth`, `--ts-ease-move` |
| 3 | The copy fades out at the tile. | about 150 ms | `--ts-duration-basic`, `--ts-ease-basic` |
| 4 | When the copy arrives, the tile shows its number. The number pops once: it grows from 0.86 to full size with a small overshoot. | 360 ms | `--ts-duration-enter`, `--ts-ease-pop` |
| 5 | The tile shows a soft success-colour edge that fades. | 620 ms | `--ts-duration-spring-gentle`, `--ts-ease-basic` |

The copy looks like the chip: the same tick, text, colours and size. In the comp it grows a little at the middle of the path (scale 1.06). This is optional.

The travel reads the real positions of the chip and the tile. In Arabic the panel is on the other side and the copy travels the other way with no extra code.

**No travel, and the number lands at once**, when:

- the owner asked for reduced motion;
- the rail is folded into the status strip (960 px and below), so no chip is on screen;
- the chip or the tile is not in the viewport;
- the browser has no Web Animations API (this is also the unit test environment).

With reduced motion the number fades in (`--ts-duration-basic`). Nothing scales.

## Colours

The comp uses the real UI, so every colour is already a token. The success tint and the success edge use the success tokens that the finding chip uses. Do not add a colour.
