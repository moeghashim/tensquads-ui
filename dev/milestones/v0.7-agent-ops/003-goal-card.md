---
id: 003
title: GoalCard
milestone: v0.7-agent-ops
category: component
priority: high
files: ["packages/ui/src/react/**", "packages/ui/src/styles/**", "packages/ui/src/openui/**", "packages/ui/src/index.ts", "apps/preview/**", "e2e/**", "llms.txt"]
---

Starts after the comps are approved.

## Acceptance criteria
- [ ] GoalCard as D42 describes: progress ring as a meter, sub-goals with drawn checks, next step with Run now and Skip (each shown only when its handler is set), blockers that fold away after `onResolve` settles.
- [ ] Each new component meets PLAN.md §12: `X.tsx`, `X.openui.ts` (or a reason in `X.md`), `X.test.tsx`, `X.md`, English and Arabic fixtures, a registry line, an entry in `apps/preview/src/catalog-groups.ts`, a preview page in both directions and themes, the D36 motion recipes with reduced motion, e2e for keyboard, RTL, overflow at 390 px and axe, and `llms.txt`. Its `X.md` ends with a Credits line naming UI Stacks (MIT; idea only, no code copied). `npm run verify` passes.
