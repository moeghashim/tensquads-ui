---
id: 003
title: Motion Engine v2 internal primitives and CSS recipes
milestone: v0.19-motion-craft
category: motion
priority: high
files: ["packages/ui/src/react/internal/motion/**", "packages/ui/src/styles/motion.css"]
---

Build the zero-dependency internal Motion Engine v2 per PLAN.md D65 (approved prototype `apps/preview/.impeccable/mocks/motion-craft/motion-craft.mjs`). Internal helpers stay under `packages/ui/src/react/internal/motion/` and are never exported as public API.

## Scope
- `spring.ts`: RK4 spring integrator (`stepSpring`, `SPRING_PRESETS` matching the 4 D65 tokens, `animateSpring` rAF driver with cancellation, velocity handoff, and reduced-motion instant settle).
- `useAutoHeight.ts`: SSR-safe `ResizeObserver` hook that smoothly spring-morphs container block-size on content changes (zero jump during OpenUI streaming, card resolution, or accordion toggle; instant under reduced motion).
- `useDragDismiss.ts`: pointer-capture gesture hook with rubber-band overscroll resistance, RTL-aware axis/direction, velocity-based dismiss threshold, and spring snap-back or throw-out.
- `layout.ts`: upgrade shared-element FLIP / View Transitions helper for interruptible mid-flight morphs (supporting `ChatLauncher` ↔ `Chat`, sliding pills, and list reorders).
- `motion.css`: upgrade existing recipes (`ts-motion-press`, `ts-motion-swap`, `ts-motion-popup`, `ts-motion-mark`, `ts-motion-reveal`, `ts-motion-resolve`) to use `--ts-spring-*` and `--ts-duration-spring-*` tokens, plus new recipes (`ts-motion-stream-enter`, `ts-motion-auto-height`, `ts-motion-toast-deck`) with full `[data-ts-motion-reduced]` and `@media (prefers-reduced-motion: reduce)` fallbacks.

## Acceptance criteria
- [ ] All modules are `"use client"` safe for Next.js App Router and zero external dependencies are added.
- [ ] Unit tests cover RK4 spring math, velocity handoff, cancellation, `useAutoHeight`, `useDragDismiss` (LTR & RTL), FLIP fallback, and reduced-motion instant/fade behavior.
- [ ] `pnpm run check` and `e2e/motion-recipes.spec.ts` pass.
