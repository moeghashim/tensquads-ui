# v0.29-area-map

PLAN.md D81. Moe, 2026-12-25: "We need to give the agent the opportunity to draw a map. ... It will be a map of local competition for example". After the plan and the live example: "Yes, let's use it".

The comp is `comp/shots/` with its source in `comp/comp.jsx` and `comp/comp.css`. The source is a sketch. Take the look, the copy and the motion from it, not its structure. When this text and the comp disagree, this text wins. When both are silent, stop and report `BLOCKED`.

## The idea

The agent decides what goes on the map. The library draws it on real streets. The agent never sends a coordinate, a street or an address.

| Who | Does |
|---|---|
| Host app | Keeps the places and their coordinates from research, and gives them to the map |
| Agent | Names places by id, and asks for a distance, a highlight or the gap |
| `AreaMap` | Finds the coordinates, draws pins, ring and gap, and shows the streets |

## Rules of the design

- Pins, ring, gap and labels are ours: HTML and SVG over the map, in our tokens. MapLibre draws only the streets.
- The map is useful without the streets. On the server, before MapLibre loads, without WebGL or without a network, the same pins, ring and gap show on a plain ground, in the same positions.
- A map never mirrors. In Arabic, east stays on the right. Only the controls and the text follow the direction.
- Page scroll is never trapped. A wheel scrolls the page. On touch, one finger scrolls the page and two fingers move the map.
- The credit of the map data is always visible.
- Colour is never the only sign. A dimmed or selected pin also says so in its accessible name or state.
- Sample places are fictional and are labelled as samples.

## Not in scope

- The TenSquads app, its agent tools and its research (needs its own yes from Moe).
- Our own copy of the street data on Cloudflare. The library has the prop for it. The copy is a later decision of Moe.
- Routes, directions, search, clustering, rotation, 3D and drawing by hand.

## Shared rules for every task

- Read AGENTS.md, PLAN.md (§7, §8, §11, §12, D8, D15, D18, D20, D29, D39, D43, D47, D49, D51, D61, D63, D66, D74 and D81 in full), DESIGN.md sections 1 to 4.4, this README and the task file.
- The builder is Claude Sonnet 5.6 at medium effort (D74). Work only in the worktree that the orchestrator gives you (D39).
- Do not push and do not run `no-mistakes`. Sign off every commit. Do not amend or rebase.
- Never edit PLAN.md, AGENTS.md, `dev/**`, `design/**`, `.claude/**` or `.agents/skills/ui-sdk/**`.
- The only new dependency is `maplibre-gl` at the exact version 6.23.1. The only new public API is in task 002.
- Tokens only, logical CSS properties, English and Arabic, light and dark. Tests follow D47 and D49. No pixel baselines (D20).
- No test, build or CI job requests a map server. Tests answer map requests from a small local fixture.

## Order

002 first. 003 starts when the props of 002 are in its branch. 005 comes from the test with a fresh agent and is independent of 003. 004 (orchestrator) accepts, last.
