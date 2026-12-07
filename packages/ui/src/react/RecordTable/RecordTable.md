# RecordTable

`RecordTable` is a dense record grid with typed display cells, pinned header, first column and totals row, sorting, row selection, keyboard navigation, row virtualization, and a row context menu.

## When to use

- Use `RecordTable` for dense catalogs, inventory sheets, and multi-row workflows that need typed columns, sorting, totals, multi-row selection, keyboard cell navigation, or hundreds of virtualized rows.
- Use [DataTable](../DataTable/DataTable.md) for simple read-only lists with up to six columns and single-row selection.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `data` | `T[]` | Records to display. |
| `getRowId` | `(row: T) => string` | Returns a stable string ID for each record. |
| `columns` | `RecordColumn<T>[]` | Column definitions (`id`, `header`, `type`, `accessor`, `width`, `aggregate`, `currency`, `options`, `cell`, `detail`, `detailMono`, `format`, `align`). |
| `aria-label` | `string` | Accessible name for the `<table role="grid">`. Defaults to `"Records"` or `"السجلات"`. |
| `locale` | `"en" \| "ar"` | Formats numbers, currencies, dates, and totals (`en-US` or `ar-EG-u-nu-arab`). |
| `sort` / `defaultSort` / `onSortChange` | `SortState` | Controlled or uncontrolled column sort (`{ columnId, direction } \| null`). |
| `selection` / `defaultSelection` / `onSelectionChange` | `string[]` | Controlled or uncontrolled selected row IDs. |
| `activeCell` / `defaultActiveCell` / `onActiveCellChange` | `CellRef \| null` | Controlled or uncontrolled active cell (`{ rowId, columnId }`). |
| `aggregates` / `defaultAggregates` / `onAggregatesChange` | `Record<string, Aggregate>` | Controlled or uncontrolled totals calculation per column. |
| `onRowOpen` | `(rowId: string) => void` | Called when the first column title chip is pressed or Enter is pressed on a first-column cell. |
| `rowMenu` | `(target: RowMenuTarget) => ReactNode` | Returns `MenuItem` elements for right-click, long press, or `Shift+F10`. |
| `empty` | `ReactNode` | Rendered when `data` is empty (typically [EmptyState](../EmptyState/EmptyState.md)). |
| `selectable` | `boolean` | Shows the checkbox column and enables Space/Shift+click selection. Defaults to `true`. |
| `maxHeight` | `number \| string` | Constrains the scroll container height for vertical scrolling and virtualization. |
| `children` | `ReactNode` | Accepts `RecordTable.Footer` for an action row below the totals row. |

## Column types

`RecordColumn<T>` supports `"text"`, `"number"`, `"currency"`, `"url"`, `"person"`, `"tag"`, `"date"`, and `"boolean"`. Numbers and currencies use tabular numerals aligned to the inline end. Currency columns default to `"SAR"` and format with `Intl.NumberFormat` unless `format` is provided. Person columns render an [Avatar](../Avatar/Avatar.md) with initials and name. Tag columns render a [Badge](../Badge/Badge.md) using the matching option's tone. Boolean columns render a read-only [Checkbox](../Checkbox/Checkbox.md) (empty values render blank).

The first column displays an initials tile alongside the title chip when its formatted value is nonempty and no custom `cell` renderer is provided. An optional second detail line is configured with `detail` (`(row: T) => string`) and `detailMono` (`boolean`, for monospaced values such as SKUs at `text-xs` in the secondary colour) while keeping the 36 px row height.

## Sorting and totals

Activating a column header cycles through ascending, descending, and unsorted order. Sorting uses accessor values rather than formatted text, and empty values stay last in both directions. Unsorted order follows `data`.

Totals use `aggregates[columnId]`, then the column's `aggregate`. The default is `"count"` for the first column and `"none"` for the others. The menu offers `"none"`, `"count"`, `"empty"`, `"filled"`, and `"percentFilled"`; number and currency columns also offer `"sum"`, `"avg"`, `"min"`, and `"max"`. Empty means `null`, `undefined`, or an empty string. Numeric calculations use number values and show an em dash when none are available. Totals include all supplied rows, including rows outside the virtualized viewport.

In React tables, totals cells without a calculation stay visually blank until hovered or focused, when they show Calculate. Each control keeps an accessible name while its prompt is hidden. Configured totals remain visible.

## Keyboard and accessibility

- The grid uses a semantic `<table role="grid">` with `aria-rowcount`, `aria-colcount`, `aria-sort` on column headers, `aria-rowindex` on rows, and `aria-colindex` on cells so assistive technology knows each cell's position when rows are virtualized. Selection enables `aria-multiselectable`.
- One Tab stop enters the grid (`createGridFocus`). Arrow keys move between cells and follow screen direction in RTL. `Home` and `End` move to the row ends; `Ctrl`/`Cmd` + `Home` or `End` move to the first and last cells; `PageUp` and `PageDown` move one page.
- Arrow keys also reach the header, selection column, and totals. Press `Enter` or `Space` on a header to sort, on a selection cell to toggle its checkbox, or on an interactive total to open its menu.
- Pressing `Enter` on a first-column cell calls `onRowOpen`. Pressing `Space` on a cell toggles selection for that row. `Shift` + click on a row checkbox selects a range.
- `Shift+F10`, the ContextMenu key, right-click, or long press opens `rowMenu`. Destructive menu items marked with `data-agent-confirm` keep that attribute for the agent bridge.

## Motion

- Selection checkboxes use the drawn mark recipe from [Checkbox](../Checkbox/Checkbox.md).
- Context and totals menus use the standard popup enter and exit transitions from [Menu](../Menu/Menu.md). Reduced motion replaces movement with a fade.

## OpenUI

`RecordTable` provides a read-only OpenUI definition: `RecordTable(label, columns, rows, sort, locale)`. Columns declare `id`, `header`, `type`, and optional `aggregate`, `currency`, `align`, and `options`. Rows pass `id` and `cells` with string, number, boolean, or null values. Streamed tables omit selection checkboxes and menus, and display static totals using each column's `aggregate`. Header sorting remains interactive; a changed streamed `sort` replaces the local sort choice.

```tsx
import { MenuItem, RecordTable, type RecordColumn } from "@tensquads/ui/react";

type Product = { id: string; name: string; price: number; stock: number; status: string };

const columns: RecordColumn<Product>[] = [
  { id: "name", header: "Product", type: "text", accessor: (r) => r.name, aggregate: "count" },
  { id: "price", header: "Price", type: "currency", currency: "SAR", accessor: (r) => r.price, aggregate: "avg" },
  { id: "stock", header: "Stock", type: "number", accessor: (r) => r.stock, aggregate: "sum" },
  {
    id: "status",
    header: "Status",
    type: "tag",
    accessor: (r) => r.status,
    options: [
      { value: "Live", tone: "success" },
      { value: "Draft", tone: "default" },
    ],
  },
];

<RecordTable
  aria-label="Products"
  data={products}
  getRowId={(r) => r.id}
  columns={columns}
  onRowOpen={(id) => console.log("Open", id)}
  rowMenu={({ rowIds }) => (
    <MenuItem data-agent-confirm={`Delete ${rowIds.length} products`}>Delete</MenuItem>
  )}
/>;
```

Credits: `RecordTable` is adapted from Signalt's record table (`github.com/Codehagen/Table`, MIT).
