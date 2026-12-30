# DataTable

Import `DataTable`, its column and row types (`DataTableProps`, `DataTableColumn`, `DataTableRow`), and the `EntityCell`, `PersonCell`, `StackCell`, and `StatusCell` helpers from `@tensquads/ui/react`. Provide an accessible `caption`, columns, and rows with stable string IDs. Cells accept text or React nodes. Use `StatusCell` for a status badge. Set `align: "end"` for numeric columns and optionally set `width` or `mono`.

```tsx
import { DataTable, type DataTableColumn, type DataTableRow, StatusCell } from "@tensquads/ui/react";
import { useState } from "react";

const columns: DataTableColumn[] = [
	{ key: "order", label: "Order", mono: true, width: "8rem" },
	{ key: "customer", label: "Customer" },
	{ key: "status", label: "Status" },
	{ key: "total", label: "Total", align: "end" },
];

const rows: DataTableRow[] = [
	{
		id: "ord-1042",
		cells: {
			order: "#1042",
			customer: "Sample customer",
			status: <StatusCell label="Paid" tone="success" />,
			total: "SAR 245.00",
		},
	},
];

export function RecentOrders() {
	const [selectedId, setSelectedId] = useState<string>();

	return (
		<DataTable caption="Recent orders" columns={columns} rows={rows} selectedId={selectedId} onRowSelect={setSelectedId} />
	);
}
```

Rows become selectable by click and keyboard when `onRowSelect` is provided. Control selection with `selectedId` and update it from `onRowSelect(id)`. Enter and Space select the row when the row itself has focus. Keyboard events from controls inside cells keep their native behavior. A click or a key press on a control in a row, or in a menu that it opens, does not select the row. The host owns filtering and search. Put the search input and filter controls in the containing `Card` actions. Render [EmptyState](../EmptyState/EmptyState.md) when no records match.

The entity helper shows initials, a name, and a truncated detail line. Its legacy `initials` prop is optional and ignored; the name determines the displayed initials. Initials use the first characters of the first two whitespace-separated words that start with a letter in any script, or the first two characters of the only such word. If no word starts with a letter, all words are used as the fallback. Latin initials are uppercased. For example, `+ Royal Oud` gives `RO`. Its `tint` sets the initials tile's background and text colors: `primary` (default), `success`, `warning`, or `danger`. In a selected row, primary initials tiles use the surface background and a hairline shadow to stay visible against the selection fill. Their text colors stay the same. Person and stack helpers show two text lines. These helpers truncate their secondary line and keep its full text in `title`. Status uses a word label and a `Badge` tone. See [Badge](../Badge/Badge.md) for selected-row styling and contrast. Wide tables scroll inside their wrapper on narrow screens.

## Sort and pin

Set `sortable` on a column to make its header a button. The table does not sort: pass `sort` to show the current order, and give `rows` in that order. `onSortChange` gets `{ key, direction }`. A new column starts with `"asc"`; a second press reverses it. The header cell has `aria-sort`.

Set `pinned: "end"` on the last column to keep it at the inline end while the table scrolls, in both directions. It shows a divider while the table is wider than its container. Pin one column only.

```tsx
import { Button, DataTable, type DataTableColumn, type DataTableSort } from "@tensquads/ui/react";
import { useState } from "react";

const columns: DataTableColumn[] = [
	{ key: "store", label: "Store", sortable: true },
	{ key: "orders", label: "Orders", align: "end", sortable: true },
	{ key: "action", label: "Action", pinned: "end" },
];
const stores = [
	{ id: "harbor", store: "Harbor Grill", orders: 894 },
	{ id: "cedar", store: "Cedar Bakery", orders: 412 },
];

export function Stores({ onOpen }: { onOpen: (id: string) => void }) {
	const [sort, setSort] = useState<DataTableSort>({ key: "orders", direction: "desc" });
	const sorted = [...stores].sort((a, b) => {
		const order = sort.key === "orders" ? a.orders - b.orders : a.store.localeCompare(b.store);
		return sort.direction === "asc" ? order : -order;
	});

	return (
		<DataTable
			caption="Stores"
			columns={columns}
			sort={sort}
			onSortChange={setSort}
			rows={sorted.map(({ id, store, orders }) => ({
				id,
				cells: {
					store,
					orders: String(orders),
					action: (
						<Button variant="soft" size="sm" aria-label={`Open ${store}`} onClick={() => onOpen(id)}>
							Open
						</Button>
					),
				},
			}))}
		/>
	);
}
```

Sorting and pinning are React only: OpenUI tables are read-only.

## Print

A printed table does not scroll: its cells wrap, a row stays on one page, the head repeats on the next page and no row shows a selection.

## OpenUI

Use `DataTable(caption, columns, rows)`. OpenUI accepts `caption`, `columns`, and `rows` with string cells. OpenUI tables are read-only. `StatusCell` has no OpenUI definition because OpenUI table cells are strings. Use React for row selection and cell helpers.

Motion recipe: Reorder (`--ts-duration-enter`, `--ts-ease-move`) via the internal layout helper when existing row IDs change sort order. Reduced motion replaces travel with a fade. Motion recipes adapt ideas from UI Stacks.

## Props

### DataTable

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `caption` | `string` | Yes | — | Accessible name and caption. |
| `columns` | `DataTableColumn[]` | Yes | — | Columns. |
| `rows` | `DataTableRow[]` | Yes | — | Rows. |
| `selectedId` | `string` | No | — | Selected row ID. |
| `onRowSelect` | `(id: string) => void` | No | — | Makes rows selectable. |
| `sort` | `{ key: string; direction: "asc" \| "desc" } \| null` | No | — | The current sort. The host sorts the rows. |
| `onSortChange` | `(sort: DataTableSort) => void` | No | — | A sortable header was pressed. |

### EntityCell

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `name` | `string` | Yes | — | Name; initials come from it. |
| `detail` | `string` | Yes | — | Second line. |
| `tint` | `"primary" \| "success" \| "warning" \| "danger"` | No | `"primary"` | Colour of the initials tile. |
| `initials` | `string` | No | — | Accepted and ignored. |

### PersonCell

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `name` | `string` | Yes | — | Name. |
| `email` | `string` | Yes | — | Second line. |

### StackCell

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `primary` | `string` | Yes | — | First line. |
| `secondary` | `string` | Yes | — | Second line. |

### StatusCell

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `label` | `string` | Yes | — | Status word. |
| `tone` | `"default" \| "success" \| "warning" \| "danger" \| "info" \| "caution"` | No | `"default"` | See [Badge tones](../Badge/Badge.md#props). |

### DataTableColumn

Each header and body cell exposes its column key in the `data-column` attribute.

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `key` | `string` | Yes | Key of the cell in each row. |
| `label` | `string` | Yes | Header text. |
| `align` | `"start" \| "end"` | No | Defaults to `start`. |
| `width` | `string` | No | Header inline size. |
| `mono` | `boolean` | No | Monospace cells. |
| `sortable` | `boolean` | No | The header is a sort button. |
| `pinned` | `"end"` | No | Keeps the column at the inline end. |

### DataTableRow

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Stable row ID. |
| `cells` | `Record<string, string \| ReactNode>` | Yes | Cells by column key. A missing key renders empty. |
