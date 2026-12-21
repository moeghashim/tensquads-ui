---
id: 005
title: Squadmate choreography, Agent Ops handoff, and physical Workflow Canvas
milestone: v0.19-motion-craft
category: components
priority: high
files: ["packages/ui/src/react/**", "packages/ui/src/styles/**"]
---

Apply Motion Engine v2 to Pillar 3 (Squadmates & Agent Ops) and Pillar 4 (Physical Workflow Canvas) per PLAN.md D65.

## Scope
- Pillar 3: `Squadmate` state-transition anticipation/follow-through impulses on state change (keeping D56 small-size `<=24px` stillness and reduced-motion stop) + calm pointer-reactive tilt on featured/hero portraits; coordinated handoff motion on `StageTrack`, `AgentRun`, `RunWaterfall`, and `LiveRuns`.
- Pillar 4: `Canvas` spring-animated `tidyLayout` (`⌘⇧L`), magnetic port snapping + elastic connection wire during pointer connect, traveling execution pulses along active edges, and spring camera fit/zoom easing (mirrored in RTL).

## Acceptance criteria
- [x] Keyboard paths, screen reader announcements, RTL mirroring, and reduced-motion stops all pass.
- [x] Matching unit tests and Playwright specs (`canvas`, `agent-ops`, `squadmate`, `onboarding`) pass with zero flakiness.

## Verified (Fable, 2026-12-21)
- CI run 49153218033 on the merged head c36e7f17 passed `check`, the unit jobs and the full e2e plan. The plan includes the Canvas, Nodes builder, Squadmate, agent-ops and onboarding specs, and the locale and theme smoke specs (RTL and reduced motion).
- The audit checked the criteria. It did not test each scope item again by hand.
