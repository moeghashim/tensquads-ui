---
id: 004
title: The doorway logo on the site and in the template
milestone: v0.31-line-chart
category: site
priority: medium
files: ["apps/preview/**", "templates/**", "packages/ui/**", "scripts/**", "e2e/**", "README.md", "DESIGN.md"]
---

PLAN.md D85. The files in `design/logo/` are the doorway already (task 003). The colours and the file names do not change.

- [ ] Every place that draws or names the Signal logo shows the doorway: the Foundations logo page and its text in both languages, `apps/preview/src/copy/`, `scripts/documentation-sections.json`, the onboarding template (`templates/onboarding/TopBar.tsx` holds an inline mark) and its published copies, README.md and DESIGN.md.
- [ ] The inline mark in the template uses the paths of `design/logo/logo.svg` and `logo-dark.svg`.
- [ ] Reserved sizes use the new ratio of the lockup, 492 × 112. The header does not shift while it loads and does not overflow at 320 px.
- [ ] The Foundations text says what the mark is and that the arch and the letters stand on one line. The text says the favicon is a simpler drawing.
- [ ] Do not change `apps/preview/.impeccable/**`: these are records of old comps. Do not change a decision in PLAN.md.
- [ ] A search for "Signal" (the logo), "coral figure" with "ring", and `M18 56 Q18 48` finds nothing outside `design/`, `dev/`, PLAN.md and the old comps.
- [ ] `e2e/design-reference.spec.ts` names the doorway lockup. Run it, the smoke routes for the pages changed and `pnpm run check`.
- [ ] Screenshots for review: the header and footer at 1440 and 390 px, English light and Arabic dark; the logo page; the onboarding template top bar.
