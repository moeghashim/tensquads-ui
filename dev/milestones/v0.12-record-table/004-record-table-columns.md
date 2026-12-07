---
id: 004
title: RecordTable filters and column tools
milestone: v0.12-record-table
category: component
priority: medium
files: ["packages/ui/src/react/RecordTable/**", "packages/ui/src/styles/record-table.css", "apps/preview/src/**", "e2e/**", "llms.txt"]
---

Add the filter bar, the column menu and the Columns panel to `RecordTable` (PLAN.md D54), after task 003. Adapt Signalt's `header.tsx`, `filters.tsx`, `logic.ts` and `reorder.ts`. The comp states `column-menu`, `columns` and `empty` are the visual spec.

## Public API
- Controlled or uncontrolled pairs: `filters` / `defaultFilters` / `onFiltersChange`, `columnOrder` / `defaultColumnOrder` / `onColumnOrderChange`, `hiddenColumns` / `defaultHiddenColumns` / `onHiddenColumnsChange`.
- `onColumnFilter(columnId)`: return true when the host filters by itself (for example on the server).
- `RecordTable.FilterBar` and `RecordTable.ColumnsButton`, so a host can place them in the Card head, as in the comp.

## Acceptance criteria
- [ ] The column menu opens from each header and from the keyboard. It has Sort ascending, Sort descending, Filter, Hide column and a Totals submenu with the D54 choices. The first column cannot be hidden.
- [ ] Filters by type: text (contains, does not contain, is, is not, empty, not empty), number and currency (equal, greater than, less than, empty, not empty), tag (is, is not), boolean (is true, is false) and date. Each filter shows as a chip in the filter bar with its column, operator and value, and can be edited or removed; Clear removes all. The Filter button shows the count.
- [ ] With no matching rows the table shows the `empty` slot (an EmptyState with Clear filters in the template), and the header and filter bar stay.
- [ ] The Columns panel (our Popover) lists every column with a Switch and a drag handle. The first column is pinned and cannot move or hide. Columns move by pointer drag and by Alt+Up and Alt+Down, with the `createReorder` announcements. A moved column uses the D36 reorder recipe; reduced motion fades.
- [ ] Column headers can also be dragged to a new place by pointer. In RTL every drag and arrow mirrors.
- [ ] `RecordTable.md` documents filters, the column menu and the Columns panel, with the keyboard table.
- [ ] `pnpm run check` passes. `e2e/record-table.spec.ts` covers the column menu, each filter type, Clear, the empty slot, hiding and reordering by keyboard. The smoke checks for `/components/RecordTable` pass.
