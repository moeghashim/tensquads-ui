---
id: 005
title: Portrait squadmate comps
milestone: v0.13-brand-followups
category: design
priority: high
files: ["apps/preview/.impeccable/mocks/portrait-avatars/**", "apps/preview/.impeccable/mocks/README.md"]
---

PLAN.md D56. Design how the v2 portraits work as avatars and in motion, before any build. Moe approves the comp. The approved comp is the spec for tasks 006, 007 and 008.

Inputs: the synced portraits `design/mascots/portraits/web/<slug>-320.webp` and `-640.webp` (13 mascots, clear background); the current badge shapes and colours in `packages/ui/src/squadmates/draw.ts`; the motion comp `apps/preview/.impeccable/mocks/mascot-motion/` (energy and timing per state, D33); the states `idle` and `AGENT_LOOP_STATES` with their labels.

## Acceptance criteria
- [ ] One generator (`portrait-avatars.mjs`) writes static HTML comps. They use tokens and logical properties only, embed IBM Plex Sans, and load the portraits by relative path.
- [ ] **Crops**: for each of the 13 mascots, a head crop (sizes under 64 px) and a whole-mascot frame (64 px and up), shown at 20, 24, 32, 40, 48, 64, 96 and 160 px. The comp makes the crops with CSS. The generator records each crop as a box on the PNG master (x, y, width and height in master pixels) in one JSON file, so task 006 can build the WebP crops from it.
- [ ] **Small sizes**: Option A is the cut-out portrait with no tile. Option B is the portrait clipped to a round tile in `--ts-surface-secondary`. Show both at every size, on light and dark surfaces.
- [ ] **Badges**: every state, with today's badge shapes and colours, placed on the portrait at each size. At 24 px and below the badge stays legible.
- [ ] **Motion**: one CSS animation per state that moves the whole portrait (for example a bob, a lean, a droop or a pop) and its badge. Follow the D33 energy rules as D56 keeps them. A toggle shows reduced motion, where nothing moves.
- [ ] **In context**: Sidebar rows, an AvatarStack, a RecordTable agent header, a RunWaterfall step list with one running step, an ApprovalCard and the chat thinking row, at desktop and 390 px, in en and ar, light and dark.
- [ ] The comps README lists the files and the open choice (A or B).
- [ ] The PR has screenshots of each comp page. Nothing outside the files above changes.
