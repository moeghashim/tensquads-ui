---
id: 006
title: Canvas flow motion
milestone: v0.7-agent-ops
category: component
priority: medium
files: ["packages/ui/src/react/**", "packages/ui/src/styles/**", "packages/ui/src/openui/**", "packages/ui/src/index.ts", "apps/preview/**", "e2e/**", "llms.txt", "apps/preview/src/routes/nodes*"]
---

Moe approved the comps on 2026-12-01 (`apps/preview/.impeccable/mocks/agent-ops/`). Decisions: running and writing-now states use the info (blue) colour everywhere; on phones the canvas flow shows as a vertical step summary; the GoalCard ring uses the primary ink while in progress and turns success at 100%. Starts after the comps are approved. Updates the D30 Canvas and Node; no new public component.

## Acceptance criteria
- [ ] Selecting a node highlights its whole path (upstream and what it calls); other nodes stay neutral.
- [ ] Busy edges carry travelling dots, their number from host-supplied calls per minute; `paused` and reduced motion stop them. Nodes waiting on a person show Needs you.
- [ ] Works in RTL (flow mirrors), from the keyboard, and on the Nodes demo page. Existing Canvas output does not change when the new props are not set. `npm run verify` passes.
