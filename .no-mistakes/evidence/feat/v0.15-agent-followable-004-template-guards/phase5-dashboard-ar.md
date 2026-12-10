# لوحة المؤشرات

اعرض المؤشرات الرئيسية والاتجاهات وتوزيع العمل وآخر الأنشطة.

## متى تستخدمه

الحالات التي صُمّم لها قالب لوحة المؤشرات، ومتى يناسب قالب آخر.

### استخدمه عندما

- لتلخيص أداء المتجر بنظرة سريعة عبر المؤشرات الرئيسية ومخطط الاتجاه وتوزيع المهام.
- لربط المؤشرات العامة بجدول مختصر لأحدث الأنشطة.

### متى لا تستخدمه

- للبحث والتصفية ومعاينة تفاصيل كل سجل، استخدم القائمة والتفاصيل بدلًا منها.
- للتعاون الحي مع الفريق ومتابعة المهام الجارية، استخدم لوحة الفريق بدلًا منها.

## المكوّنات المستخدمة

- `PageHeader` — overview title, subtitle and sample-data badge.
- `Badge` — marks sample figures in the header.
- `StatTile` — six headline metrics with comparison deltas and trend sparklines.
- `Card` — raised containers for the revenue chart, squad breakdown and recent activity table.
- `BarChart` — 14-day daily revenue trend.
- `Bars` — ranked horizontal bars of tasks completed by squad.
- `DataTable` — recent squad activity with status cells.
- `EmptyState` — quiet placeholder when `tasks` is empty.

## الشيفرة

Copy `templates/dashboard/` into your app. For a complete workspace page inside `AppShell`, also copy `templates/app-shell/` as a sibling folder. Import the CSS files after the library styles following the [consumer stylesheet setup](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#styles-locale-and-theme):

```css
@import "../app-shell/app-shell.css";
@import "./dashboard.css";
```

Omit `../app-shell/app-shell.css` if you mount `Dashboard` inside your own shell.

- [عرض على GitHub](https://github.com/moeghashim/tensquads-ui/tree/main/templates/dashboard)

### Dashboard.tsx

```tsx
import {
	Badge,
	BarChart,
	Bars,
	Card,
	DataTable,
	EmptyState,
	PageHeader,
	StatTile,
	StatusCell,
} from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";

const defaults = {
	en: {
		title: "Store overview",
		subtitle: "Revenue, orders and work across your squad.",
		demo: "Sample data",
		metrics: ["Revenue", "Orders", "Average order", "Profit margin", "Tasks done", "Hours saved"],
		week: "This week",
		comparison: "vs last week",
		trend: "Revenue, last 14 days",
		daily: "Daily revenue",
		queue: "Work by squad",
		queueWindow: "Tasks completed this week",
		squads: ["Orders", "Support", "Marketing", "Finance", "Inventory"],
		activity: "Recent activity",
		columns: ["Task", "Squad", "Status"],
		completed: "Done",
		tasks: ["Update tracking links", "Review refund requests", "Draft a stock reorder"],
		empty: "No activity yet",
		emptyDetail: "Completed squad tasks appear here.",
	},
	ar: {
		title: "نظرة عامة على المتجر",
		subtitle: "الإيرادات والطلبات وأعمال فريقك.",
		demo: "بيانات تجريبية",
		metrics: ["الإيرادات", "الطلبات", "متوسط الطلب", "هامش الربح", "المهام المنجزة", "الوقت الموفر"],
		week: "هذا الأسبوع",
		comparison: "مقارنة بالأسبوع الماضي",
		trend: "الإيرادات في آخر أسبوعين",
		daily: "الإيرادات اليومية",
		queue: "عمل الفريق",
		queueWindow: "المهام المنجزة هذا الأسبوع",
		squads: ["الطلبات", "الدعم", "التسويق", "المالية", "المخزون"],
		activity: "آخر الأنشطة",
		columns: ["المهمة", "الفريق", "الحالة"],
		completed: "تم",
		tasks: ["تحديث روابط التتبع", "مراجعة طلبات الاسترداد", "إعداد طلب تزويد المخزون"],
		empty: "لا توجد أنشطة بعد",
		emptyDetail: "تظهر هنا المهام التي أنجزها فريقك.",
	},
};

type Task = { id: string; title: string; squad: string };

export type DashboardProps = { locale?: Locale; copy?: typeof defaults.en; tasks?: Task[] };

export function Dashboard({ locale = "en", copy = defaults[locale], tasks }: DashboardProps) {
	const numberLocale = locale === "ar" ? "ar-EG-u-nu-arab" : "en-US";
	const number = new Intl.NumberFormat(numberLocale);
	const money = new Intl.NumberFormat(numberLocale, { style: "currency", currency: "USD", maximumFractionDigits: 0 });
	const cents = new Intl.NumberFormat(numberLocale, { style: "currency", currency: "USD" });
	const percent = new Intl.NumberFormat(numberLocale, { style: "percent" });
	const delta = new Intl.NumberFormat(numberLocale, { style: "percent", signDisplay: "always" });
	const day = new Intl.DateTimeFormat(numberLocale, { day: "numeric", timeZone: "UTC" });
	const revenues = [980, 1040, 1020, 1110, 1060, 1150, 1160, 1010, 1120, 1090, 1250, 1180, 1330, 1440];
	const metrics = [
		{
			id: "revenue",
			value: money.format(8420),
			delta: { text: `${delta.format(0.12)} ${copy.comparison}`, tone: "positive" as const },
			series: revenues.slice(-7),
		},
		{ id: "orders", value: number.format(186) },
		{ id: "average", value: cents.format(45.27) },
		{ id: "margin", value: percent.format(0.31) },
		{ id: "tasks", value: number.format(186) },
		{ id: "hours", value: new Intl.NumberFormat(numberLocale, { style: "unit", unit: "hour" }).format(34) },
	];
	const records =
		tasks ??
		copy.tasks.map((title, index) => ({
			id: `task-${1042 - index}`,
			title,
			squad: copy.squads[[0, 1, 4][index] ?? 0] ?? "",
		}));

	return (
		<section className="template-dashboard">
			<PageHeader title={copy.title} subtitle={copy.subtitle} meta={<Badge>{copy.demo}</Badge>} />
			<div className="ts-stat-grid">
				{metrics.map(({ id, ...metric }, index) => (
					<StatTile key={id} label={copy.metrics[index] ?? ""} foot={copy.week} {...metric} />
				))}
			</div>
			<div className="template-dashboard__grid">
				<Card title={copy.trend} subtitle={copy.daily}>
					<BarChart
						label={copy.trend}
						locale={locale}
						points={revenues.map((value, index) => ({ label: day.format(Date.UTC(2026, 9, 14 + index)), value }))}
						highlight={[7, 13]}
						formatValue={money.format}
					/>
				</Card>
				<Card title={copy.queue} subtitle={copy.queueWindow}>
					<Bars
						rows={[58, 47, 32, 26, 23].map((value, index) => ({
							label: copy.squads[index] ?? "",
							value,
							display: number.format(value),
						}))}
					/>
				</Card>
			</div>
			<Card title={copy.activity} flush={records.length > 0}>
				{records.length > 0 ? (
					<DataTable
						caption={copy.activity}
						columns={["task", "squad", "status"].map((key, index) => ({ key, label: copy.columns[index] ?? "" }))}
						rows={records.map(({ id, title, squad }) => ({
							id,
							cells: { task: title, squad, status: <StatusCell tone="success" label={copy.completed} /> },
						}))}
					/>
				) : (
					<EmptyState title={copy.empty} description={copy.emptyDetail} />
				)}
			</Card>
		</section>
	);
}
```

### dashboard.css

```css
.template-dashboard {
	display: grid;
	min-inline-size: 0;
	gap: var(--ts-space-4);
}

.template-dashboard > .ts-page-header {
	margin-block-end: var(--ts-space-2);
}

.template-dashboard__grid {
	display: grid;
	grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
	gap: var(--ts-space-4);
	align-items: start;
}

@media (max-width: 60rem) {
	.template-dashboard__grid {
		grid-template-columns: minmax(0, 1fr);
	}
}
```

## التخطيط والاستجابة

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

## الحركة

`BarChart` and `Bars` use the reveal-once recipe (`--ts-duration-enter`, 240 ms) when entering view. Under `prefers-reduced-motion: reduce`, charts render at their final values immediately.

## What it shows

An overview dashboard with six headline `StatTile` metrics, a 14-day `BarChart` revenue trend, a ranked `Bars` breakdown of tasks completed by squad and a recent-activity `DataTable` with an `EmptyState` fallback. Follows [Overview](https://github.com/moeghashim/tensquads-ui/blob/main/design/screens/Main.dc.html) and the [dashboard layout](https://github.com/moeghashim/tensquads-ui/blob/main/DESIGN.md#41-dashboard).

## Files

- `Dashboard.tsx` — Renders `Dashboard`, sample metrics and `DashboardProps`; client file.
- `dashboard.css` — 3:2 chart and breakdown grid and responsive stacking; stylesheet, not a client file.

## Copy it

Copy `templates/dashboard/` into your app. For a complete workspace page inside `AppShell`, also copy `templates/app-shell/` as a sibling folder. Import the CSS files after the library styles following the [consumer stylesheet setup](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#styles-locale-and-theme):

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
