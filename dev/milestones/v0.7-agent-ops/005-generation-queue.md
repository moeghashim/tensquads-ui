---
id: 005
title: GenerationQueue
milestone: v0.7-agent-ops
category: component
priority: medium
files: ["packages/ui/src/react/**", "packages/ui/src/styles/**", "packages/ui/src/openui/**", "packages/ui/src/index.ts", "apps/preview/**", "e2e/**", "llms.txt"]
---

Starts after the comps are approved.

## Acceptance criteria
- [ ] GenerationQueue as D42 describes: image, video and audio tiles in their live states, a type filter with counts, cancel, retry and open; a polite live region counts what is generating, queued and failed.
- [ ] Each new component meets PLAN.md §12: `X.tsx`, `X.openui.ts` (or a reason in `X.md`), `X.test.tsx`, `X.md`, English and Arabic fixtures, a registry line, an entry in `apps/preview/src/catalog-groups.ts`, a preview page in both directions and themes, the D36 motion recipes with reduced motion, e2e for keyboard, RTL, overflow at 390 px and axe, and `llms.txt`. Its `X.md` ends with a Credits line naming UI Stacks (MIT; idea only, no code copied). `npm run verify` passes.
