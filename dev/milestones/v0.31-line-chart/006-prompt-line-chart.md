---
id: 006
title: The prompt asks for the line chart next to the totals
milestone: v0.31-line-chart
category: openui
priority: high
files: ["packages/ui/src/openui/server/**", "packages/ui/src/react/LineChart/LineChart.md", "llms.txt", "README.md"]
---

## Why

In the acceptance test, two real models got "How is this month going against last month?" four times in English and four times in Arabic. Claude Sonnet 5.6 drew the line chart 8 times out of 8. Claude Haiku 5.5 drew it 3 times out of 8, and never in Arabic: it stopped after the tiles with the totals. With the row below, both models drew it 8 times out of 8. The bar chart for one week, the hours of a day and a single figure stayed as they were.

## Do

In `CHOICES` in `packages/ui/src/openui/server/prompt.ts`, change only what the `LineChart` row tells the model to use. The row in the prompt must read exactly:

`| More than about 14 points over time, or this period against the last | LineChart, below the tiles when you show totals. Always draw it when you have the daily or weekly values |`

When the prompt has no `StatTile`, leave out ", below the tiles when you show totals", as the `StatTile` row does for `Card`.

## Acceptance

- [ ] The default prompt has the exact row, in English and Arabic.
- [ ] A prompt with `LineChart` and without `StatTile` does not name tiles. A test covers both cases.
- [ ] The prompt size limits in the tests hold. If a limit must grow, state the old and the new number in the pull request.
- [ ] Generated docs and snapshots are up to date. No other row, example or component changes.
