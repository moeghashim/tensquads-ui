---
id: 006
title: Sync the portrait avatar crops
milestone: v0.13-brand-followups
category: design-system
priority: high
files: ["design/**", "scripts/sync-design.mjs", "scripts/design-check.mjs", "scripts/fixtures/**"]
---

After Moe approves task 005 (PLAN.md D56). First, a tensquads-design-system PR builds the WebP crops from the PNG masters with the `bust` and `full` boxes in the approved comp's `portrait-crops.json`, at 1× and 2× for each size step. The bust crops carry no tile; the library draws the round tile. Opus briefs that PR. Then this task syncs the crops, in its own PR.

## Acceptance criteria
- [ ] `scripts/sync-design.mjs` also syncs the crop files that the design-system PR adds under `mascots/portraits/`. It still does not sync the PNG masters.
- [ ] `pnpm run design:sync -- <full SHA>` syncs `design/`, and `pnpm run design:check` passes. `design/` is not edited by hand.
- [ ] Only the new crop files, the crop data in `mascots/mascots.json`, `ATTRIBUTION.md` and `MANIFEST.json` change. The PR lists every added file with its size.
- [ ] `pnpm run check` passes.
