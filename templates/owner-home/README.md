# Owner home

The first screen an owner needs: numbers, one decision and the squad's work.

## What it shows

Daily figures, sales, a decision and tasks.

## Files

- `OwnerHome.tsx` — Client file (`"use client"`).
- `data.ts` — Typed bilingual data.
- `owner-home.css` — Layout stylesheet.

## Copy it

Copy `templates/owner-home/`. After the library styles add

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

Pass `data` in USD. Share IDs across languages. Changing the business `id` or decision task ID resets tasks and approval.

Other props: `locale`, `onLocaleChange`, `theme` and `onThemeChange`. Switching language updates HTML `lang` and `dir`.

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
