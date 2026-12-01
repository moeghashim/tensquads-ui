---
id: 003
title: Motion recipes and credits
milestone: v0.5-motion
category: component
priority: high
files: ["packages/ui/src/react/**", "packages/ui/src/styles/**", "packages/ui/src/openui/**", "packages/ui/src/index.ts", "apps/preview/**", "e2e/**", "llms.txt", "README.md", "DESIGN.md"]
---

Starts after tasks 001 and 002. Moe approved the comp in task 001 on 2026-12-01 (`apps/preview/.impeccable/mocks/motion/`). The approved comp is the spec.

## Acceptance criteria
- [ ] `packages/ui/src/styles/motion.css` holds the recipes as classes or data-attribute rules. Tokens only, logical properties.
- [ ] One internal layout helper for reorder and sliding indicators: View Transitions where the browser has them, FLIP otherwise. Not exported from the package.
- [ ] An internal rolling-digits part for numbers. It keys digits from the end, rolls only the digits that change, works with Arabic-Indic digits, and reads the full value to screen readers once.
- [ ] Reduced motion replaces movement with a fade. It is read after hydration. No timers or randomness at module scope.
- [ ] A Motion page under Foundations shows every recipe, in both locales and themes, with its tokens.
- [ ] The site footer gets a Credits link to a short Credits section (UI SDK, Agent-UI, OpenUI, UI Stacks), in English and Arabic. DESIGN.md gets a Motion section that tells agents when to use each recipe and when not to.
- [ ] e2e: each recipe runs, and under `prefers-reduced-motion: reduce` nothing moves. `npm run verify` passes.
