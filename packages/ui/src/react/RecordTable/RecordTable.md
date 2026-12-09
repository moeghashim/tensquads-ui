# RecordTable

`RecordTable` is a dense record grid with typed display cells, inline editing, searchable pickers, cell save marks, a selection bar, column menus, typed filters with a filter bar, column hiding and reordering, pinned header, first column and totals row, sorting, row selection, keyboard navigation, row virtualization, and a row context menu.

## When to use

- Use `RecordTable` for dense catalogs, inventory sheets, and multi-row workflows that need inline editing, typed columns, sorting, totals, multi-row selection, keyboard cell navigation, or hundreds of virtualized rows.
- Use [DataTable](../DataTable/DataTable.md) for simple read-only lists with up to six columns and single-row selection.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `data` | `T[]` | Records to display. |
| `getRowId` | `(row: T) => string` | Returns a stable string ID for each record. |
| `columns` | `RecordColumn<T>[]` | Column definitions (`id`, `header`, `type`, `accessor`, `width`, `editable`, `inputType`, `aggregate`, `currency`, `options`, `cell`, `detail`, `detailMono`, `format`, `align`, `squadmate`, `agentState`, `running`, `onRun`, `onPause`, `onCellRetry`). |
| `aria-label` | `string` | Accessible name for the `<table role="grid">`. Defaults to `"Records"` or `"السجلات"`. |
| `locale` | `"en" \| "ar"` | Formats numbers, currencies, dates, and totals (`en-US` or `ar-EG-u-nu-arab`). |
| `sort` / `defaultSort` / `onSortChange` | `SortState` | Controlled or uncontrolled column sort (`{ columnId, direction } \| null`). |
| `filters` / `defaultFilters` / `onFiltersChange` | `ColumnFilter[]` | Controlled or uncontrolled column filters (`{ id, columnId, operator, value }`). |
| `onColumnFilter` | `(columnId: string) => boolean` | Return `true` when the host filters that column itself (for example on the server). `RecordTable` keeps the filter chip but skips client-side row filtering for that column. |
| `columnOrder` / `defaultColumnOrder` / `onColumnOrderChange` | `string[]` | Controlled or uncontrolled column ID order. The first column always stays pinned first. |
| `hiddenColumns` / `defaultHiddenColumns` / `onHiddenColumnsChange` | `string[]` | Controlled or uncontrolled hidden column IDs. The first column cannot be hidden. |
| `selection` / `defaultSelection` / `onSelectionChange` | `string[]` | Controlled or uncontrolled selected row IDs. |
| `activeCell` / `defaultActiveCell` / `onActiveCellChange` | `CellRef \| null` | Controlled or uncontrolled active cell (`{ rowId, columnId }`). |
| `aggregates` / `defaultAggregates` / `onAggregatesChange` | `Record<string, Aggregate>` | Controlled or uncontrolled totals calculation per column. |
| `onCellCommit` | `(rowId: string, columnId: string, value: string \| boolean) => void` | Called when an inline edit or boolean toggle commits a valid value. |
| `onCellRetry` | `(rowId: string, columnId: string) => void` | Called when Retry is activated on a failed `agent` cell. |
| `cellStatus` | `Record<string, "saving" \| "saved">` | Per-cell save mark keyed by `"${rowId}:${columnId}"`. `"saving"` appears after 150 ms; `"saved"` draws a check mark and fades out. |
| `selectionBar` | `(target: SelectionBarTarget) => ReactNode` | Actions rendered in the selection bar while one or more rows are selected (`target.rowIds`). |
| `onRowOpen` | `(rowId: string) => void` | Called when the first column title chip is pressed or Enter is pressed on a read-only first-column cell, except failed agent cells (see [Agent column](#agent-column)). |
| `rowMenu` | `(target: RowMenuTarget) => ReactNode` | Returns `MenuItem` elements for right-click, long press, or `Shift+F10`. |
| `empty` | `ReactNode` | Rendered when no rows remain after filtering (typically [EmptyState](../EmptyState/EmptyState.md)). |
| `selectable` | `boolean` | Shows the checkbox column and enables Space, Shift+click, Shift+arrows, and drag selection. Defaults to `true`. |
| `maxHeight` | `number \| string` | Constrains the scroll container height for vertical scrolling and virtualization. |
| `children` | `ReactNode` | Accepts `RecordTable.Footer` for an action row below the totals row. |

## Column types

`RecordColumn<T>` supports `"text"`, `"number"`, `"currency"`, `"url"`, `"person"`, `"tag"`, `"date"`, `"boolean"`, and `"agent"`. Numbers and currencies use tabular numerals aligned to the inline end. Currency columns default to `"SAR"` and format with `Intl.NumberFormat` unless `format` is provided. Person columns render an [Avatar](../Avatar/Avatar.md) with initials and name. Tag columns render a [Badge](../Badge/Badge.md) using the matching option's tone. Boolean columns render a [Checkbox](../Checkbox/Checkbox.md) (empty values render blank). For agent cell states and header controls, see [Agent column](#agent-column).

## Agent column

Set `type: "agent"` on a column with `squadmate` (a squadmate slug), `agentState(row)` (`"queued"`, `"running"`, `"done"`, or `"failed"`), `running`, `onRun`, `onPause`, and `onCellRetry(rowId, columnId)` (on the table or column). The table never starts or stops work by itself; it only calls the host. If `agentState` is omitted, an empty accessor value resolves to `queued` and a non-empty value to `done`. A column-level `onCellRetry` takes precedence over the table-level callback.

Retry also works when the agent column is first. A failed first-column agent cell shows Retry instead of the title chip that opens the record. Activating Retry calls `onCellRetry` without calling `onRowOpen`.

- **Header**: renders [Squadmate](../Squadmate/Squadmate.md), the column name (with full text in `title` when narrowed), coverage (`"28 of 40"`, formatted with locale digits, counting non-empty accessor values among all matching rows, including those outside the virtualized viewport), and `Run`, or `Pause` while `running`. Agent columns default to a wider width (`310px`) so the full header name shows on desktop without clipping the coverage or button.
- **Cell states**: `done` shows the truncated text with its full text in `title`; `running` shows a [Skeleton](../Skeleton/Skeleton.md) line and `"Running"` in the running colour; `queued` shows the clock icon and `"Queued"`; `failed` shows `"Failed"` in the danger colour and a `Retry` button. Pending and failed states have word labels; completed cells show their result text. State transitions are announced politely through a single `aria-live="polite"` status region per table.
- **Text direction**: completed text uses `dir="auto"` and aligns to its own start edge. Arabic results read right to left in an English grid, and English results read left to right in an Arabic grid. Controls and state labels follow the page direction.
- **Keyboard**: `Run`/`Pause` and `Retry` are grid controls within the single grid Tab stop; pressing `Enter` or `Space` on the agent header activates `Run`/`Pause`, and pressing `Enter` or `Space` on a failed agent cell activates `Retry`. Inline editing does not apply to agent cells.

The first column displays an initials tile alongside the title chip when its formatted value is nonempty and no custom `cell` renderer is provided. Title tiles and person avatars follow the [DataTable initials rule](../DataTable/DataTable.md). An optional second detail line is configured with `detail` (`(row: T) => string`) and `detailMono` (`boolean`, for monospaced values such as SKUs at `text-xs` in the secondary colour) while keeping the 36 px row height.

## Inline editing and save marks

Set `editable: true` on a column and handle `onCellCommit(rowId, columnId, value)` to let the host save changes:

The host must update `data` after a commit. Input editors and pickers commit strings, including number and currency editors; convert numeric strings to numbers before storing them. Boolean cells commit booleans. Numeric input accepts Arabic-Indic and Persian digits and the Arabic decimal separator, and normalizes them before committing. Empty numeric input commits an empty string; the host decides how to store it.

- **Text, number, currency, url, and date** columns edit in an [Input](../Input/Input.md) wrapped in a [Field](../Field/Field.md). `inputType` (`"text"`, `"email"`, `"tel"`, `"url"`, `"numeric"`, `"decimal"`) overrides the default `type` and `inputMode` (`decimal` for numbers and prices, `url` for URLs, `date` for dates). Numeric editors display the raw number rather than the formatted string. An invalid number does not commit and displays the Field invalid style and error message.
- **Tag and person** columns with `options` open a searchable [Combobox](../Combobox/Combobox.md) showing the option tones or avatars, with the current value checked.
- **Boolean** columns toggle immediately on click or `Space` and commit the new boolean value.
- **`cellStatus`** displays a pulsing saving dot after 150 ms for `"saving"` and a drawn green check mark that fades out for `"saved"`. The host owns the save lifecycle and sets `cellStatus` keys as `"${rowId}:${columnId}"`.

Native date editors initialize supported timestamps and ISO date strings as `YYYY-MM-DD` and commit that date string. Clicking outside an input editor commits a valid draft. Pickers commit only when an option is chosen; clicking outside dismisses the search without changing the value.

## Selection bar

Pass `selectionBar={({ rowIds }) => ...}` to display a bar above the table whenever rows are selected. The bar renders the localized selected count, a Clear button, and the returned actions. Destructive actions such as Delete should carry `data-agent-confirm` with the number of selected rows so the agent bridge requires confirmation.

## Sorting, column menu, and totals

Activating a non-agent column header in a React table opens the column menu with Sort ascending, Sort descending, Filter, Hide column, and a Totals submenu. The first column is pinned and its Hide column action is disabled. Sorting uses accessor values rather than formatted text, and empty values stay last in both directions. Unsorted order follows `data`.

Totals use `aggregates[columnId]`, then the column's `aggregate`. The default is `"count"` for the first column and `"none"` for the others. Both the column menu's Totals submenu and the totals row offer `"none"`, `"count"`, `"empty"`, `"filled"`, and `"percentFilled"`; number and currency columns also offer `"sum"`, `"avg"`, `"min"`, and `"max"`. Empty means `null`, `undefined`, or an empty string. Numeric calculations use number values and show an em dash when none are available. Totals include all matching rows, including rows outside the virtualized viewport.

In React tables, totals cells without a calculation stay visually blank until hovered or focused, when they show Calculate. Each control keeps an accessible name while its prompt is hidden. Configured totals remain visible.

## Filters and filter bar

`RecordTable.FilterBar` provides the Filter button only. Use it in the `Card` head (`actions`) to render the Filter button with a localized active-filter count badge and add-filter popover. When one or more filters are active, `RecordTable` renders the filter bar above the table with one chip per filter, `+ Add filter`, and `Clear`. Press a chip to edit its operator or value, press its remove button to remove it, or press `Clear` to remove all filters. Values and counts format with locale digits (`ar-EG-u-nu-arab` in Arabic).

At narrow widths, chips wrap within the filter bar. Long values truncate first, then column names, while operators retain their width and the remove button stays visible in both directions. The edit button retains the full label as its accessible name and tooltip.

In the Card head, pass `columns`, `locale`, and the same controlled `filters` and `onFiltersChange` to both `RecordTable.FilterBar` and `RecordTable`. The button has its own state when rendered outside the table; `defaultFilters` alone does not connect them. Inside `RecordTable.Footer`, the button inherits the table's columns, locale, and filter state when those props are omitted.

Rows must match every active client-side filter. Filtering runs before sorting and totals. Text, URL, and agent comparisons ignore case and trim the filter value. Filters remain active when their column is hidden.

Operators depend on the column type:

- **Text, URL, and agent**: `contains`, `notContains`, `is`, `isNot`, `empty`, `notEmpty`.
- **Number and currency**: `eq` (equal), `gt` (greater than), `lt` (less than), `empty`, `notEmpty`. Numeric filter input accepts Arabic-Indic digits.
- **Tag**: `is`, `isNot` (exact option values, including case and whitespace).
- **Person**: `is`, `isNot` (exact option values, including case and whitespace), `empty`, `notEmpty`.
- **Boolean**: `isTrue`, `isFalse`. Both exclude empty cells.
- **Date**: `is`, `before`, `after`, `empty`, `notEmpty` (compared by UTC calendar day).

When no rows match the active filters, the table body displays the `empty` slot while the column headers and filter bar stay visible.

## Columns panel and reordering

Use `RecordTable.ColumnsButton` in the `Card` head (`actions`) to open the Columns popover. It lists every column with a visibility [Switch](../Switch/Switch.md) and a drag handle. The first column stays pinned and cannot move or hide. Reorder columns in the panel by pointer drag or by pressing `Alt+ArrowUp` and `Alt+ArrowDown` on a drag handle, which announces the new position through `@ui-sdk/core` `createReorder`.

In the Card head, pass `columns`, `locale`, and the same controlled `columnOrder` / `onColumnOrderChange` and `hiddenColumns` / `onHiddenColumnsChange` to both `RecordTable.ColumnsButton` and `RecordTable`. The panel's `defaultColumnOrder` and `defaultHiddenColumns` initialize only its own state outside the table. Inside `RecordTable.Footer`, omitted props inherit the corresponding table state. Controlled order changes persist only when the host updates `columnOrder`.

Movable column headers can also be dragged to a new position by pointer directly in the table header. In RTL, drags and arrow keys mirror along the inline axis.

## Keyboard and accessibility

- The grid uses a semantic `<table role="grid">` with `aria-rowcount`, `aria-colcount`, `aria-sort` on column headers, `aria-rowindex` on rows, and `aria-colindex` on cells so assistive technology knows each cell's position when rows are virtualized. Selection enables `aria-multiselectable`.
- One Tab stop enters the grid (`createGridFocus`). Arrow keys move between cells and follow screen direction in RTL.
- Pressing and dragging over the checkbox column selects or deselects every row passed.

During IME composition, composing key events do not start editing from a grid cell or trigger the input editor's Enter, Escape, or Tab actions. Picker search also leaves composing Escape and Tab events to the IME. These shortcuts resume after composition ends.

| Key | Context | Action |
| --- | --- | --- |
| `ArrowUp` / `ArrowDown` / `ArrowLeft` / `ArrowRight` | Grid cell | Move active cell in screen direction (RTL-aware). |
| `Home` / `End` | Grid cell | Move to start or end of the current row. |
| `Ctrl`/`Cmd` + `Home` / `End` | Grid cell | Move to the first or last cell in the grid. |
| `PageUp` / `PageDown` | Grid cell | Move one page up or down. |
| `Enter` or `F2` | Editable cell | Start inline editing or open the option picker. |
| Printable key | Text, numeric, URL, date, tag or person editable cell | Start editing or picker search with that character. |
| `Enter` | Text editor or picker option | Commit and move to the cell below. |
| `Tab` / `Shift+Tab` | Inline editor or picker | Commit an input value or dismiss the picker and move to the inline end or inline start cell. |
| `Escape` | Inline editor or picker | Cancel and restore the previous value. |
| `Space` | Editable boolean cell | Toggle value and commit immediately. |
| `Space` | Data cell | Toggle selection for the current row. |
| `Shift+ArrowUp` / `Shift+ArrowDown` | Checkbox column | Extend row selection along the checkbox column. |
| `Enter` | Read-only first-column cell with `onRowOpen`, except failed agent cells | Open the record. |
| `Enter` or `Space` | Column header cell | Open the column menu, or activate `Run`/`Pause` on an `agent` column header. |
| `Enter` or `Space` | Failed `agent` cell | Activate `Retry` for that cell. |
| `Alt+ArrowUp` / `Alt+ArrowDown` | Columns panel drag handle | Move the column up or down and announce the new position. |
| `Shift+F10` or `ContextMenu` | Row cell | Open `rowMenu` for the row or current selection. |

When `Enter`, `Tab`, or `Shift+Tab` moves focus after editing, the table scrolls to reveal the destination cell. Movement stops at the first or last row or column; `Tab` does not wrap to another row.

## Motion

- Selection checkboxes use the drawn mark recipe from [Checkbox](../Checkbox/Checkbox.md).
- Saved cell marks use the drawn mark recipe and fade out. Under reduced motion, the check fades in and out without stroke drawing.
- The selection bar enters and exits with the standard enter and exit recipe. Under reduced motion, it fades without travel.
- Moved columns use the D36 reorder recipe (sliding along the moved axis); reduced motion replaces movement with a fade.
- Context, column, picker, filter, columns, and totals popups use the standard popup enter and exit transitions. Reduced motion replaces movement with a fade.

## OpenUI

`RecordTable` provides a read-only OpenUI definition: `RecordTable(label, columns, rows, sort, locale)`. Columns declare `id`, `header`, `type`, and optional `aggregate`, `currency`, `align`, and `options`. Rows pass `id` and `cells` with string, number, boolean, or null values. Streamed tables omit editing, selection checkboxes, selection bars, and menus, and display static totals using each column's `aggregate`. Header sorting remains interactive; a changed streamed `sort` replaces the local sort choice. The OpenUI schema supports the non-agent column types only; agent job controls require a React host.

```tsx
import { Button, MenuItem, RecordTable, type CellSaveStatus, type RecordColumn } from "@tensquads/ui/react";
import { useState } from "react";

type Product = { id: string; name: string; price: number; stock: number; status: string };

const columns: RecordColumn<Product>[] = [
  { id: "name", header: "Product", type: "text", accessor: (r) => r.name, aggregate: "count" },
  { id: "price", header: "Price", type: "currency", currency: "SAR", editable: true, accessor: (r) => r.price, aggregate: "avg" },
  { id: "stock", header: "Stock", type: "number", editable: true, inputType: "numeric", accessor: (r) => r.stock, aggregate: "sum" },
  {
    id: "status",
    header: "Status",
    type: "tag",
    editable: true,
    accessor: (r) => r.status,
    options: [
      { value: "Live", tone: "success" },
      { value: "Draft", tone: "default" },
    ],
  },
];

function ProductsGrid({ initial }: { initial: Product[] }) {
  const [rows, setRows] = useState(initial);
  const [cellStatus, setCellStatus] = useState<Record<string, CellSaveStatus>>({});

  return (
    <RecordTable
      aria-label="Products"
      data={rows}
      getRowId={(r) => r.id}
      columns={columns}
      cellStatus={cellStatus}
      onCellCommit={(rowId, columnId, value) => {
        const nextValue = columnId === "price" || columnId === "stock" ? Number(value) : value;
        setRows((prev) => prev.map((r) => (r.id === rowId ? { ...r, [columnId]: nextValue } : r)));
        setCellStatus((prev) => ({ ...prev, [`${rowId}:${columnId}`]: "saved" }));
      }}
      selectionBar={({ rowIds }) => (
        <Button variant="danger" size="sm" data-agent-confirm={`Delete ${rowIds.length} products`}>
          Delete
        </Button>
      )}
      rowMenu={({ rowIds }) => (
        <MenuItem data-agent-confirm={`Delete ${rowIds.length} products`}>Delete</MenuItem>
      )}
    />
  );
}
```

Credits: `RecordTable` is adapted from Signalt's record table (`github.com/Codehagen/Table`, MIT).
