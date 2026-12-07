---
id: 002
title: RecordTable core grid
milestone: v0.12-record-table
category: component
priority: high
files: ["packages/ui/src/react/RecordTable/**", "packages/ui/src/styles/record-table.css", "packages/ui/src/styles/styles.css", "packages/ui/src/react/index.ts", "packages/ui/src/openui/registry.ts", "apps/preview/src/**", "e2e/**", "THIRD_PARTY_NOTICES.md", "package.json", "README.md", "llms.txt"]
---

Build the read side of `RecordTable` (PLAN.md D54). The comp `apps/preview/.impeccable/mocks/record-table/` (Option A) is the visual spec; its `RECORD_TABLE_CSS` block is the reference for the styles. The source to adapt is Signalt's table, `Codehagen/Table` at commit `12a58460`, folder `registry/record-table/` and `components/records/record-table/virtual.tsx`. Read its `types.ts` first. Editing (task 003), the filter bar and column tools (task 004) and the agent column (task 005) come later; leave clear seams for them.

## Public API
- `RecordTable<T>` with `data`, `getRowId`, `columns`, `aria-label`, `locale` (`en` or `ar`, as BarChart), `className` and `children`.
- `RecordColumn<T>`: `id`, `header`, `type` (`text`, `number`, `currency`, `url`, `person`, `tag`, `date`, `boolean`; `agent` arrives in task 005), `accessor`, `width`, `aggregate`, `options` (tag and person values with a Badge tone), `cell` (custom rendering), `format`, `align`.
- Controlled or uncontrolled pairs: `sort` / `defaultSort` / `onSortChange`, `selection` / `defaultSelection` / `onSelectionChange`, `activeCell` / `defaultActiveCell` / `onActiveCellChange`, and `aggregates` / `defaultAggregates` / `onAggregatesChange` (the totals choice per column).
- `onRowOpen(rowId)`, `rowMenu(target)` (returns our `MenuItem`s; target has `rowId`, `rowIds` and `columnId`), `empty` (a node, normally an EmptyState), `RecordTable.Footer` (for example "Add product").

## Acceptance criteria
- [ ] The grid is a real `<table role="grid">` with a name, column headers with `aria-sort`, and cells with `aria-colindex` and `aria-rowindex`, so screen readers know their place when only the visible rows render.
- [ ] Only the visible rows render (`createVirtualizer`). With 1,000 rows, fewer than 60 body rows are in the DOM, and scrolling to the end shows the last row.
- [ ] The header, the first column and the totals row stay in place while the body scrolls. The first column shows its edge line when the body is scrolled inline. In RTL the first column is on the right.
- [ ] Display cells for every type: text, number and currency (tabular, at the inline end, `Intl` for the locale with Arabic-Indic digits in Arabic), url, person (Avatar and name), tag (Badge with the option tone), date and boolean (a read-only Checkbox). The first column shows the title chip; pressing it, or Enter on it, calls `onRowOpen`.
- [ ] Keyboard (`createGridFocus`): one Tab stop. Arrows move the active cell and follow the screen in RTL. Home and End go to the row ends, Ctrl/Cmd+Home and End go to the first and last cell, Page Up and Page Down move one page. The active cell is the 2 px `ring` box from the comp.
- [ ] Sort: pressing a header sorts ascending, then descending, then not sorted. `aria-sort` follows. Numbers, dates and text sort by value, not by the formatted string.
- [ ] Totals row: count, empty, filled, percent filled, sum, average, minimum and maximum, formatted for the locale. The choice comes from `aggregates` or the column's `aggregate`.
- [ ] Selection: a checkbox column with a header checkbox in the mixed state, Space on a row toggles it, Shift+click selects a range.
- [ ] Row menu on right-click, long press and Shift+F10, built on our Menu. A delete item that the host marks with `data-agent-confirm` keeps the attribute.
- [ ] The four component files, English and Arabic fixtures, the registry line, a read-only OpenUI definition (typed columns, rows, sort and totals; no editing, selection or menus), an entry in the Data group of the `/components` catalog, and `llms.txt`. `RecordTable.md` follows the fixed doc sections, says when to use DataTable instead, and says that the component is adapted from Signalt's table (MIT).
- [ ] Credits: `THIRD_PARTY_NOTICES.md` at the root holds Signalt's MIT notice and is listed in the package `files`. Each adapted file starts with a one-line comment that names the source and the licence. The README Credits and `apps/preview/src/credits.ts` name Signalt's table in English and Arabic.
- [ ] Only tokens and logical properties in `record-table.css`; text is never smaller than `--ts-text-xs-font-size`. No new dependency. Icons from `icons.ts` only.
- [ ] `pnpm run check` passes. A new `e2e/record-table.spec.ts` (en, light) covers the keyboard, sort, selection, the row menu and virtualization; one RTL test covers the arrow keys in Arabic. `SMOKE_ROUTES='["/components/RecordTable"]'` passes for the smoke specs, and the OpenUI round trip passes in both locales.
- [ ] The PR has screenshots of `/components/RecordTable` in en and ar, light and dark, at 1440 and 390 px.
