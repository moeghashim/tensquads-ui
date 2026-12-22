# List and table

Show a company table with search, a status filter and an empty state.

## What it shows

A searchable, filterable `DataTable` of company accounts inside a raised `Card` with inline search and active-only toggle controls in the card header, plus distinct empty states for zero records and zero search matches. Follows [Accounts](../../design/screens/Accounts.dc.html) and the [list layout](../../DESIGN.md#42-list-and-table).

## Files

- `List.tsx` — Renders `List`, sample accounts and `ListProps`; client file (`"use client"`, can be rendered directly from a Next.js App Router server page).
- `list.css` — Card header toolbar layout, `12rem` search input width and mobile wrapping; stylesheet, not a client file.

## Copy it

Copy `templates/list/` into your app. For a complete workspace page inside `AppShell`, also copy `templates/app-shell/` as a sibling folder. Import the CSS files after the library styles following the [consumer stylesheet setup](../../README.md#styles-locale-and-theme):

```css
@import "../app-shell/app-shell.css";
@import "./list.css";
```

Omit `../app-shell/app-shell.css` if you mount `List` inside your own shell.

The page:

```tsx
import { List } from "./List";

export default function Page() {
	return <List locale="en" />;
}
```

With the side navigation, run `npx tensquads-ui add app-shell` for its files and style line, then use this page:

```tsx
import { AppShell } from "../app-shell/AppShell";
import { List } from "./List";

export default function Page() {
	return (
		<AppShell locale="en" current="accounts">
			<List locale="en" />
		</AppShell>
	);
}
```

## Data

Sample company records and localized strings live in `templates/list/List.tsx` (`defaults`). Pass `ListProps` to wire your data and URL or page state:

- `locale`: `"en" | "ar"` (defaults to `"en"`).
- `accounts`: company records in newest-first order.
- `filters`: `{ query: string; activeOnly: boolean }` owned by the host page or URL.
- `onFiltersChange`: callback receiving the updated filter object when search text, active-only toggle or Clear filters changes.

## Components used

- `PageHeader` — accounts heading and subtitle.
- `Card` — flush raised table card with search and filter controls in its header.
- `Input` — search box filtering companies by name or domain.
- `Button` — active-only toggle and Clear filters recovery action.
- `DataTable`, `EntityCell`, `StatusCell` — tabular list with entity details and status badges.
- `EmptyState` — distinct states for no records yet and no search matches.

## Layout

- Desktop (`> 47.5rem` / `760px`): card header keeps the `12rem` search input and active-only filter button inline beside the table title.
- Mobile (`<= 47.5rem` / `760px`): toolbar controls wrap and the search input expands to `100%` width; `DataTable` scrolls inside its own container with no page overflow.

## Motion and reduced motion

The active-only toggle and Clear filters button use the press recipe (`--ts-duration-press`, 100 ms). Under `prefers-reduced-motion: reduce`, press scaling is disabled while focus and hover states stay visible.

## Right to left

Set `lang="ar" dir="rtl"` on `<html>` and pass `locale="ar"`. Table columns, search input, numeric values and status badges mirror automatically through logical CSS properties.

## Accessibility

- The search `Input` carries an accessible label; the active-only toggle exposes `aria-pressed`.
- `DataTable` uses semantic column headers and `EntityCell` / `StatusCell` text labels.
- Keyboard users move through the search field, filter toggle and Clear filters button with Tab and activate buttons with Enter or Space.
