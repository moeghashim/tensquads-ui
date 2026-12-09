---
id: 003
title: Larger portraits on the Mascots page
milestone: v0.13-brand-followups
category: site
priority: medium
files: ["apps/preview/src/**", "apps/preview/scripts/**", "e2e/**"]
---

PLAN.md D56, **Mascots page**. The page shows each v2 portrait in a 64 px box, so the art is hard to see.

## Acceptance criteria
- [ ] On `/foundations/mascots`, each portrait is 160 px wide, and its height follows the image ratio. It uses the same files: `srcSet` with the 320 px and 640 px WebP and `sizes="160px"`. `width` and `height` reserve the space, so nothing moves while it loads.
- [ ] The mascot entries lay out cleanly at 1440 px and 390 px, in English and Arabic, light and dark. There is no overflow and no clipped text. The name and role sit next to or under the portrait, as the width allows.
- [ ] Names, roles, places, palettes, alt text and the states disclosure do not change.
- [ ] The Markdown twin matches if it states the portrait size.
- [ ] `pnpm run check` passes. The smoke checks for `/foundations/mascots` and `e2e/design-reference.spec.ts` pass. The PR has screenshots at 1440 and 390 px, in en and ar, light and dark.
