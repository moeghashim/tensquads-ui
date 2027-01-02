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
	title: "Cedar Bakery",
	stats: [{ label: "Rating", value: 4.8, unit: "/ 5", format: "number" as const, change: 0, foot: "Reviews" }],
	decision: { ...en.decision, amount: 260, limit: 200 },
};

export default function Page() {
	return <OwnerHome data={{ ...ownerHomeData, en: mine }} />;
}
```

Change `ar` in the same way. If you do not, the Arabic button shows the sample bakery. In Arabic, write a unit with Arabic digits (`"/ ٥"`).

Amounts are in USD. Use the same IDs in both languages. A new business `id` or decision task ID resets tasks and approval.

The screen owns the queue after it loads `data[locale].tasks`. For live tasks, keep your own state. Pass `tasks` and `onTasksChange` to `TaskQueue`.

Props: `data`, `locale`, `onLocaleChange`, `theme` and `onThemeChange`. `data` is `Record<Locale, OwnerHomeData>`, with one full entry per language. The language sets `lang` and `dir`.

## Components used

`PageHeader`, `Squadmate`, `Badge`, `Button`, `ThemeToggle`, `StatTile`, `Card`, `ApprovalCard`, `BarChart`, `TaskQueue`, `AskBar`.

The owner asks Petra in the `AskBar` at the bottom. The question becomes a task at the end of the queue.

## Layout

At `60rem` or less, the decision, chart and queue stack in that order. On wider screens, the queue is beside them.

## Motion and reduced motion

Reduced motion stops Petra and the chart animation.

## Right to left

Text, numbers and the chart follow the locale.

## Accessibility

Petra announces status. A new request scrolls into view and is read once. Arrow keys reorder tasks.
