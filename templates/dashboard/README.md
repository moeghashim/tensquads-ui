# Dashboard

Show store metrics, a revenue trend, work by squad and recent activity.

## What it shows

An overview dashboard with six headline `StatTile` metrics, a daily revenue chart, a ranked `Bars` breakdown of tasks completed by squad and a recent-activity `DataTable` with an `EmptyState` fallback. Follows [Overview](../../design/screens/Main.dc.html) and the [dashboard layout](../../DESIGN.md#41-dashboard).

## Files

- `Dashboard.tsx` — Renders `Dashboard`, sample data and `DashboardProps`; client file (`"use client"`, can be rendered directly from a Next.js App Router server page).
- `agent.ts` — client file (`"use client"`). Creates one browser UI SDK agent bridge (`getDashboardAgent`) and registers WebMCP tools with `registerTools(agent, { allow: (step) => !step.confirm })` via `registerDashboardAgentTools` and `useDashboardAgentTools`.
- `dashboard.css` — 3:2 chart and breakdown grid and responsive stacking; stylesheet, not a client file.

## Copy it

Copy `templates/dashboard/` into your app. For a complete workspace page inside `AppShell`, also copy `templates/app-shell/` as a sibling folder. Import the CSS files after the library styles following the [consumer stylesheet setup](../../README.md#styles-locale-and-theme):

```css
@import "../app-shell/app-shell.css";
@import "./dashboard.css";
```

Omit `../app-shell/app-shell.css` if you mount `Dashboard` inside your own shell.

The store and admin demos put implementation notes in a closed **How it works** disclosure. Keep the store approval restriction visible outside it. An assistant cannot approve money without the owner.

Follow the [agent bridge dependency setup](../../README.md#agent-ready-screens). Call `useDashboardAgentTools()` from `./agent` in your dashboard page to register WebMCP tools on mount and remove them on unmount. `Dashboard` does not call this hook itself. Browsers without `document.modelContext` see no change. Steps marked with `data-agent-confirm` (such as money approvals) are refused by `allow: (step) => !step.confirm`.

The page:

```tsx
import { Dashboard } from "./Dashboard";

export default function Page() {
	return <Dashboard locale="en" />;
}
```

With the side navigation, run `npx tensquads-ui add app-shell` for its files and style line, then use this page:

```tsx
import { AppShell } from "../app-shell/AppShell";
import { Dashboard } from "./Dashboard";

export default function Page() {
	return (
		<AppShell locale="en" current="overview">
			<Dashboard locale="en" />
		</AppShell>
	);
}
```

## Data

Sample data lives in `templates/dashboard/Dashboard.tsx`. `DashboardProps` accepts:

- `locale`: `"en" | "ar"` (defaults to `"en"`).
- `copy`: localized headings, labels and default task titles.
- `numbers`: `DashboardNumbers`, the headline figures (`revenue`, `revenueChange`, `orders`, `averageOrder`, `margin`, `tasksDone`, `hoursSaved`). Money is in US dollars; changes and margin are fractions.
- `points`: `DashboardPoint[]` with one entry per day, oldest first. Use an ISO date (`YYYY-MM-DD`) for `date` and US dollars for `value`. The sample spans 14 days. For custom points, the heading and accessible label default to “Revenue” in the selected language. Set `copy.trend` to name the period. The chart highlights the second half and the revenue sparkline uses the last seven points.
- `tasks`: `Task[]` in newest-first order (`{ id, title, squad }`). Pass an empty array `[]` to display the `EmptyState`.

Every task renders with the completed status label ("Done" in English). To show other statuses, change the copied `Dashboard.tsx`.

## Components used

- `PageHeader` — overview title, subtitle and sample-data badge.
- `Badge` — marks sample figures in the header.
- `StatTile` — six headline metrics. Revenue includes a comparison and a sparkline.
- `Card` — raised containers for the revenue chart, squad breakdown and recent activity table.
- `BarChart` — daily revenue trend.
- `Bars` — ranked horizontal bars of tasks completed by squad.
- `DataTable` — recent squad activity with status cells.
- `EmptyState` — quiet placeholder when `tasks` is empty.
- `createAgent`, `registerTools` from `@ui-sdk/react/agent` — browser agent bridge and WebMCP tool registration in `agent.ts`.

## Layout

- Metrics use `.ts-stat-grid` from `packages/ui/src/styles/stat-tile.css`. The viewport sets the column limit: six by default, three at `<= 73.75rem` (`1180px` at a 16px root), two at `<= 47.5rem` (`760px`), and one at `<= 21.1875rem` (`339px`). These are viewport media queries, not container queries. The `auto-fit` grid can use fewer columns in a narrow container, with an `8rem` minimum tile width capped at `100%` of the available width and a `--ts-space-4` gap.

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
