---
id: 003
title: AgentRun and message attribution
milestone: v0.5-team-board
category: component
priority: high
files: ["packages/ui/src/react/**", "packages/ui/src/styles/**", "packages/ui/src/openui/**", "packages/ui/src/index.ts", "apps/preview/**", "e2e/**", "llms.txt"]
---

Moe approved the comps on 2026-12-01 (`apps/preview/.impeccable/mocks/team-board/`). Decisions: on phones the run timeline opens as a bottom sheet when a run is tapped; AvatarStack shows a presence dot on every avatar. Starts after task 002.

## Acceptance criteria
- [ ] AgentRun shows an agent's steps, elapsed time and state (working, paused, done, failed), with an optional action. Steps tick off with the drawn-mark recipe.
- [ ] Chat messages can show who invoked an agent ("Pisa via Moe") and can carry an AgentRun. Existing Chat output does not change when these are not set.
- [ ] AgentRun has an OpenUI definition so an agent can stream it.
- [ ] Each new component meets PLAN.md §12: `X.tsx`, `X.openui.ts` (or a reason in `X.md`), `X.test.tsx`, `X.md`, English and Arabic fixtures, a registry line, an entry in `apps/preview/src/catalog-groups.ts` so it shows in the `/components` catalog, a preview page in both directions and themes, the D36 motion recipes with reduced motion, e2e for keyboard, RTL, overflow at 390 px and axe, and `llms.txt`. Where a component takes a UI Stacks idea, its `X.md` ends with a Credits line naming UI Stacks (MIT).
