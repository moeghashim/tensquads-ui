---
id: 007
title: RunWaterfall
milestone: v0.5-team-board
category: component
priority: high
files: ["packages/ui/src/react/**", "packages/ui/src/styles/**", "packages/ui/src/openui/**", "packages/ui/src/index.ts", "templates/**", "apps/preview/**", "e2e/**", "llms.txt"]
---

Moe approved the comps on 2026-12-01 (`apps/preview/.impeccable/mocks/run-waterfall/`). Decisions: on phones the steps show as a stacked list with the detail in a bottom sheet; lanes are neutral and colour shows state only (running, paused, failed); the step detail opens inside the card when there is room and as a side sheet from the inline end in the narrow Team board pane. Starts after task 006 is approved and task 002 merges (it uses Avatar and Progress). The approved comp is the spec.

## Acceptance criteria
- [ ] RunWaterfall as D41 describes: header and summary tiles, one lane per squadmate, steps on a time axis, nesting with fold and unfold, dashed growing running steps, the now playhead, and a detail panel for the selected step.
- [ ] Controlled and uncontrolled selection; the host supplies steps and `now`. Built on `@ui-sdk/core` primitives (UI SDK ships no waterfall).
- [ ] Keyboard, screen-reader text, RTL mirroring and reduced motion as D41 says. An OpenUI definition.
- [ ] Each new component meets PLAN.md §12, uses the D36 recipes, has an entry in the `/components` catalog, and its `X.md` ends with a Credits line naming UI Stacks (MIT; idea only). `npm run verify` passes.
