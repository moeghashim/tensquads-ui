---
id: 010
title: The Products template and the RecordTable page use the Calm look
milestone: v0.13-brand-followups
category: site
priority: high
files: ["templates/products/**", "apps/preview/src/**", "e2e/**"]
---

After task 009. Use the Calm RecordTable on the site. The comp `apps/preview/.impeccable/mocks/record-table-calm/` is the visual spec, but keep the template's real app shell: its sidebar links, store tile and squad list do not change (the comp changed them by mistake).

## Acceptance criteria
- [ ] `templates/products` uses the comfortable density, the thumbnail column with the one-letter fallback, the SKU column hidden by default, the status Badge only on Status, the currency in the Price header and totals off by default.
- [ ] The Card head is the one search-and-filter bar with a view picker (All, Live, Draft, Out of stock). "Add product" moves to the PageHeader.
- [ ] The Products template and `/components/RecordTable` look like the comp in English and Arabic, light and dark, at 1440 and 390 px. No control sits flush on the element below it.
- [ ] `/components/RecordTable` shows both densities and the states from the comp (hover, active cell, editing, selection bar, agent failed with Retry).
- [ ] `e2e/products.spec.ts` and `e2e/record-table.spec.ts` pass. The smoke checks pass for `/templates/products` and `/components/RecordTable`.
