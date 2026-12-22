# Owner home

The first screen an owner needs: numbers, one decision and the squad's work.

## What it shows

A page header with Petra, one `Ask Petra` action and language and theme controls, four `StatTile` numbers, an `ApprovalCard` decision, a seven-day `BarChart` and a `TaskQueue`.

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

Change the business in `data.ts`, or pass `data` (`Record<"en" | "ar", OwnerHomeData>`). Other props: `locale`, `onLocaleChange`, `theme` and `onThemeChange`. Money is in US dollars.

The language button sets `lang` and `dir` on `<html>`. Without `theme`, `ThemeToggle` keeps the choice. The decision and the queue live in the screen's state: connect them to your server there.

## Components used

`PageHeader`, `Squadmate`, `Badge`, `Button`, `ThemeToggle`, `Dialog`, `Input`, `StatTile`, `Card`, `ApprovalCard`, `BarChart`, `TaskQueue`.

## Layout

Above `60rem`: four numbers in a row, then the decision over the chart beside the queue. At `60rem` and below: two numbers in a row, then decision, chart and queue in one column. The width stops at `80rem`.

## Motion and reduced motion

The header squadmate moves, the chart reveals once and dialogs use the library's enter and exit. Reduced motion stops movement.

## Right to left

Layout uses logical properties. Text, numbers and chart direction follow the language.

## Accessibility

One `h1`; every control has a name. Petra's line is a status region. Approve and decline carry `data-agent-confirm`, so an agent cannot decide money. The queue reorders with arrow keys.
