---
id: 006
title: Interactive Motion Lab and docs
milestone: v0.19-motion-craft
category: docs
priority: medium
files: ["apps/preview/src/**", "packages/ui/src/react/*/*.md", "llms.txt"]
---

Upgrade `/foundations/motion` on the preview site into an interactive Motion Lab (Pillar 5 of D65) with live spring curves, speed scrubber (`1× / 0.5× / 0.25×`), reduced-motion toggle, and interactive demos for the new recipes in English and Arabic, light and dark. Rebuild `llms.txt` and update component docs where motion behavior changed.

## Acceptance criteria
- [x] `/foundations/motion` works in EN/AR and light/dark with zero mobile overflow at 390 px and zero axe violations.
- [x] `pnpm run docs:check` and `pnpm run check` pass.

## Verified (Fable, 2026-12-21)
- `/foundations/motion` is in the locale and theme smoke routes (`/foundations/<name>`): English and Arabic, light and dark, axe and overflow checks.
- `e2e/motion-recipes.spec.ts` covers the Motion Lab (spring compare, speed, reduced motion, streamed replies, squadmates and overlays).
- CI run 49153218033 on the merged head c36e7f17 passed `check`, the unit jobs and the full e2e plan. `check` includes `docs:check`.
