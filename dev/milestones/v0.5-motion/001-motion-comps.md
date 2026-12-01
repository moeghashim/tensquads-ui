---
id: 001
title: Motion comps
milestone: v0.5-motion
category: design
priority: high
owner: Opus
files: ["apps/preview/.impeccable/mocks/**"]
---

Opus designs, Moe approves (D36). A generator script builds the comps like the earlier ones, in light and dark, English and Arabic. Motion comps run in the browser, so each recipe also has a reduced-motion version on the same page.

## Acceptance criteria
- [x] `apps/preview/.impeccable/mocks/motion/`: one page that plays each D36 recipe on our real components: press, icon swap, enter and exit, sliding indicator, reorder, drawn marks, rolling digits (Latin and Arabic-Indic), reveal once in view, content resolve.
- [x] Each recipe names its duration, easing and stagger as token names, including the three proposed tokens (`ease-pop`, `duration-press`, `stagger`) with proposed values.
- [x] A reduced-motion toggle on the page shows the fade-only version of each recipe.
- [x] Moe approves (2026-12-01). The approval date goes in tasks 002 to 004.
