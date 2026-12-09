---
id: 009
title: Arabic numbers with separators keep their digit order while they roll
milestone: v0.15-agent-followable
category: library
priority: high
files: ["packages/ui/src/react/RollingNumber/**", "packages/ui/src/react/StatTile/**", "packages/ui/src/motion/**", "packages/ui/src/styles/**", "templates/onboarding/**", "e2e/**"]
---

The fresh-agent test found this on the live gallery. In Arabic, the onboarding "Late-night gap" tile shows the time as ٠٠:٠١ instead of ٠١:٠٠. The two digit groups of the rolling-number animation come out in reverse order. The test confirmed this from the digit positions. Find the component that renders the tile's value (the D36 rolling-digits primitive behind `RollingNumber` and the animated `StatTile` values) and fix the cause.

## Acceptance criteria
- [ ] In right-to-left text, a rolled value with separators (a time such as 01:00, a range, a currency amount, a percent, a number with group separators) shows its groups in the same order as the static `Intl` string for that locale, during the roll and after it.
- [ ] A unit test renders each of those value kinds in `ar` and `en` and compares the visible text with `Intl` output. It runs once with motion and once under reduced motion.
- [ ] The screen-reader text still announces the full formatted value once.
- [ ] `pnpm run check` passes. The smoke checks pass for `/components/RollingNumber`, `/components/StatTile` and `/templates/onboarding?locale=ar`.
