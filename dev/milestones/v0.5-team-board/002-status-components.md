---
id: 002
title: Avatar, AvatarStack, Progress, Timeline and Toast
milestone: v0.5-team-board
category: component
priority: high
files: ["packages/ui/src/react/**", "packages/ui/src/styles/**", "packages/ui/src/openui/**", "packages/ui/src/index.ts", "apps/preview/**", "e2e/**", "llms.txt"]
---

Moe approved the comps on 2026-12-01 (`apps/preview/.impeccable/mocks/team-board/`). Decisions: on phones the run timeline opens as a bottom sheet when a run is tapped; AvatarStack shows a presence dot on every avatar. Starts after the comps are approved. Wrap UI SDK's Avatar, Progress, Timeline and Toast from their public entries. AvatarStack is built from Avatar.

## Acceptance criteria
- [ ] Avatar takes an image, a squadmate or initials, and an optional presence (online, away, offline). AvatarStack shows a set with an overflow count.
- [ ] Progress shows determinate and indeterminate progress. Timeline lists events with a tone and time. Toast shows short notices with an action and a timeout, announced to screen readers.
- [ ] Each new component meets PLAN.md §12: `X.tsx`, `X.openui.ts` (or a reason in `X.md`), `X.test.tsx`, `X.md`, English and Arabic fixtures, a registry line, an entry in `apps/preview/src/catalog-groups.ts` so it shows in the `/components` catalog, a preview page in both directions and themes, the D36 motion recipes with reduced motion, e2e for keyboard, RTL, overflow at 390 px and axe, and `llms.txt`. Where a component takes a UI Stacks idea, its `X.md` ends with a Credits line naming UI Stacks (MIT).
