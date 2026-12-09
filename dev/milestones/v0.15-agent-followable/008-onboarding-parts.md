---
id: 008
title: The onboarding template uses the promoted parts, and its docs are complete
milestone: v0.15-agent-followable
category: site
priority: high
files: ["templates/onboarding/**", "apps/preview/src/**", "e2e/**", "README.md", "llms.txt"]
---

After tasks 004, 005, 006 and 007. PLAN.md D61 and D58. Move the Research stage onto `ScatterPlot`, `ActivityFeed`, `InsightCard` and `Bars`, and fix what the fresh-agent test found in the template. The comp stays the visual spec. Keep the flow, data and copy the same unless an item below changes them.

## Acceptance criteria

### Use the library parts
- [ ] The price-against-rating chart is `ScatterPlot`. It shows the axis titles from the existing copy (`scatterXLabel`, `scatterYLabel`) and the owner's spot as `highlight`.
- [ ] The research feed is `ActivityFeed`. The template keeps its timer and drives the steps and counts. Under reduced motion the feed shows its finished state at once. The README says so; it no longer says that every step stays reachable.
- [ ] The gap cards are `InsightCard`. The theme bars and the comparable-prices list are `Bars` (the prices list uses `highlight` for the owner and `target` for the target price).
- [ ] Delete the hand-built code these replace, and any copy keys that nothing uses (for example `priceChartLabel` and `areaAvgPrice`, unless a part now uses them). Fix the legend labels so "Your spot" and "Your plan" name different things, or merge them.

### Fix what the test found
- [ ] Text that is a fact and not a change ("Your target SAR 34", "0 of 6 open", "Streaming live") is neutral, not green.
- [ ] Arabic stat values are formatted with `Intl`, like the table. No currency strings are typed by hand.
- [ ] Only the feed is a live region. The four headline tiles are not.
- [ ] The README documents how "Use this" carries into the website stage: which gaps start applied in each sample, and what an applied gap changes in the website stage (the section's tag, its "why" note and the highlight).

### Docs
- [ ] The README follows the task 004 section order and names every file.
- [ ] It links the approved comp folder `apps/preview/.impeccable/mocks/onboarding-demo/` as the visual reference.
- [ ] It replaces the `BarChart` claim with the real parts. The site's "Components used" list matches.
- [ ] It documents the RTL behaviour of each part. The site's "charts mirror" line matches it.
- [ ] `squadmateCharacterName` is documented in `Squadmate.md`, with one example. The roles of Machu, Angkor and Alexandria come from the library roster if the roster has them. If it does not, the README says where they are defined.

### General
- [ ] `e2e/onboarding*.spec.ts` passes, and so do the smoke routes for `/templates/onboarding` in both locales and themes. At 390 px no chart text is under 12 px; test this through the component's own unit test, not computed CSS in e2e.
