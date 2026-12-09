---
id: 003
title: HoursGrid
milestone: v0.14-onboarding-demo
category: library
priority: high
files: ["packages/ui/src/react/HoursGrid/**", "packages/ui/src/styles/hours-grid.css", "packages/ui/src/styles/styles.css", "packages/ui/src/react/index.ts", "packages/ui/src/openui/**", "apps/preview/src/**", "README.md", "llms.txt", "e2e/**"]
---

Build `HoursGrid` from PLAN.md D58. Each component follows PLAN.md §12 and AGENTS.md "Component completion": `X.tsx`, `X.openui.ts`, `X.test.tsx`, `X.md`, `X.fixture.en.txt`, `X.fixture.ar.txt`, a registry line, a component page under `/components/X`, and a line in `llms.txt` and the README table. The approved comp `apps/preview/.impeccable/mocks/onboarding-demo/` is the visual spec.

## Acceptance criteria
- [ ] Props: the hour columns (a start and end hour that may cross midnight, for example 11 to 03), rows (id, label, open spans), an optional highlighted row (the owner's plan) and an optional gap span that the grid marks (for example 01 to 03 with "0 open after 01:00").
- [ ] Open cells fill with the chart accent token; the highlighted row uses the strong tone; the gap columns are outlined as in the comp. Hours use `Intl` for the locale.
- [ ] It is a table with row and column headers, so a screen reader reads "Griddle & Co., 22:00, open". The gap has a text label, not colour only.
- [ ] RTL mirrors the columns. At 390 px the grid scrolls inline inside its frame and the page does not overflow.
- [ ] The OpenUI definition takes the hours, rows, highlight and gap.
- [ ] `pnpm run check` passes. Unit tests cover spans across midnight, the gap, the table semantics and RTL. The smoke checks pass for `/components/HoursGrid`.
