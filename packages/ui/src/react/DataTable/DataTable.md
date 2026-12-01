# DataTable

Import `DataTable`, its column and row types, and the `EntityCell`, `PersonCell`, `StackCell`, and `StatusCell` helpers from `@tensquads/ui/react`. Provide an accessible `caption`, columns, and rows with stable string IDs. Cells accept text or React nodes. Use `StatusCell` for any `Badge` tone, including `info`. Set `align: "end"` for numeric columns and optionally set `width` or `mono`. `EntityCell` derives uppercase Latin initials from the first two words, or the first two letters when the name has one word.

Rows become selectable by click and keyboard when `onRowSelect` is provided. Control selection with `selectedId` and update it from `onRowSelect(id)`. Enter and Space select the row when the row itself has focus. Keyboard events from controls inside cells keep their native behavior. The host owns filtering and search. Put the search input and filter controls in the containing `Card` actions. Render [EmptyState](../EmptyState/EmptyState.md) when no records match.

The entity helper shows initials, a name, and a truncated detail line. Its legacy `initials` prop is optional and ignored; the name determines the displayed initials. Its `tint` sets the initials tile's background and text colors: `primary` (default), `success`, `warning`, or `danger`. In a selected row, primary initials tiles use the surface background and a hairline shadow to stay visible against the selection fill. Their text colors stay the same. Person and stack helpers show two text lines. These helpers truncate their secondary line and keep its full text in `title`. Status uses a word label and a `Badge` tone. See [Badge](../Badge/Badge.md) for selected-row styling and contrast. Wide tables scroll inside their wrapper on narrow screens.

OpenUI accepts `caption`, `columns`, and `rows` with string cells. OpenUI tables are read-only. `StatusCell` has no OpenUI definition because OpenUI table cells are strings. Use React for row selection and cell helpers.

Motion recipe: Reorder (`--ts-duration-enter`, `--ts-ease-move`) via the internal layout helper when existing row IDs change sort order. Reduced motion replaces travel with a fade. Motion recipes adapt ideas from UI Stacks.
