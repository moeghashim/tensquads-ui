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
- [ ] `/foundations/motion` works in EN/AR and light/dark with zero mobile overflow at 390 px and zero axe violations.
- [ ] `pnpm run docs:check` and `pnpm run check` pass.
