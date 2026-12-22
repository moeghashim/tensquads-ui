# Owner home

The first screen an owner needs: numbers, one decision and the squad's work.

## What it shows

Stats, a decision, sales and tasks.

## Files

- `OwnerHome.tsx` — `"use client"`.
- `data.ts` — Bilingual data.
- `owner-home.css` — Layout.

## Copy it

Copy this folder. After library styles add

```css
@import "./owner-home.css";
```

The page:

```tsx
import { OwnerHome } from "./OwnerHome";

export default function Page() {
	return (
		<main>
			<OwnerHome locale="en" />
		</main>
	);
}
```

## Data

Change `data`, not `OwnerHome.tsx`. `data.ts` types it:

```tsx
import { ownerHomeData } from "./data";
import { OwnerHome } from "./OwnerHome";

const { en } = ownerHomeData;
const mine = {
	...en, // Also: today, petra, chart.sales, tasks.
	id: "cedar",
	title: "Cedar Coffee",
	stats: [{ label: "Rating", value: 4.8, unit: "/ 5", format: "number" as const, change: 0, foot: "Reviews" }],
	decision: { ...en.decision, title: "Order beans", amount: 260, limit: 200 },
};

export default function Page() {
	return <OwnerHome data={{ ...ownerHomeData, en: mine }} />;
}
```

Amounts are USD; languages share IDs. A new `id` resets the screen. For live tasks, control `TaskQueue`.

## Components used

`PageHeader`, `Squadmate`, `Badge`, `Button`, `ThemeToggle`, `Dialog`, `Input`, `StatTile`, `Card`, `ApprovalCard`, `BarChart`, `TaskQueue`.

## Layout

Stacks below `60rem`.

## Motion and reduced motion

Reduced motion stops it.

## Right to left

Follows `locale`.

## Accessibility

Petra announces status. Arrow keys reorder tasks.
