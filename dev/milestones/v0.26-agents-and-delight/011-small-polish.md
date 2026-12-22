---
id: 011
title: Small faults that the agent tests and the reviews found
milestone: v0.26-agents-and-delight
category: ui
priority: medium
files: ["packages/ui/src/react/{TaskQueue,ScatterPlot,RecordTable,SiteBuildMap,CompetitorMap,RunWaterfall,DateRangePicker,GoalCard}/**", "templates/app-shell/**"]
---

- [ ] D63: no component puts "·" next to an Arabic-Indic digit in text that it builds itself. In Arabic it uses "، ". English does not change. Text that the host passes stays as it is.
- [ ] `app-shell`: the letter of the brand mark comes from `copy.brand` when the host does not give a mark, in both languages. Today a new brand name keeps the old letter.
- [ ] No new prop, export, token or dependency. No other visual change.
