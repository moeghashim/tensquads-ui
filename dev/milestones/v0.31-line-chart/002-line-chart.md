---
id: 002
title: LineChart, and two faults of cards with charts
milestone: v0.31-line-chart
category: component
priority: high
files: ["packages/ui/src/react/LineChart/**", "packages/ui/src/react/BarChart/**", "packages/ui/src/react/Card/**", "packages/ui/src/react/index.ts", "packages/ui/src/openui/**", "packages/ui/src/styles/**", "apps/preview/**", "scripts/**", "README.md", "DESIGN.md", "llms.txt", ".agents/skills/tensquads-ui/**", "e2e/**"]
---

## Props (React)
- [ ] `labels: readonly string[]`: one label for each place on the time axis, oldest first.
- [ ] `series: readonly LineChartSeries[]`: one or two of `{ key, label, values }`. `values` is `readonly (number | null)[]` in the order of `labels`. The first series is the period in question, the second is the comparison. In React, a third series is not drawn, and development builds warn one time.
- [ ] A series can be shorter than `labels`: the line stops (this month so far). `null` is a gap in the line. A value with a gap on both sides shows as a dot. Values past the last label are ignored.
- [ ] `highlight?: number | string | null`: an index or a label. It marks that point on every line. No highlight marks nothing.
- [ ] `label?`, `locale?`, `formatValue?` as in `BarChart`. Forward the props and the `ref` of the root `<div>`.

## Drawing
- [ ] As the comp: a solid accent line, a light fill below it, a dashed comparison line, thin rules, value labels at the inline start, time labels below, a legend when there are two series. The legend swatches are lines, solid and dashed.
- [ ] Time runs from the inline start: left to right in English, right to left in Arabic.
- [ ] The value axis follows D84. Its ticks are round numbers, whole for whole data, 3 to 5 of them. Negative values work: the axis holds zero and the rule at zero is stronger. All values equal, all zero, one point and no point draw without a fault. With no point at all, say "No data yet" / "لا توجد بيانات بعد" in the plot.
- [ ] The chart never scrolls sideways. Time labels that do not fit are left out at even steps. The first label always shows. No two labels touch, at 320 px too, with 31 and with 90 points.
- [ ] Lines keep their width when the chart is resized. Lines and dots keep 3:1 against the surface in both themes (D43). The server HTML holds the lines.
- [ ] 365 points draw and stream without a slow frame: no DOM element for each point.

## Reading a value
- [ ] Move the pointer over the plot, or touch it: a vertical rule, a dot on each line and a small box with the label and the value of each series. The box stays inside the chart. It says "No data" / "لا توجد بيانات" for a series with no value there. It hides when the pointer leaves. A vertical swipe on a phone still scrolls the page.
- [ ] Keyboard: the plot is one tab stop with `role="slider"`, a name, and `aria-valuetext` with the label and every value. Arrow keys follow the layout direction. Home, End, Page Up and Page Down work. Focus shows the same box and a focus ring.
- [ ] A text summary for screen readers: for each series the first, last, lowest and highest value with their labels. Not every value.

## Motion
- [ ] Recipe "Reveal once in view": the lines draw from the inline start one time. Reduced motion fades. A stream that adds values does not replay it.

## OpenUI
- [ ] `LineChart(labels, series, highlight?, label?, locale?)`. The schema allows one or two series and says so in its description. `key` is optional in OpenUI. The caption and the thousands separators are as in `BarChart`, from one shared helper and not a copy.
- [ ] A half-streamed program never throws: labels first and no series, a series with no values, a last value that is not complete.
- [ ] The prompt: `LineChart` is in the group "Figures and charts" and has its row in the choice table. The row of `BarChart` says up to about 14 points. Both rows are true when only one of the two is in `components`. The size of the chat prompt grows by less than 700 characters.

## Two faults of cards
- [ ] `.ts-card--flush .ts-card__body` reaches every card inside a flush card, so an inner card loses its padding. Only the body of the flush card itself has no padding. Look for the same fault in the other rules of `card.css` (`[data-variant="inset"]`) and correct it.
- [ ] A chart in an OpenUI `Card` with the same title shows the title one time: the caption of the chart hides. The chart keeps its accessible name. It works for `BarChart` and `LineChart`, at any depth in that card, and it compares trimmed text. A different title shows both. No public API.

## Docs and gallery
- [ ] The §12 checklist, fixtures in both languages, the component page, the home card, the task index, `llms.txt`, the start page table and DESIGN.md (which chart for which question).
- [ ] The first example of the component page is the comp: the question of the owner, the answer of Petra, and the chart. More examples: 90 days with one line, ratings with a gap and an axis that does not start at zero, and a month so far. Samples have true weekdays and month lengths, and every figure in a sentence agrees with the data.
- [ ] `BarChart.md` and `LineChart.md` point to each other.

## Proof
- [ ] Unit tests for the axis, gaps, short series, highlight, streaming, the prompt and both card faults. The two card tests fail on the old code.
- [ ] One interaction spec in `en` and light: pointer, keyboard, touch. One RTL test: time runs from the right and the arrow keys follow. axe through `axeBuilder`.
- [ ] `pnpm run check`, `pnpm run check:next`, the matching specs and smoke routes. Report each command and its exit code.
