---
id: 016
title: Fixes from the website's use of HoursGrid and WebsiteBuildFrame
milestone: v0.15-agent-followable
category: library
priority: medium
files: ["packages/ui/src/react/HoursGrid/**", "packages/ui/src/react/WebsiteBuildFrame/**", "packages/ui/src/styles/hours-grid.css", "packages/ui/src/styles/website-build-frame.css", "llms.txt", "e2e/**"]
---

PLAN.md D61. The tensquads website adopted v0.14 on 2026-12-09 (website commit `875219a`). It uses `HoursGrid` and `WebsiteBuildFrame` directly in React and reported three problems. Each one made an agent work around the library or guess.

## Acceptance criteria

### HoursGrid shows the gap on narrow screens
- [ ] When the grid scrolls sideways and has a `gap`, it scrolls the gap's first column into view when it mounts. It uses the logical scroll direction, so this works right to left too. A `scrollToGap` prop (default `true`) turns it off. It does not move the page's own scroll or steal focus, and it runs once on mount, not on every render.
- [ ] Today, at a 390 px viewport, only about 3 hour columns are visible, so the gap is usually off screen. A unit test checks that `scrollLeft` (or the RTL equivalent) puts the gap column in view when the frame is narrower than the grid. An e2e check on `/components/HoursGrid` at 390 px asserts that the gap badge is visible without scrolling.

### HoursGrid accepts `end: 24`
- [ ] Span and gap endpoints accept `24` as midnight at the end of the day. `{ start: 18, end: 24 }` is the same as `{ start: 18, end: 0 }`. `start: 24` stays invalid. `endHour` already accepts 24; keep it.
- [ ] `HoursGrid.md` documents both ways to write midnight. The OpenUI schema accepts `24` too. Unit tests cover `end: 24` and `end: 0` with the same result.

### WebsiteBuildFrame step labels
- [ ] When a section's `stepLabel` (or its `title` fallback) is the same as its `tag`, the step list shows the tag line only once.
- [ ] `WebsiteBuildFrame.md` explains what `stepLabel`, `title` and `tag` are each for, with one example of a good step label.

### General
- [ ] `pnpm run check` passes. The smoke checks pass for `/components/HoursGrid` and `/components/WebsiteBuildFrame`, and so do the onboarding template specs.
