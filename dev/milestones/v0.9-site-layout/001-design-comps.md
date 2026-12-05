---
id: 001
title: Full-width layout comps
milestone: v0.9-site-layout
category: site
priority: high
files: ["apps/preview/.impeccable/mocks/site-layout/**", "apps/preview/.impeccable/mocks/README.md"]
---

Moe approved the layout system on 2026-12-05 (D50). Finish and commit the comps in `apps/preview/.impeccable/mocks/site-layout/`.

## Acceptance criteria
- [ ] Components index: one filter and the groups live in the sidebar. The main column keeps only the All, OpenUI and React only switch above the grid. The group chips row is removed. Counts agree everywhere, and they come from the catalog data, not typed numbers.
- [ ] Nodes builder comp with the shared site header: at 1440 px in English light, English dark and Arabic light, and at 390 px. A builder toolbar row under the header holds the breadcrumb (Nodes / workflow), the Running or Paused badge, Pause, Guide and Tidy layout. The palette, canvas and inspector align with the header's 24 px gutters. ⌘K and the header Search open the builder palette.
- [ ] One generator (`site-layout.mjs`) writes every comp. The comps use tokens and logical properties only, and none of them overflows at its width.
- [ ] Opus shows the Nodes comp to Moe before task 006 starts.
