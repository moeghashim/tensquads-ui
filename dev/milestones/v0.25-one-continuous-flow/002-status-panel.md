---
id: 002
title: Build status panel — no layout work at rest, and a handoff with no empty moment
milestone: v0.25-one-continuous-flow
category: component
priority: high
files: ["packages/ui/src/react/BuildStatus/**", "packages/ui/src/react/SiteBuildMap/**", "packages/ui/src/react/SearchActivity/**", "packages/ui/src/styles/{build-status,site-build-map,search-activity}.css", "apps/preview/src/components/build-status-preview.tsx", "e2e/build-status.spec.ts", "DESIGN.md"]
---

Fixes A1, A5, A6 and A7.

## Performance
- [ ] No loop in `BuildStatus`, `SiteBuildMap` or `SearchActivity` animates a property that causes layout. The sheen on the bar, the indeterminate segment and the light of `SiteBuildMap` move with `transform` or `translate`, and mirror in RTL.
- [ ] The fills of the meter and of the bar in `BuildStatus` move with `transform`, not `inline-size` or `width`. The rounded end of the fill does not distort. The change is local to `BuildStatus`; `Progress` in other places looks and works as before.
- [ ] The query of `SearchActivity` types with no layout in each frame, or the task reports why it must keep it.
- [ ] A panel that runs and gets no new props does 0 layouts in one second. Record it with the DevTools `LayoutCount` metric.

## Handoff
The times are targets from the start of the change.
- [ ] 0 ms: the old scene fades out where it was (`--ts-duration-exit`) while the portrait leaves. It is a picture only: hidden from assistive technology, inert, no duplicate ids, removed at the end or on cancel.
- [ ] By 100 ms the new scene starts to rise in. The card is never empty. The new title and status rise in at the same time as the scene.
- [ ] The edge of the "Now" card moves with the lists under it, with the same duration and curve. There is no frame with a gap or an overlap between the card and the lists, also when the new scene is much taller or shorter, or absent.
- [ ] The row that opens in "Done" (or in "Next" when the change goes back) is not visible as an empty box. It appears with its portrait and text when the portrait arrives. The success tint starts at that moment.
- [ ] No heading crosses a visible row.
- [ ] The two portraits travel on a slight curve, so they pass beside each other and do not cover each other. The curve bends to the inline end.
- [ ] The bar never runs backwards at a stage change: the segment of the stage that ended fills to its end, and the bar of the new stage starts from empty and moves to its value.
- [ ] A change back, a jump over stages, a second change during the motion, reduced motion and a stage with no `agent` all still work as D73 and `dev/open-questions.md` Q9 say. The scene and the footer of the host are never mounted again.
- [ ] The whole handoff ends within 700 ms.

## Records
- [ ] `BuildStatus.md`, `SiteBuildMap.md` and the DESIGN.md §5 rows match the result. `llms.txt` has no drift.
- [ ] Unit tests and one browser test cover: the old scene copy is inert and gone at the end; the bar of a new stage never shows a value of the old stage; a second change during the motion settles.
