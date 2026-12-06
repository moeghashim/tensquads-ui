---
id: 002
title: Raised surfaces in the library, templates and site
milestone: v0.10-surfaces
category: design-system
priority: high
files: ["packages/ui/src/styles/**", "templates/**", "apps/preview/src/**", "DESIGN.md", "README.md", "llms.txt", "e2e/**"]
---

Apply D51 Option A everywhere. The comps `surfaces/surfaces-spec.html` (the Option A CSS block) and `surfaces/*-a-*.html` are the spec.

## Acceptance criteria
- [ ] In-page surfaces use `--ts-surface` with a 1 px `--ts-border-subtle` line and `--ts-shadow-100`: Card, StatTile, GoalCard, LiveRuns, TaskQueue, BulkGeneration, WorkflowCard and RunWaterfall. The chat surface keeps `--ts-surface` and gets the same line and shadow where it does not have them.
- [ ] Inset areas inside a card stay `--ts-surface-secondary` with no line or shadow: the Card `inset` variant, ApprovalCard rows, code blocks and count pills.
- [ ] Floating surfaces do not change: Dialog, Drawer, AlertDialog, Menu, Popover, Tooltip, HoverCard, Palette, Inspector, MiniMap and CommandPalette.
- [ ] App shell template: the area beside the Sidebar is the `--ts-canvas` ground, with no panel fill and no panel corners. The Sidebar has a 1 px `--ts-border-subtle` line on its end side, and on the block-end side when it collapses into the top bar below 960 px.
- [ ] Every template (app shell, dashboard, list, list-detail, settings, chat, team board) and the site demos (`/dashboards/home`, `/dashboards/admin`, `/chat`) follow the rule. No card or tile sits on a surface of the same colour. The PR body has a table for each page: element, its fill token, and the fill token under it, in light and dark.
- [ ] A control that sits directly on the ground keeps a visible track or fill in both themes, for example a SegmentedControl in the Sidebar (see the Option A CSS block).
- [ ] DESIGN.md says the same as D51: the "Layers by lightness" rule in section 2, the section 3 layout table (ground and no content panel fill), the surface table, and the shadow table (cards use `--ts-shadow-100`). Template READMEs that describe surfaces say the same.
- [ ] Text contrast stays at WCAG AA or better on the new surfaces. Axe passes in both locales and both themes. No overflow at 390 px. Tokens and logical properties only.
- [ ] `pnpm run check` passes. The smoke checks pass for `/dashboards/home`, `/templates/app-shell`, `/templates/chat`, `/templates/settings` and `/components/Card`. CI passes in full, because shared styles change.
