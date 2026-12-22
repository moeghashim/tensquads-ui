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
	return <OwnerHome locale="en" />;
}
```

Optional shell: `npx tensquads-ui add app-shell`, then `<AppShell><OwnerHome /></AppShell>`.

## Data

Use USD and share IDs across languages. A new business `id` or decision task ID resets tasks and approval.

The screen owns the queue after loading `data[locale].tasks`. For live tasks, keep your own state and pass `tasks` and `onTasksChange` to `TaskQueue`.

Props: `locale`, `onLocaleChange`, `theme` and `onThemeChange`. Language sets `lang` and `dir`.

## Components used

`PageHeader`, `Squadmate`, `Badge`, `Button`, `ThemeToggle`, `Dialog`, `Input`, `StatTile`, `Card`, `ApprovalCard`, `BarChart`, `TaskQueue`.

## Layout

Decision first on phones. Queue alongside on desktop.

## Motion and reduced motion

Reduced motion stops Petra and chart animation.

## Right to left

Text, numbers and chart follow locale.

## Accessibility

Petra announces status. Arrow keys reorder tasks.
