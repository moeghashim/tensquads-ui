---
id: 002
title: Standard sections in component docs
milestone: v0.5-site
category: docs
priority: high
files: ["packages/ui/src/react/**/*.md", "scripts/**", "apps/preview/scripts/**", "llms.txt", "README.md"]
---

Moe approved the comps on 2026-12-01 (`apps/preview/.impeccable/mocks/site/`). Decisions: the hero version comes from the package version, not typed; the components index has no left sidebar (tabs and grid only); the home component wall keeps its framed container (no fade); the footer adds a Credits link. Starts after the comps are approved and after v0.5-motion task 004 merges (both edit `X.md`).

## Acceptance criteria
- [ ] Every `X.md` uses the same headings: summary line, When to use, When not to use (names the better component), Props (a table), Keyboard and accessibility (a table), Motion, and Agent prompt. Content is kept, only restructured.
- [ ] A parser turns these sections into data for the site and for `llms.txt`. `npm run docs:check` fails when a component doc misses a required section.
- [ ] `npm run verify` passes.
