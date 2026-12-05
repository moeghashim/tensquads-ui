---
id: 002
title: Full-width shell, docs layout and template pages
milestone: v0.9-site-layout
category: site
priority: high
files: ["apps/preview/**", "e2e/**", "llms.txt", "README.md"]
---

Build the shell and the docs layout from D50, and apply them to the Templates index and the template pages. The comps `site-layout/layout-spec-*` and `site-layout/template-page-*` are the spec. Tasks 003–006 reuse what this task builds, so keep the layout parts generic: the header, a `DocsLayout` with sidebar, main and rail, the sidebar drawer, and the "On this page" disclosure.

## Acceptance criteria
- [ ] The site header is full width on every page: 64 px tall, 24 px inline padding at 1024 px and up and 16 px below. No page keeps the old centered max-width box.
- [ ] `DocsLayout`:
  - a 248 px sticky sidebar flush to the start edge, with its own scroll;
  - a fluid main column with 40, 32 or 16 px padding by breakpoint, text blocks at most 760 px, and stages, tables and grids spanning the main column;
  - a 240 px rail on article pages only.
- [ ] Breakpoints:
  - 1280 px and up: three columns.
  - 1024–1279 px: the rail hides and "On this page" becomes a disclosure.
  - Below 1024 px: the sidebar becomes a drawer, opened by a Menu button at the start of the header. The drawer traps focus, closes on Escape and returns focus to the Menu button.
- [ ] Template pages:
  - The stage spans the main column, and its toolbar is one row.
  - Fit renders the template at 1280 px and scales it to the stage, so the desktop layout shows.
  - 390px stays.
  - Expand opens the preview over the viewport and closes on Escape.
- [ ] The Templates index uses `DocsLayout` with no rail. Its grid auto-fills the main column.
- [ ] Update `e2e/page-width.spec.ts` and the template specs to the new layout. Assert edges and widths only where they are layout invariants (AGENTS.md).
- [ ] Both locales and both themes; RTL mirrors; keyboard use of every control; no overflow at 390 px; axe passes; tokens and logical properties only; D36 motion with reduced motion. `pnpm run verify` passes.
