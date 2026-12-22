# List and detail

Filter an orders table and show the selected order beside the list on desktop or in a bottom sheet on phones.

## What it shows

An operational orders workspace wrapped in `AppShell` with search, a status `Menu`, a `DateRangePicker`, a paginated keyboard-selectable `DataTable` (six orders per page) and a sticky detail panel (desktop) or bottom-sheet `Dialog` (phone) with customer, payment, squadmate and refund controls. Follows the [list and detail layout](../../DESIGN.md#43-detail).

## Files

- `ListDetail.tsx` — Renders `ListDetail`, `Order`, `ListDetailProps`, sample orders and filter/pagination logic; client file (`"use client"`, can be rendered directly from a Next.js App Router server page).
- `list-detail.css` — Split master-detail grid, `12rem` search input, detail summary rows and mobile bottom-sheet styles; stylesheet, not a client file.

## Copy it

Copy `templates/list-detail/` and its sibling folder `templates/app-shell/` into your app, keeping both folders beside each other. `ListDetail` renders `AppShell` internally; do not wrap it in another shell. Import both stylesheets after the library styles following the [consumer stylesheet setup](../../README.md#styles-locale-and-theme):

```css
@import "../app-shell/app-shell.css";
@import "./list-detail.css";
```

The page:

```tsx
import { ListDetail } from "./ListDetail";

export default function Page() {
	return <ListDetail locale="en" />;
}
```

## Data

Sample orders and localized strings live in `templates/list-detail/ListDetail.tsx`. Pass `ListDetailProps` to connect live orders:

- `locale`: `"en" | "ar"` (defaults to `"en"`).
- `orders`: `readonly Order[]` in newest-first order with Gregorian ISO dates, SAR amounts and localized text (pass VAT when available; otherwise calculated at 15%).
- `links`: `AppShellProps["links"]` for workspace navigation routes.
- `defaultRange`: initial Gregorian date range or `null` for all dates (defaults to `2026-11-01` through `2026-11-26`).
- `defaultSelectedId`: order ID on the first filtered page to open on desktop.
- `onExport`, `onContact`, `onRefundRequest`: action callbacks; each button is disabled without its callback, and Refund also requires a paid order.

Search matches customer name or order number. Archived orders start hidden. Changing a filter resets to page 1 and closes the detail panel; changing pages closes the detail panel; Clear filters resets search, status and dates while keeping archived orders hidden.

## Components used

- `Sidebar` (via `AppShell`) — workspace navigation frame.
- `PageHeader` — Orders title, subtitle and CSV Export action.
- `Card` — raised containers for the orders table and sticky detail summary.
- `Input` — order number and customer search field.
- `Menu`, `MenuRadioGroup` — status filter dropdown.
- `DateRangePicker` — Gregorian date range filter with presets.
- `DataTable` — keyboard-selectable orders table.
- `Dialog` — bottom-sheet order detail drawer below `1024px`.
- `Button` — pagination, Export, Contact customer and agent-confirmed Refund actions.
- `Squadmate` — assigned squadmate handling the selected order.
- `EmptyState` — one-click Clear filters state when no orders match.

## Layout

- Desktop (`>= 1024px`): two-column grid (`minmax(0, 1fr) clamp(16rem, calc(50% - 8rem), 23rem)`) when the detail panel is present, keeping the orders table and sticky detail panel side by side (`templates/list-detail/list-detail.css`).
- Tablet and phone (`< 1024px`): single-column table (`minmax(0, 1fr)`); selecting a row opens a bottom-sheet `Dialog`. At viewport widths `<= 47.5rem` (`760px`), the `12rem` search field expands to `100%` width (`templates/list-detail/list-detail.css`).

## Motion and reduced motion

The status `Menu`, `DateRangePicker` popup and mobile bottom-sheet `Dialog` enter and exit with `--ts-duration-enter` (240 ms). Buttons use `--ts-duration-press` (100 ms). Under `prefers-reduced-motion: reduce`, popups and the bottom sheet cross-fade without translation.

## Right to left

Set `lang="ar" dir="rtl"` on `<html>` and pass `locale="ar"`. The split columns, pagination chevrons, date picker, and `Intl`-formatted dates, order numbers and SAR amounts (Arabic-Indic digits) mirror automatically.

## Accessibility

- The orders table, search input, status menu, date picker and detail panel each have localized accessible names.
- The Refund button sets `data-agent-confirm` with the SAR amount and order number so agent bridges require human confirmation before moving money (PLAN.md D31).
- Keyboard: press Enter or Space on a row to select it; while the desktop detail is open, ArrowUp and ArrowDown move between rows and update the detail; Escape closes the detail panel or bottom sheet and returns focus to the selected row.
