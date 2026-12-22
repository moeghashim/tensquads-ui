# Owner home

The first screen an owner needs: numbers, one decision and the squad's work.

## What it shows

Sales, a decision and tasks.

## Files

- `OwnerHome.tsx` — Client file (`"use client"`).
- `data.ts` — Typed bilingual data.
- `owner-home.css` — Layout stylesheet.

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

Use USD and share IDs across languages. A new business `id` or decision task ID resets tasks and approval.

The screen owns the queue after loading `data[locale].tasks`. For live tasks, keep your own state and pass `tasks` and `onTasksChange` to `TaskQueue`.

### Your own data

Spread the sample entry and change the fields. This changes English. The Arabic entry stays the sample until you write `ar` in the same way. You do not need to read `OwnerHome.tsx`.

```tsx
import { ownerHomeData } from "./data";
import { OwnerHome } from "./OwnerHome";

const sample = ownerHomeData.en;
const en: typeof sample = {
	...sample,
	id: "cedar",
	title: "Cedar Coffee",
	today: "2027-01-05",
	petra: {
		waiting: "Petra: one decision waits for you.",
		approve: "Petra: approved. Giza orders the beans.",
		reject: "Petra: declined. Nothing is ordered.",
	},
	// `unit` follows the value. `change` is a share: 0.02 shows as +2%.
	stats: [
		{ label: "Sales today", value: 940, format: "money", change: 0.08, foot: "vs yesterday" },
		{ label: "Rating", value: 4.8, unit: "/ 5", format: "number", change: 0.02, foot: "vs last week" },
	],
	// Seven days, oldest first. The last one is `today`.
	chart: { ...sample.chart, sales: [610, 720, 680, 800, 990, 870, 940] },
	// `amount` and `limit` are in US dollars.
	decision: {
		...sample.decision,
		title: "Order 20 kg of beans",
		reason: "Stock runs out on Friday.",
		amount: 260,
		limit: 200,
		task: { id: "order", agent: "giza", title: "Send the bean order", meta: "Giza, inventory", state: "queued" },
	},
	tasks: [{ id: "roast", agent: "pisa", title: "Plan the roast", meta: "Pisa", state: "running", progress: 40 }],
};

export default function Page() {
	return (
		<main>
			<OwnerHome data={{ ...ownerHomeData, en }} />
		</main>
	);
}
```

Props: `data`, `locale`, `onLocaleChange`, `theme` and `onThemeChange`. Pass `data` as `Record<Locale, OwnerHomeData>` with one full entry per language (see `data.ts`). Language sets `lang` and `dir`.

## Components used

`PageHeader`, `Squadmate`, `Badge`, `Button`, `ThemeToggle`, `Dialog`, `Input`, `StatTile`, `Card`, `ApprovalCard`, `BarChart`, `TaskQueue`.

## Layout

At `60rem` or less, the decision, chart and queue stack in that order, with the queue alongside on wider screens.

## Motion and reduced motion

Reduced motion stops Petra and chart animation.

## Right to left

Text, numbers and chart follow locale.

## Accessibility

Petra announces status. Arrow keys reorder tasks.
