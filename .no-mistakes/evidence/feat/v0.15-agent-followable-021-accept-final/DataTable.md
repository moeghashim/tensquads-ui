# DataTable

Import `DataTable`, its column and row types (`DataTableProps`, `DataTableColumn`, `DataTableRow`), and the `EntityCell`, `PersonCell`, `StackCell`, and `StatusCell` helpers from `@tensquads/ui/react`. Provide an accessible `caption`, columns, and rows with stable string IDs. Cells accept text or React nodes. Use `StatusCell` for any `Badge` tone, including `info`. Set `align: "end"` for numeric columns and optionally set `width` or `mono`.

```ts
type DataTableColumn = {
  key: string;
  label: string;
  align?: "start" | "end"; // default: "start"
  width?: string;          // default: undefined (sets header inline-size)
  mono?: boolean;          // default: false (applies monospace cell styling)
};

type DataTableRow = {
  id: string;
  cells: Record<string, string | ReactNode>; // missing keys render ""
};
```

```tsx
import {
  DataTable,
  StatusCell,
  type DataTableColumn,
  type DataTableRow,
} from "@tensquads/ui/react";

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
      customer: "Nora Al-Harbi",
      status: <StatusCell label="Paid" tone="success" />,
      total: "SAR 245.00",
    },
  },
];

<DataTable
  caption="Recent orders"
  columns={columns}
  rows={rows}
  selectedId={selectedId}
  onRowSelect={setSelectedId}
/>;
```

Rows become selectable by click and keyboard when `onRowSelect` is provided. Control selection with `selectedId` and update it from `onRowSelect(id)`. Enter and Space select the row when the row itself has focus. Keyboard events from controls inside cells keep their native behavior. The host owns filtering and search. Put the search input and filter controls in the containing `Card` actions. Render [EmptyState](/components/EmptyState.md) when no records match.

The entity helper shows initials, a name, and a truncated detail line. Its legacy `initials` prop is optional and ignored; the name determines the displayed initials. Initials use the first characters of the first two whitespace-separated words that start with a letter in any script, or the first two characters of the only such word. If no word starts with a letter, all words are used as the fallback. Latin initials are uppercased. For example, `+ Royal Oud` gives `RO`. Its `tint` sets the initials tile's background and text colors: `primary` (default), `success`, `warning`, or `danger`. In a selected row, primary initials tiles use the surface background and a hairline shadow to stay visible against the selection fill. Their text colors stay the same. Person and stack helpers show two text lines. These helpers truncate their secondary line and keep its full text in `title`. Status uses a word label and a `Badge` tone. See [Badge](/components/Badge.md) for selected-row styling and contrast. Wide tables scroll inside their wrapper on narrow screens.

Use `DataTable(caption, columns, rows)`. OpenUI accepts `caption`, `columns`, and `rows` with string cells. OpenUI tables are read-only. `StatusCell` has no OpenUI definition because OpenUI table cells are strings. Use React for row selection and cell helpers.

Motion recipe: Reorder (`--ts-duration-enter`, `--ts-ease-move`) via the internal layout helper when existing row IDs change sort order. Reduced motion replaces travel with a fade. Motion recipes adapt ideas from UI Stacks.
