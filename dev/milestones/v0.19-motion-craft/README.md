# v0.19 — Motion craft (D65)

Upgrade `tensquads-ui` from basic cubic-bezier CSS transitions to a zero-dependency **Motion Engine v2** with mathematically generated CSS `linear()` springs, an internal RK4 physics/gesture solver, `ResizeObserver` auto-height morphing, shared-element FLIP continuity, and choreographed animations across the five signature pillars of tensquads.

## Tasks

1. `001-prototype-and-plan.md` — Approved interactive prototype (`apps/preview/.impeccable/mocks/motion-craft/`) and D65 plan.
2. `002-spring-tokens.md` — Add the 4 spring `linear()` curves and settle durations to `tensquads-design-system` and sync via `pnpm run design:sync`.
3. `003-motion-engine-v2.md` — Build the internal Motion Engine v2 (`spring.ts`, `useAutoHeight.ts`, `useDragDismiss.ts`, upgraded `layout.ts`, and `motion.css` spring recipes) with unit tests.
4. `004-surfaces-and-streaming.md` — Roll out Stream-to-Screen materialization and tactile surface/overlay physics (`Chat`, `ChatLauncher`, `ChatReply`, `ApprovalCard`, `Toast`, `Drawer`, `Dialog`, `Popover`, `Menu`, `CommandPalette`, `Tabs`, `SegmentedControl`, `Accordion`).
5. `005-squadmates-ops-canvas.md` — Roll out Squadmate transition choreography, Agent Ops handoff motion (`AgentRun`, `RunWaterfall`, `LiveRuns`, `StageTrack`), and physical Workflow `Canvas` (`tidyLayout` spring travel, magnetic ports, elastic wire, spring camera).
6. `006-motion-lab-and-docs.md` — Upgrade `/foundations/motion` into an interactive Motion Lab (speed scrubber, RTL/theme, reduced motion) and update component docs + `llms.txt`.
7. `007-accept.md` — Full CI/e2e verification, milestone merge to `main`, preview deploy, and close.
