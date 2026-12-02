---
id: 004
title: Nodes app-mode header
milestone: v0.8-site-polish
category: site
priority: high
files: ["apps/preview/**", "e2e/**", "llms.txt"]
---

Build the approved comp `apps/preview/.impeccable/mocks/nodes-header/`, Option A (D44).

## Acceptance criteria
- [ ] Builder pages show one full-width header row: site menu button, logo, breadcrumb, Running or Paused badge, Pause, Guide, Tidy layout and one Search. Its edges align with the palette, canvas and inspector.
- [ ] On builder pages only the builder binds ⌘K. Its command palette also lists the site pages and Add a step. Add a step uses the key A, ignored while typing.
- [ ] Site navigation shows the active page with a soft fill. Focus rings appear only on `:focus-visible`, everywhere on the site.
- [ ] At 390 px the builder actions collapse into a menu.
- [ ] Both locales and both themes; RTL mirrors; keyboard and focus behaviour as the comp shows; no overflow at 390 px; axe passes; tokens and logical properties only; D36 motion with reduced motion. `npm run verify` passes.
