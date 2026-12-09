---
id: 005
title: ScatterPlot
milestone: v0.15-agent-followable
category: library
priority: high
files: ["packages/ui/src/react/ScatterPlot/**", "packages/ui/src/styles/scatter-plot.css", "packages/ui/src/styles/styles.css", "packages/ui/src/react/index.ts", "packages/ui/src/openui/**", "apps/preview/src/**", "README.md", "llms.txt", "e2e/**"]
---

PLAN.md D61, "Promoted parts". The onboarding Research stage draws a price-against-rating chart by hand (`templates/onboarding/ResearchStage.tsx`, about lines 58 to 155): a 440 × 226 SVG, a fixed rating range of 3.6 to 5.0, pins as absolutely positioned buttons, and `dir="ltr"`. Build it as a library component. Follow PLAN.md §12 and AGENTS.md "Component completion". The approved comp `apps/preview/.impeccable/mocks/onboarding-demo/` (`research-*.html`) is the visual spec. Task 008 moves the template onto it.

Bugs the test found in the hand-built chart, which the component must not have:
- At 390 px the SVG scales to 308 px wide, so the axis labels render at 8.4 px. DESIGN.md sets 12 px as the minimum.
- The pins use raw colour scales with a dark override only on `[data-theme="dark"]`. With no `data-theme` on a dark system, the pins stay light.
- The copy has axis titles (`scatterXLabel`, `scatterYLabel`), but the chart never shows them.

## Acceptance criteria
- [ ] Props: `points` (id, label, x, y and optional `detail`), `xLabel`, `yLabel`, `xDomain` and `yDomain` (optional; default to the data range with padding), `formatX` and `formatY` (default `Intl.NumberFormat` in the page locale), an optional highlighted point for the owner (`highlight`: x, y and label), and `selectedId` with `onSelectedChange` (controlled or uncontrolled).
- [ ] Axis titles and tick labels are HTML text, not scaled SVG text, so they stay at least 12 px at every width. The plot area resizes with its container. No fixed 440 × 226 box.
- [ ] Colours come from tokens only: points use the chart data accent (document `--ts-chart-accent` in `ScatterPlot.md` and in DESIGN.md's chart section), and the highlight uses the owner marker from the comp, in tokens. Task 007 gives `Bars` the same highlight treatment, so the two match. Both themes work with `data-theme` set and with it unset on a dark system.
- [ ] Right to left: the x axis runs from the inline start, so it mirrors with the page, like `BarChart`. Numbers use `Intl` in Arabic.
- [ ] Keyboard: the points are one tab stop. Arrow keys move between points in x order, Enter or Space selects. Each point has a name ("Griddle & Co., rating 4.4, SAR 46"). Touch targets are at least 24 px.
- [ ] The OpenUI definition takes points, axis labels, domains and the highlight.
- [ ] `pnpm run check` passes. Unit tests cover the domains, formatting, selection (controlled and uncontrolled), keyboard, names and RTL. The smoke checks pass for `/components/ScatterPlot`.
