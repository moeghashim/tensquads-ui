---
id: 003
title: Chart data colour
milestone: v0.8-site-polish
category: component
priority: high
files: ["packages/ui/src/react/**", "packages/ui/src/styles/**", "apps/preview/**", "e2e/**", "llms.txt"]
---

Build the approved comp `apps/preview/.impeccable/mocks/dashboard-colour/`, Option A (D43).

## Acceptance criteria
- [ ] BarChart, Bars, StatTile sparklines and Distribution use the purple data accent (D43) in light and dark. A comparison series uses the tint and edge. Green and red stay only for the direction of a change.
- [ ] A chart with more than one series shows a legend. Bars show their value on hover and on keyboard focus.
- [ ] The last bar is never clipped and every day label shows. StatTiles in a row have equal heights; a long label takes two lines at most and a delta never wraps.
- [ ] The store owner and admin dashboards use the new colours. Component docs and fixtures are updated.
- [ ] Both locales and both themes; RTL mirrors; keyboard and focus behaviour as the comp shows; no overflow at 390 px; axe passes; tokens and logical properties only; D36 motion with reduced motion. `npm run verify` passes.
