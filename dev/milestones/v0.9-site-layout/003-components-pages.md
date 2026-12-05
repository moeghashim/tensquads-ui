---
id: 003
title: Components index and component pages
milestone: v0.9-site-layout
category: site
priority: high
files: ["apps/preview/**", "e2e/**", "llms.txt", "README.md"]
---

Move the components index and every component page to `DocsLayout` (task 002). The comps `site-layout/components-index-*` and `site-layout/component-page-*` are the spec. This delivers the D40 three-column component page, which v0.5-site task 003 planned and never shipped.

## Acceptance criteria
- [ ] Components index:
  - the sidebar holds the filter and the groups with counts;
  - the main column has only the All, OpenUI and React only switch and an auto-fill card grid;
  - there is no rail;
  - counts come from the catalog data.
- [ ] Component page:
  - breadcrumb, title with the OpenUI badge, a one-line lede, and the action row (Copy prompt, Copy code, Copy page);
  - a stage spanning the main column, with Preview, Code and OpenUI tabs, English and Arabic, light and dark, Fit and 390px, and Expand;
  - the sections from each `X.md`;
  - "On this page" and "Ask your agent" in the rail.
- [ ] Every registered component page renders in the new layout. `e2e/component-docs.spec.ts` keeps its per-component checks.
- [ ] Both locales and both themes; RTL mirrors; keyboard use of every control; no overflow at 390 px; axe passes; tokens and logical properties only; D36 motion with reduced motion. `pnpm run verify` passes.
