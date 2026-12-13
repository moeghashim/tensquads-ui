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
- [ ] All updated components keep their public React & OpenUI API, keyboard navigation, ARIA, and RTL mirroring.
- [ ] Reduced motion degrades cleanly to fade/instant with no stuck heights or clipped content.
- [ ] Matching unit tests, Playwright interaction specs, and smoke routes pass with zero flakiness.
