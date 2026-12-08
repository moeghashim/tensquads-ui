---
id: 008
title: The site shows the portrait motion
milestone: v0.13-brand-followups
category: site
priority: medium
files: ["apps/preview/src/**", "apps/preview/scripts/**", "e2e/**", "llms.txt"]
---

After task 007 (PLAN.md D56). Update the site pages that teach the SVG drawings and their motion.

## Acceptance criteria
- [ ] `/foundations/mascots/motion` documents the portrait motion from the approved comp: each state with its motion and timing, and the reduced-motion rule. It no longer documents the SVG part hooks, apart from one note that `SQUADMATE_PARTS` is deprecated.
- [ ] `/reference/mascot-states` shows every mascot in every state as a portrait with its badge.
- [ ] The states disclosure on the Mascots page, the home mascot hero and every other Squadmate on the site show portraits.
- [ ] The Markdown twins and `llms.txt` match the pages.
- [ ] `pnpm run check` passes. The smoke checks pass for `/`, `/foundations/mascots`, `/foundations/mascots/motion` and `/reference/mascot-states` in en and ar, light and dark, at 1440 and 390 px. The PR has screenshots of each.
