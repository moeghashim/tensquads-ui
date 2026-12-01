---
id: 004
title: Components index
milestone: v0.5-site
category: preview
priority: medium
files: ["apps/preview/**", "e2e/**", "llms.txt", "README.md"]
---

Moe approved the comps on 2026-12-01 (`apps/preview/.impeccable/mocks/site/`). Decisions: the hero version comes from the package version, not typed; the components index has no left sidebar (tabs and grid only); the home component wall keeps its framed container (no fade); the footer adds a Credits link. Starts after the comps are approved. Can run alongside task 002.

## Acceptance criteria
- [ ] `/components`: group tabs and a grid of live preview cards, one per component, each linking to its page. Counts per group.
- [ ] Both locales and themes, no overflow at 390 px, axe. `npm run verify` passes.
