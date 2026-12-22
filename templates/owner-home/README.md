# Owner home

The first screen an owner needs: numbers, one decision and the squad's work.

## What it shows

Petra, one `Ask Petra` action, language and theme controls, four numbers, one decision, seven days of sales and the squad's tasks.

## Files

- `OwnerHome.tsx` — The screen. Client file (`"use client"`).
- `data.ts` — Sample data in English and Arabic, and its types.
- `owner-home.css` — Layout; stylesheet.

## Copy it

Copy `templates/owner-home/` into your app and import the stylesheet after the [library styles](../../README.md#styles-locale-and-theme):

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

To use the app shell, run `npx tensquads-ui add app-shell` and render `<OwnerHome />` as the children of `<AppShell>`.

## Data

Change the business in `data.ts`, or pass `data` (`Record<"en" | "ar", OwnerHomeData>`). Other props: `locale`, `onLocaleChange`, `theme`, `onThemeChange`. Money is in US dollars.

The language button sets `lang` and `dir` on `<html>`. The decision and the queue are the screen's state: connect your server there.

## Components used

`PageHeader`, `Squadmate`, `Badge`, `Button`, `ThemeToggle`, `Dialog`, `Input`, `StatTile`, `Card`, `ApprovalCard`, `BarChart`, `TaskQueue`.

## Layout

Above `60rem`: four numbers in a row, then the decision over the chart beside the queue. At `60rem` and below: two numbers in a row, then decision, chart and queue in one column. The width stops at `80rem`.

## Motion and reduced motion

Petra moves and the chart reveals once. Reduced motion stops both.

## Right to left

Logical properties. Text, numbers and the chart follow the language.

## Accessibility

Every control has a name. Petra's line is a status. An agent cannot approve money. Arrow keys reorder the queue.
