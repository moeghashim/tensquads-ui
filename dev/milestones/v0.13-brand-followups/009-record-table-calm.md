---
id: 009
title: RecordTable takes the Calm look
milestone: v0.13-brand-followups
category: library
priority: high
files: ["packages/ui/src/react/RecordTable/**", "packages/ui/src/styles/record-table.css", "packages/ui/src/openui/**", "apps/preview/src/**", "DESIGN.md", "README.md", "llms.txt", "e2e/record-table.spec.ts", "e2e/**"]
---

After task 004 (both change `record-table.css`). Build the amended Look of PLAN.md D54. The approved comp `apps/preview/.impeccable/mocks/record-table-calm/` is the visual spec. The behaviour of D54 does not change.

## Public API
- New `density` (`"comfortable" | "compact"`), `defaultDensity` and `onDensityChange`, controlled or left to the table like the other state. The default is `comfortable`.
- A column can show a thumbnail in its cells (an image URL per row, with the one-letter fallback).
- A currency column can move its currency to the header.
- A tag column can mark itself as the status column (it keeps the Badge; other tag columns show plain text).
- Totals are off unless the host or the person turns them on.
Record each new prop in `RecordTable.md`. The OpenUI definition gains `density` only if it fits the read-only definition; say what you chose.

## Acceptance criteria
- [ ] Comfortable rows are 56 px (`--ts-space-14`) with a 40 px thumbnail and names that wrap to two lines. Compact rows are 36 px with a 24 px thumbnail and one-line names. The Columns menu switches the density.
- [ ] Rows have hairlines in `--ts-border-subtle`. There are no column lines.
- [ ] The header is a soft `--ts-surface-secondary` band with rounded inline ends, muted 14 px labels and no dividers. The sort arrow shows on the sorted column and on header hover.
- [ ] No text in the table is semibold. The weights match the comp.
- [ ] Only the status column uses a Badge. Other tags are plain text. Warning and danger values are coloured text.
- [ ] A boolean cell shows a muted check for yes and nothing for no. The checkbox shows on row hover and on the active cell, and it still toggles by pointer and by keyboard.
- [ ] No active-cell ring at rest. The ring shows after a click in a cell or keyboard entry into the grid. All D54 keyboard behaviour still works.
- [ ] Hover tints the row, fills an editable cell and shows a chevron on picker cells.
- [ ] The currency can sit in the header (`Price · SAR`, `السعر · ر.س.`) with numbers only in the cells.
- [ ] The totals row is quiet and off by default.
- [ ] The agent header shows the squadmate and the column name, and one compact control holds the coverage and Run or Pause.
- [ ] The Card head is one rounded search-and-filter bar with a `--ts-space-3` gap above the table. No control sits flush on the element below it.
- [ ] The Columns menu switches show on and off correctly (the comp has them reversed).
- [ ] Both directions and both themes match the comp. At 390 px the first column stays pinned, the body scrolls inline and the page does not overflow.
- [ ] `RecordTable.md`, DESIGN.md (tables), README and `llms.txt` describe the Calm look, the densities and the new props.
- [ ] `pnpm run check` passes. Unit tests cover density (controlled and uncontrolled), the thumbnail fallback, the status-only Badge, the boolean display, the ring at rest, the currency header and totals off by default. `e2e/record-table.spec.ts` passes and covers the density switch and the ring after a click. The smoke checks pass for `/components/RecordTable`.
