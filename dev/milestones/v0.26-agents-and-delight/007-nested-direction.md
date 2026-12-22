---
id: 007
title: A block in the other language keeps its own direction
milestone: v0.26-agents-and-delight
category: library
priority: high
files: ["packages/ui/src/styles/**", "packages/ui/src/react/**", "templates/**", "e2e/**", "scripts/**"]
---

An English block inside an Arabic page shows its switches the wrong way round. The styles use `[dir="rtl"] …`, which matches every descendant of an RTL page, also inside `dir="ltr"`. An agent or a team that shows both languages on one page meets this first.

- [x] Every direction rule in `packages/ui/src/styles` and `templates` follows the direction of the element itself (`:dir(rtl)` or logical properties). The change keeps the specificity and the result of a page that has one direction.
- [x] Nested both ways, these look the same as on a page of their own direction: Switch, Tabs, SegmentedControl, Pagination, Breadcrumbs, Tree, Tooltip, StatTile with a sparkline, ScatterPlot, CompetitorMap, RecordTable, ChatLauncher.
- [x] TypeScript code that reads the direction reads it from the nearest element, not from `document`.
- [x] A check fails when a new style uses the ancestor selector.
- [x] DESIGN.md states the rule in one or two sentences.
