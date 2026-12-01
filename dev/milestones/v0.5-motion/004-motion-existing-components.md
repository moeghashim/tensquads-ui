---
id: 004
title: Motion on the existing components
milestone: v0.5-motion
category: component
priority: high
files: ["packages/ui/src/react/**", "packages/ui/src/styles/**", "packages/ui/src/openui/**", "packages/ui/src/index.ts", "apps/preview/**", "e2e/**", "llms.txt"]
---

Moe approved the comp in task 001 on 2026-12-01 (`apps/preview/.impeccable/mocks/motion/`). Starts after task 003. Applies the recipes to what we already ship. Visual output at rest does not change.

## Acceptance criteria
- [ ] Press: Button, Chip, menu items, Toolbar buttons, Sidebar items.
- [ ] Icon swap: Button loading (keeps its width), ThemeToggle, copy actions on the site.
- [ ] Enter and exit: Dialog, Menu, Tooltip, CommandPalette, DateRangePicker, ChatLauncher, and the mobile Sidebar.
- [ ] Sliding indicator: SegmentedControl uses the shared helper.
- [ ] Drawn marks: ApprovalCard's allowed and denied results.
- [ ] Rolling digits: StatTile values. Reveal once in view: BarChart, Bars, Distribution and the StatTile sparkline.
- [ ] Reorder: DataTable rows when the sort changes. Content resolve: Chat replies as they stream in.
- [ ] Each component's `X.md` says which recipes it uses. e2e checks reduced motion on each. `npm run verify` passes.
