# Super admin

The admin of a platform: every store, what it costs and what needs you.

## What it shows

Totals over all stores, a list of the stores that need the admin, the cost of the month and one table of stores with five views.

## Files

- `SuperAdmin.tsx` — `"use client"`. The screens and their state.
- `StoresScreen.tsx` — The list of stores.
- `parts.tsx` — Tiles, the health word and the card states.
- `derive.ts` — Totals, health and sorting, as pure functions.
- `format.ts` — Amounts, dates and plurals in both languages.
- `copy.ts` — Both languages.
- `types.ts` — The data contract.
- `data.ts` — Fictional sample data.
- `super-admin.css` — Layout.

## Copy it

Copy this folder. After library styles add

```css
@import "./super-admin.css";
```

The page:

```tsx
import { SuperAdmin } from "./SuperAdmin";

export default function Page() {
	return <SuperAdmin locale="en" />;
}
```

## Data

Change `stores`, not the screens. `types.ts` types each `StoreRecord`. Totals and health come from the list.

## Components used

`Sidebar`, `PageHeader`, `StatTile`, `Card`, `Bars`, `DataTable`, `SegmentedControl`, `Input`, `Badge`, `Button`, `Tooltip`, `EmptyState`, `Skeleton`.

## Layout

The totals are five equal tiles. When the table card is narrower than 1000 px, its rows are compact and View as owner is an icon.

## Motion and reduced motion

Numbers roll and bars grow once. Reduced motion stops both.

## Right to left

Amounts and times keep their order in Arabic.

## Accessibility

One table with sortable headers. Each icon button has its full name.
