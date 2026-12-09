# Dashboard

Show store metrics, a revenue trend, work by squad and recent activity.

## What it shows

An overview dashboard with six headline `StatTile` metrics, a 14-day `BarChart` revenue trend, a ranked `Bars` breakdown of tasks completed by squad and a recent-activity `DataTable` with an `EmptyState` fallback. Follows [Overview](../../design/screens/Main.dc.html) and the [dashboard layout](../../DESIGN.md#41-dashboard).

## Files

- `Dashboard.tsx` — Renders `Dashboard`, sample metrics and `DashboardProps`; client file.
- `dashboard.css` — 3:2 chart and breakdown grid and responsive stacking; stylesheet, not a client file.

## Copy it

Copy `templates/dashboard/` into your app. For a complete workspace page inside `AppShell`, also copy `templates/app-shell/` as a sibling folder. Import the CSS files after the library styles following the [consumer stylesheet setup](../../README.md#styles-locale-and-theme):

```css
@import "../app-shell/app-shell.css";
@import "./dashboard.css";
```

Omit `../app-shell/app-shell.css` if you mount `Dashboard` inside your own shell.

## Data

Sample data lives in `templates/dashboard/Dashboard.tsx`. Numeric metric values, comparison deltas, 14-day revenue points and squad breakdown values are hardcoded in `Dashboard`, not supplied by `copy`. `DashboardProps` accepts:

- `locale`: `"en" | "ar"` (defaults to `"en"`).
- `copy`: localized headings, labels and default task titles. It does not supply numeric metrics or chart series.
- `tasks`: `Task[]` in newest-first order (`{ id, title, squad }`). Pass an empty array `[]` to display the `EmptyState`.

Every task renders with the completed status label ("Done" in English). To show live metrics, chart series or task statuses, change the copied `Dashboard.tsx` to accept those values and use them in the metric, chart and table mappings. Passing `copy` or `tasks` alone leaves the hardcoded sample figures in place.

## Components used

- `PageHeader` — overview title, subtitle and sample-data badge.
- `Badge` — marks sample figures in the header.
- `StatTile` — six headline metrics with comparison deltas and trend sparklines.
- `Card` — raised containers for the revenue chart, squad breakdown and recent activity table.
- `BarChart` — 14-day daily revenue trend.
- `Bars` — ranked horizontal bars of tasks completed by squad.
- `DataTable` — recent squad activity with status cells.
- `EmptyState` — quiet placeholder when `tasks` is empty.

## Layout

- Metrics use `.ts-stat-grid` from `packages/ui/src/styles/stat-tile.css`. The viewport sets the column limit: six by default, three at `<= 73.75rem` (`1180px` at a 16px root), two at `<= 47.5rem` (`760px`), and one at `<= 21.1875rem` (`339px`). These are viewport media queries, not container queries. The `auto-fit` grid can use fewer columns in a narrow container, with an `8rem` minimum tile width capped at `100%` of the available width and a `--ts-space-4` gap.

The exact grid rules from `packages/ui/src/styles/stat-tile.css:46–50` are:

```css
	.ts-stat-grid { --ts-stat-grid-columns: 6; display: grid; align-items: stretch; grid-template-columns: repeat(auto-fit, minmax(min(100%, max(8rem, (100% - var(--ts-stat-grid-columns) * var(--ts-space-4)) / var(--ts-stat-grid-columns))), 1fr)); gap: var(--ts-space-4); }
	.ts-stat-grid > .ts-stat-tile { grid-row: span 3; grid-template-rows: subgrid; row-gap: var(--ts-space-2); }
	@media (max-width: 73.75rem) { .ts-stat-grid { --ts-stat-grid-columns: 3; } }
	@media (max-width: 47.5rem) { .ts-stat-grid { --ts-stat-grid-columns: 2; } }
	@media (max-width: 21.1875rem) { .ts-stat-grid { --ts-stat-grid-columns: 1; } }
```

- Above `60rem` (`960px`), `templates/dashboard/dashboard.css` places the chart and breakdown in `minmax(0, 3fr) minmax(0, 2fr)` columns with a `--ts-space-4` gap. The recent activity card spans the template width below them.
- At viewport widths `<= 60rem` (`960px`), `templates/dashboard/dashboard.css` stacks only that chart-and-breakdown row into `minmax(0, 1fr)`. Metrics retain the separate `.ts-stat-grid` rules above; they do not become a single column at this breakpoint.

## Motion and reduced motion

`BarChart` and `Bars` use the reveal-once recipe (`--ts-duration-enter`, 240 ms) when entering view. Under `prefers-reduced-motion: reduce`, charts render at their final values immediately.

## Right to left

Set `lang="ar" dir="rtl"` on `<html>` and pass `locale="ar"`. Stat alignment, horizontal bars, table columns and Arabic-Indic numbers mirror automatically.

## Accessibility

- `PageHeader` renders the page `<h1>`; each `Card` provides a section heading.
- `BarChart` and `Bars` expose readable accessible labels and values for screen readers.
- `DataTable` renders semantic column headers (`<th scope="col">`) and status labels that never rely on colour alone.
- Every interactive control is reachable with Tab and shows the 2 px `--ts-ring` focus indicator on `:focus-visible`.
