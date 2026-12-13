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
- [ ] Keyboard paths, screen reader announcements, RTL mirroring, and reduced-motion stops all pass.
- [ ] Matching unit tests and Playwright specs (`canvas`, `agent-ops`, `squadmate`, `onboarding`) pass with zero flakiness.
