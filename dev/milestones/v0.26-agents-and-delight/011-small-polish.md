---
id: 011
title: Small faults that the agent tests and the reviews found
milestone: v0.26-agents-and-delight
category: ui
priority: medium
files: ["packages/ui/src/react/{TaskQueue,ScatterPlot,RecordTable,SiteBuildMap,CompetitorMap,RunWaterfall,DateRangePicker,GoalCard}/**", "templates/{app-shell,owner-home,settings}/**", "apps/preview/scripts/**"]
---

- [ ] D63: no component puts "·" next to an Arabic-Indic digit in text that it builds itself. In Arabic it uses "، ". English does not change. Text that the host passes stays as it is.
- [ ] `app-shell`: the letter of the brand mark comes from `copy.brand` when the host does not give a mark, in both languages. Today a new brand name keeps the old letter.
- [ ] US dollars in Arabic read `US$` in the chart subtitle of `owner-home` and in the limits of `settings`.
- [ ] The start page saves the reading that the fresh agent of 2026-12-22 did not need (28 KB): `add` writes the code and a README, so nobody needs the template page or Get started for one screen in Vite. It also says that a chart draws when it comes into view, so a full-page screenshot needs a scroll first. The start page is still 5 KB or less, and Get started and `add` give the same instruction for the style lines.
- [ ] No new prop, export, token or dependency. No other visual change.
