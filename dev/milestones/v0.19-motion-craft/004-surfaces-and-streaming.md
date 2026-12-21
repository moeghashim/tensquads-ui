---
id: 004
title: Stream-to-screen materialization and tactile surfaces
milestone: v0.19-motion-craft
category: components
priority: high
files: ["packages/ui/src/react/**", "packages/ui/src/styles/**"]
---

Apply Motion Engine v2 to Pillar 1 (Stream-to-Screen) and Pillar 2 (Tactile Micro-Physics & Depth) per PLAN.md D65.

## Scope
- Pillar 1: `ChatReply` / OpenUI streamed block entrance (`ts-motion-stream-enter`) + `useAutoHeight` smooth container growth; `ApprovalCard` smooth height morph into receipt + spring-drawn check; `ChatLauncher` pill ↔ `Chat` panel shared-element FLIP morph.
- Pillar 2: Depth-stacked `Toast` deck (fan on hover/focus, RTL-aware swipe-to-dismiss via `useDragDismiss`); `Drawer` & mobile `Sidebar` sheet drag-to-dismiss with rubber-band overscroll; directional-origin spring `Popover`, `Menu`, `Select`, `Tooltip`, `CommandPalette` (with smooth list height morph); interruptible spring sliding indicators in `Tabs`, `SegmentedControl`, `Sidebar`, and smooth `Accordion` height morph.

## Acceptance criteria
- [x] All updated components keep their public React & OpenUI API, keyboard navigation, ARIA, and RTL mirroring.
- [x] Reduced motion degrades cleanly to fade/instant with no stuck heights or clipped content.
- [x] Matching unit tests, Playwright interaction specs, and smoke routes pass with zero flakiness.

## Verified (Fable, 2026-12-21)
- The v0.19 merge changed no line of `packages/ui/src/react/index.ts` and no OpenUI schema or client file.
- Reduced motion: the unit tests for auto height and drag, and `e2e/motion-recipes.spec.ts` ("the preview switch and system preference replace motion with fades").
- Toast and Drawer drag through `internal/useSurfaceDrag`, which wraps `useDragDismiss`.
- CI run 49153218033 on the merged head c36e7f17 passed `check`, the unit jobs and the full e2e plan. No test failed on that head. The first attempt of the run failed in one e2e job before any test ran (see `007-accept.md`).
- The audit checked the criteria. It did not test each scope item again by hand.
