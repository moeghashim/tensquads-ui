# RecordTable

`RecordTable` is an editable record grid in the Calm look (PLAN.md D54) with comfortable and compact densities, row hairlines without column lines, a soft rounded header band, typed display cells, inline editing, searchable pickers, cell save marks, a selection bar, column menus, typed filters with a filter bar, column hiding and reordering, pinned header and first column, quiet opt-in totals, sorting, row selection, keyboard navigation, row virtualization, and a row context menu.

```tsx
import { Button, type CellSaveStatus, MenuItem, type RecordColumn, RecordTable } from "@tensquads/ui/react";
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

export function ProductsGrid() {
	const [rows, setRows] = useState<Product[]>([
		{ id: "p1", name: "Ceramic kettle", price: 240, stock: 18, status: "Live" },
		{ id: "p2", name: "Linen runner", price: 90, stock: 0, status: "Draft" },
	]);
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
				<MenuItem value="delete" data-agent-confirm={`Delete ${rowIds.length} products`}>
					Delete
				</MenuItem>
			)}
		/>
	);
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `data` | `T[]` | Yes | — | Records to display. |
| `getRowId` | `(row: T) => string` | Yes | — | Stable string id of a record. |
| `columns` | `RecordColumn<T>[]` | Yes | — | Column definitions. |
| `aria-label` | `string` | No | — | Name of the grid. Default is "Records" or "السجلات". |
| `locale` | `"en" \| "ar"` | No | `"en"` | Numbers, currencies, dates and totals (`en-US` or `ar-EG-u-nu-arab`). |
| `density` | `"comfortable" \| "compact"` | No | — | Controlled row density. |
| `defaultDensity` | `"comfortable" \| "compact"` | No | `"comfortable"` | Initial density. `"comfortable"` has 56 px rows, `"compact"` 36 px. |
| `onDensityChange` | `(density: "comfortable" \| "compact") => void` | No | — | Called on density change. |
| `className` | `string` | No | — | Class name on the root. |
| `children` | `ReactNode` | No | — | Takes `RecordTable.Footer` for an action row below the totals. |
| `sort` | `SortState` | No | — | Controlled column sort. |
| `defaultSort` | `SortState` | No | — | Initial sort. |
| `onSortChange` | `(sort: SortState) => void` | No | — | Called on sort change. |
| `filters` | `ColumnFilter[]` | No | — | Controlled column filters. |
| `defaultFilters` | `ColumnFilter[]` | No | — | Initial filters. |
| `onFiltersChange` | `(filters: ColumnFilter[]) => void` | No | — | Called on filter change. |
| `onColumnFilter` | `(columnId: string) => boolean` | No | — | Return `true` when the host filters that column; the chip stays and rows are not filtered locally. |
| `columnOrder` | `string[]` | No | — | Controlled column order. The first column stays first. |
| `defaultColumnOrder` | `string[]` | No | — | Initial column order. |
| `onColumnOrderChange` | `(order: string[]) => void` | No | — | Called on reorder. |
| `hiddenColumns` | `string[]` | No | — | Controlled hidden columns. The first column cannot be hidden. |
| `defaultHiddenColumns` | `string[]` | No | — | Initial hidden columns. |
| `onHiddenColumnsChange` | `(ids: string[]) => void` | No | — | Called on visibility change. |
| `selection` | `string[]` | No | — | Controlled selected row ids. |
| `defaultSelection` | `string[]` | No | — | Initial selected rows. |
| `onSelectionChange` | `(ids: string[]) => void` | No | — | Called on selection change. |
| `activeCell` | `CellRef \| null` | No | — | Controlled active cell. |
| `defaultActiveCell` | `CellRef \| null` | No | — | Initial active cell. |
| `onActiveCellChange` | `(cell: CellRef \| null) => void` | No | — | Called on active cell change. |
| `aggregates` | `Record<string, "none" \| "count" \| "empty" \| "filled" \| "percentFilled" \| "sum" \| "avg" \| "min" \| "max">` | No | — | Controlled totals calculation per column. |
| `defaultAggregates` | `Record<string, "none" \| "count" \| "empty" \| "filled" \| "percentFilled" \| "sum" \| "avg" \| "min" \| "max">` | No | — | Initial totals. |
| `onAggregatesChange` | `(aggregates: Record<string, "none" \| "count" \| "empty" \| "filled" \| "percentFilled" \| "sum" \| "avg" \| "min" \| "max">) => void` | No | — | Called on totals change. |
| `onCellCommit` | `(rowId: string, columnId: string, value: string \| boolean) => void` | No | — | Called when an edit or boolean toggle commits. |
| `onCellRetry` | `(rowId: string, columnId: string) => void` | No | — | Called for Retry on a failed agent cell. |
| `cellStatus` | `Record<string, "saving" \| "saved">` | No | — | Save mark keyed `"${rowId}:${columnId}"`: `"saving"` shows after 150 ms, `"saved"` draws a check. |
| `selectionBar` | `(target: SelectionBarTarget) => ReactNode` | No | — | Actions in the selection bar. |
| `onRowOpen` | `(rowId: string) => void` | No | — | Called from the first column title chip or Enter on a read-only first cell, except failed agent cells. |
| `rowMenu` | `(target: RowMenuTarget) => ReactNode` | No | — | `MenuItem` elements for right-click, long press or `Shift+F10`. |
| `empty` | `ReactNode` | No | — | Shown when no rows remain, such as [EmptyState](../EmptyState/EmptyState.md). |
| `selectable` | `boolean` | No | `true` | Shows checkboxes and enables Space, Shift+click, Shift+arrows and drag selection. |
| `maxHeight` | `number \| string` | No | — | Height of the scroll container, for scrolling and virtualization. |

`RecordTableDensity` is `"comfortable" | "compact"`. `CellSaveStatus` is `"saving" | "saved"`. `Aggregate` is `"none" | "count" | "empty" | "filled" | "percentFilled" | "sum" | "avg" | "min" | "max"`.

### RecordColumn

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Unique column id. |
| `header` | `string` | Yes | Header text. |
| `type` | `"text" \| "number" \| "currency" \| "url" \| "person" \| "tag" \| "date" \| "boolean" \| "agent"` | Yes | `"text" \| "number" \| "currency" \| "url" \| "person" \| "tag" \| "date" \| "boolean" \| "agent"`. |
| `accessor` | `(row: T) => string \| number \| boolean \| null \| undefined` | Yes | Cell value (`string \| number \| boolean \| null \| undefined`). |
| `width` | `number` | No | Width in pixels. |
| `editable` | `boolean` | No | Allows inline editing. |
| `inputType` | `"text" \| "email" \| "tel" \| "url" \| "numeric" \| "decimal"` | No | `"text" \| "email" \| "tel" \| "url" \| "numeric" \| "decimal"`. |
| `aggregate` | `"none" \| "count" \| "empty" \| "filled" \| "percentFilled" \| "sum" \| "avg" \| "min" \| "max"` | No | Totals calculation. |
| `currency` | `string` | No | Currency code; currency columns default to `"SAR"`. |
| `currencyInHeader` | `boolean` | No | Puts the currency unit in the header. |
| `status` | `boolean` | No | A `tag` column renders a Badge. |
| `thumbnail` | `boolean \| ((row: T) => string \| null \| undefined)` | No | Thumbnail or image URL. |
| `options` | `ColumnOption[]` | No | Picker options of `tag` and `person`. |
| `cell` | `(row: T) => ReactNode` | No | Custom cell content. |
| `detail` | `(row: T) => string` | No | Second line on the first column. |
| `detailMono` | `boolean` | No | Monospace detail line. |
| `format` | `(value: number) => string` | No | Custom number format. |
| `align` | `"start" \| "end" \| "center"` | No | `"start" \| "end" \| "center"`. |
| `squadmate` | `"petra" \| "pisa" \| "kyoto" \| "rio" \| "zurich" \| "giza" \| "machu" \| "angkor" \| "delphi" \| "sydney" \| "greenwich" \| "alexandria" \| "venice"` | No | Squadmate of an agent column. See [Squadmate](../Squadmate/Squadmate.md). |
| `agentState` | `(row: T) => "queued" \| "running" \| "done" \| "failed"` | No | `"queued" \| "running" \| "done" \| "failed"`. |
| `running` | `boolean` | No | Shows Pause instead of Run. |
| `onRun` | `() => void` | No | Run handler. |
| `onPause` | `() => void` | No | Pause handler. |
| `onCellRetry` | `(rowId: string, columnId: string) => void` | No | Overrides the table callback. |

### ColumnOption

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `value` | `string` | Yes | Option value. |
| `label` | `string` | No | Display text. |
| `tone` | `"default" \| "success" \| "warning" \| "danger" \| "info"` | No | Colour tone. See [Badge](../Badge/Badge.md). |

### CellRef

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `rowId` | `string` | Yes | Row id. |
| `columnId` | `string` | Yes | Column id. |

### SortState

`SortState` is this object or `null`.

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `columnId` | `string` | Yes | Sorted column. |
| `direction` | `"asc" \| "desc"` | Yes | Sort direction. |

### ColumnFilter

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Filter id. |
| `columnId` | `string` | Yes | Filtered column. |
| `operator` | `"contains" \| "notContains" \| "is" \| "isNot" \| "eq" \| "gt" \| "lt" \| "before" \| "after" \| "empty" \| "notEmpty" \| "isTrue" \| "isFalse"` | Yes | `"contains" \| "notContains" \| "is" \| "isNot" \| "eq" \| "gt" \| "lt" \| "before" \| "after" \| "empty" \| "notEmpty" \| "isTrue" \| "isFalse"`. |
| `value` | `string` | Yes | Filter value. |

### RowMenuTarget

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `rowId` | `string` | Yes | Row under the menu. |
| `rowIds` | `string[]` | Yes | Rows that the menu acts on. |
| `columnId` | `string \| null` | Yes | Column under the menu. |

### SelectionBarTarget

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `rowIds` | `string[]` | Yes | Selected rows. |

### RecordTable.FilterBar

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `columns` | `RecordColumn<T>[]` | No | — | Columns that can be filtered. |
| `filters` | `ColumnFilter[]` | No | — | Controlled filters. |
| `defaultFilters` | `ColumnFilter[]` | No | — | Initial filters. |
| `onFiltersChange` | `(filters: ColumnFilter[]) => void` | No | — | Called on change. |
| `locale` | `"en" \| "ar"` | No | — | Language. |
| `className` | `string` | No | — | Class name. |

### RecordTable.ColumnsButton

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `columns` | `RecordColumn<T>[]` | No | — | Columns listed in the panel. |
| `columnOrder` | `string[]` | No | — | Controlled order. |
| `defaultColumnOrder` | `string[]` | No | — | Initial order. |
| `onColumnOrderChange` | `(order: string[]) => void` | No | — | Called on reorder. |
| `hiddenColumns` | `string[]` | No | — | Controlled hidden columns. |
| `defaultHiddenColumns` | `string[]` | No | — | Initial hidden columns. |
| `onHiddenColumnsChange` | `(ids: string[]) => void` | No | — | Called on visibility change. |
| `density` | `"comfortable" \| "compact"` | No | — | Controlled density. |
| `defaultDensity` | `"comfortable" \| "compact"` | No | — | Initial density. |
| `onDensityChange` | `(density: "comfortable" \| "compact") => void` | No | — | Called on density change. |
| `locale` | `"en" \| "ar"` | No | — | Language. |
| `className` | `string` | No | — | Class name. |

### RecordTable.Footer

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | Yes | — | Content below the grid. |

## When to use

- Use `RecordTable` for product catalogs, inventory grids, and multi-row workflows that need inline editing, typed columns, sorting, optional totals, multi-row selection, keyboard cell navigation, or hundreds of virtualized rows.
- Use [DataTable](../DataTable/DataTable.md) for simple read-only lists with up to six columns and single-row selection.

## Column types and Calm look

`RecordColumn<T>` supports `"text"`, `"number"`, `"currency"`, `"url"`, `"person"`, `"tag"`, `"date"`, `"boolean"`, and `"agent"`.

`RecordColumn.width` is a number of pixels. For example, set `width: 180` for a 180-pixel column.

- **Surface and typography**: rows use `--ts-border-subtle` hairlines with no column lines. The header is a `--ts-surface-secondary` band with rounded inline ends, muted 14 px labels, and no dividers; the sort arrow shows on the sorted column and on header hover. Nothing in the table uses semibold weight (`600`).
- **Thumbnails**: set `thumbnail: true` or `thumbnail: (row) => imageUrl | null` on the first column, or another `text` or `url` column, to render a thumbnail sized for the [row density](#when-to-use). Custom `cell` renderers own their thumbnail presentation. When no image URL is returned or the image fails to load, the slot shows a soft tile with the cell's one-letter uppercase fallback.
- **Numbers and currencies**: tabular numerals aligned to the inline end. Currency columns default to `"SAR"` and format with `Intl.NumberFormat` unless `format` is provided. Set `currencyInHeader: true` to display the currency unit in the header (`Price · SAR`, `السعر، ر.س.`) and plain formatted numbers in cells and numeric totals.
- **Tags and status**: only a `tag` column marked `status: true` renders a [Badge](../Badge/Badge.md) (at weight 500). Other `tag` columns render plain text, with `"warning"`, `"danger"`, `"success"`, and `"info"` option tones shown as coloured text.
- **Person**: renders an [Avatar](../Avatar/Avatar.md) with initials and name.
- **Boolean**: at rest, shows a muted check for `true` and nothing for `false`. On row hover, on the active cell, or on focus, the [Checkbox](../Checkbox/Checkbox.md) appears and toggles by pointer or `Space`.
- **Hover and active ring**: hovering tints the row, fills editable cells, and reveals a chevron on editable picker (`tag` and `person`) cells. No active-cell ring shows at rest; the 2 px `--ts-ring` box appears after clicking a cell or entering the grid by keyboard.
- **Unified Card head**: place the table in a raised `Card` and the search `Input`, `RecordTable.FilterBar`, and `RecordTable.ColumnsButton` inside `.ts-rt-head` / `.ts-rt-bar` above the table for one rounded search-and-filter bar with a `--ts-space-3` gap above the header band. Place the page's primary action in the `PageHeader`. For agent cell states and header controls, see [Agent column](#agent-column).
- **Text values**: default `text` cells keep the full raw value in `title` when text is clipped. Custom `cell` renderers own their tooltip presentation.
- **Narrow layout**: follow the [responsive RecordTable rules](../../../../../DESIGN.md#42-list-and-table). Desktop widths stay unchanged. Scrolling the body inline shows the pinned edge line.

## Agent column

Set `type: "agent"` on a column with `squadmate` (a squadmate slug), `agentState(row)` (`"queued"`, `"running"`, `"done"`, or `"failed"`), `running`, `onRun`, `onPause`, and `onCellRetry(rowId, columnId)` (on the table or column). The table never starts or stops work by itself; it only calls the host. If `agentState` is omitted, an empty accessor value resolves to `queued` and a non-empty value to `done`. A column-level `onCellRetry` takes precedence over the table-level callback.

Retry also works when the agent column is first. A failed first-column agent cell shows Retry instead of the title chip that opens the record. Activating Retry calls `onCellRetry` without calling `onRowOpen`.

- **Header**: renders [Squadmate](../Squadmate/Squadmate.md), the column name (with full text in `title` when narrowed), and one compact pill control holding the Run or Pause icon alongside localized coverage (`"28/40"` / `"٢٨/٤٠"`, counting non-empty accessor values among all matching rows, including those outside the virtualized viewport). Agent columns default to `310` pixels so the full header name shows on desktop without clipping the control.
- **Cell states**: `done` shows the truncated text with its full text in `title`; `running` shows a [Skeleton](../Skeleton/Skeleton.md) line and `"Running"` in the running colour; `queued` shows the clock icon and `"Queued"`; `failed` shows `"Failed"` in the danger colour and a `Retry` button. Pending and failed states have word labels; completed cells show their result text. State transitions are announced politely through a single `aria-live="polite"` status region per table.
- **Text direction**: completed text uses `dir="auto"` and aligns to its own start edge. Arabic results read right to left in an English grid, and English results read left to right in an Arabic grid. Controls and state labels follow the page direction.
- **Keyboard**: `Run`/`Pause` and `Retry` are grid controls within the single grid Tab stop; pressing `Enter` or `Space` on the agent header activates `Run`/`Pause`, and pressing `Enter` or `Space` on a failed agent cell activates `Retry`. Inline editing does not apply to agent cells.

An optional second detail line on the first column can still be configured with `detail` (`(row: T) => string`) and `detailMono` (`boolean`).

## Inline editing and save marks

Set `editable: true` on a column and handle `onCellCommit(rowId, columnId, value)` to let the host save changes:

The host must update `data` after a commit. Input editors and pickers commit strings, including number and currency editors; convert numeric strings to numbers before storing them. Boolean cells commit booleans. Numeric input accepts Arabic-Indic and Persian digits and the Arabic decimal separator, and normalizes them before committing. Empty numeric input commits an empty string; the host decides how to store it.

- **Text, number, currency, url, and date** columns edit in an [Input](../Input/Input.md) wrapped in a [Field](../Field/Field.md). `inputType` (`"text"`, `"email"`, `"tel"`, `"url"`, `"numeric"`, `"decimal"`) overrides the default `type` and `inputMode` (`decimal` for numbers and prices, `url` for URLs, `date` for dates). Numeric editors display the raw number rather than the formatted string. An invalid number does not commit and displays the Field invalid style and error message. Edits to `currency` (money or price) columns carry `data-agent-confirm` naming the column and row in the active locale so the UI SDK agent bridge requires a person's confirmation (PLAN.md D31).
- **Tag and person** columns with `options` open a searchable [Combobox](../Combobox/Combobox.md) showing the option tones or avatars, with the current value checked.
- **Boolean** columns toggle immediately on click or `Space` and commit the new boolean value.
- **`cellStatus`** displays a pulsing saving dot after 150 ms for `"saving"` and a drawn green check mark that fades out for `"saved"`. The host owns the save lifecycle and sets `cellStatus` keys as `"${rowId}:${columnId}"`.

Native date editors initialize supported timestamps and ISO date strings as `YYYY-MM-DD` and commit that date string. Clicking outside an input editor commits a valid draft. Pickers commit only when an option is chosen; clicking outside dismisses the search without changing the value.

## Selection bar

Pass `selectionBar={({ rowIds }) => ...}` to display a bar above the table whenever rows are selected. The bar renders the localized selected count, a Clear button, and the returned actions. At viewport widths up to `40rem`, the count and Clear share the first row. Actions wrap below them, and long labels wrap inside library buttons. Destructive actions such as Delete should carry `data-agent-confirm` with the number of selected rows so the agent bridge requires confirmation.

## Sorting, column menu, and totals

Activating a non-agent column header in a React table opens the column menu with Sort ascending, Sort descending, Filter, Hide column, and a Totals submenu. The first column is pinned and its Hide column action is disabled. Sorting uses accessor values rather than formatted text, and empty values stay last in both directions. Unsorted order follows `data`.

Totals use `aggregates[columnId]`, then the column's `aggregate`. Every column defaults to `"none"`, so the totals row is off by default until the host configures at least one aggregate or the person enables one from a column header's Totals submenu. When shown, the totals row is quiet: no shaded band, a subtle top hairline, muted labels, and weight-500 values. Both the column menu's Totals submenu and the totals row offer `"none"`, `"count"`, `"empty"`, `"filled"`, and `"percentFilled"`; number and currency columns also offer `"sum"`, `"avg"`, `"min"`, and `"max"`. Empty means `null`, `undefined`, or an empty string. Numeric calculations use number values and show an em dash when none are available. Totals include all matching rows, including rows outside the virtualized viewport.

In React tables, totals cells without a calculation stay visually blank until hovered or focused, when they show Calculate. Each control keeps an accessible name while its prompt is hidden. Configured totals remain visible.

## Filters and filter bar

`RecordTable.FilterBar` provides the Filter button only. Place it in the [unified Card head bar](#column-types-and-calm-look) to render the Filter button with a localized active-filter count badge and add-filter popover. When one or more filters are active, `RecordTable` renders the filter bar above the table with one chip per filter, `+ Add filter`, and `Clear`. Press a chip to edit its operator or value, press its remove button to remove it, or press `Clear` to remove all filters. Values and counts format with locale digits (`ar-EG-u-nu-arab` in Arabic).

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

## Columns panel, density, and reordering

Use `RecordTable.ColumnsButton` in the `Card` head bar to open the Columns popover (rendered as an icon button with the accessible name `"Columns"` / `"الأعمدة"`). At the top of the popover, a Row density [SegmentedControl](../SegmentedControl/SegmentedControl.md) switches between `"comfortable"` and `"compact"` (`density`, `defaultDensity`, and `onDensityChange`). Below the divider, it lists every column with a visibility [Switch](../Switch/Switch.md) and a drag handle. The first column stays pinned and cannot move or hide. Reorder columns in the panel by pointer drag or by pressing `Alt+ArrowUp` and `Alt+ArrowDown` on a drag handle, which announces the new position through `@ui-sdk/core` `createReorder`.

In the Card head, pass `columns`, `locale`, and the same controlled `density` / `onDensityChange`, `columnOrder` / `onColumnOrderChange`, and `hiddenColumns` / `onHiddenColumnsChange` to both `RecordTable.ColumnsButton` and `RecordTable`. The panel's `defaultDensity`, `defaultColumnOrder`, and `defaultHiddenColumns` initialize only its own state outside the table. Inside `RecordTable.Footer`, omitted props inherit the corresponding table state. Controlled order changes persist only when the host updates `columnOrder`.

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
| Single click | Editable cell | Open the cell editor or option picker. Boolean cells toggle immediately. |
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

`RecordTable` provides a read-only OpenUI definition: `RecordTable(label, columns, rows, sort?, locale?, density?)`. When `locale` is omitted, the adapter uses `OpenUILocaleContext`, then `"en"`. Columns declare `id`, `header`, `type`, and optional `aggregate`, `currency`, `currencyInHeader`, `status`, `align`, and `options`. Rows pass `id` and `cells` with string, number, boolean, or null values. The OpenUI definition includes `density` (`"comfortable"` or `"compact"`), `currencyInHeader`, and `status` because they are purely visual, serializable presentation choices that fit read-only streamed tables (for example, `comfortable` for a short product highlight and `compact` for a longer comparison). Streamed tables omit editing, selection checkboxes, selection bars, and menus, and display static totals only when at least one column sets `aggregate`. Header sorting remains interactive; a changed streamed `sort` replaces the local sort choice. The OpenUI schema supports the non-agent column types only; agent job controls require a React host.

Credits: `RecordTable` is adapted from Signalt's record table (`github.com/Codehagen/Table`, MIT).

## Edit price

Open `/components/RecordTable?example=edit-price` to try **Edit a price**. Select the price of Taif Rose. Change 640 to 620 and press Enter. The grid moves focus down one row. A check mark and a polite message confirm the local save.

Change the price of Silk Abaya. Its first save fails. The grid shows the draft. Select Retry to save it. Reset restores the original prices and the first failure.

Use two columns, Product and Price. Set `selectable={false}` and make only the SAR currency column editable. Convert the value from `onCellCommit` to a number. Keep the failed draft separate from saved rows. On success, update the row and set `cellStatus` to `"saved"` for the row and column key. The React host owns Retry and the polite status. OpenUI shows the initial read-only grid.
