---
id: 004
title: Foundations, Get started, Workflows and Reference
milestone: v0.9-site-layout
category: site
priority: high
files: ["apps/preview/**", "e2e/**", "llms.txt", "README.md"]
---

Move the Foundations pages (index, every foundation, the design guide, principles and the mascot motion guide), Get started, Workflows and the Reference pages (screens, pages and mascot states) to `DocsLayout` (task 002). The comp `site-layout/foundations-colour-*` shows an article page. The other pages follow the same D50 rules.

## Acceptance criteria
- [ ] Each area's sidebar lists its own pages with the active page marked. Foundations no longer puts "On this page" on the left; it moves to the rail.
- [ ] Article pages have the rail. Index pages have none, and their grids auto-fill the main column.
- [ ] Prose stays at most 760 px wide. Swatches, tables, specimens and galleries span the main column.
- [ ] Both locales and both themes; RTL mirrors; keyboard use of every control; no overflow at 390 px; axe passes; tokens and logical properties only. `pnpm run verify` passes.
