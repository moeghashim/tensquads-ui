# القائمة والجدول

أتح البحث في السجلات واعرض حالة فارغة عند الحاجة.

## متى تستخدمه

الحالات التي صُمّم لها قالب القائمة والجدول، ومتى يناسب قالب آخر.

### استخدمه عندما

- لعرض دليل قابل للبحث للحسابات أو المتاجر لا يحتاج إلى لوحة تفاصيل جانبية.
- لتوفير حالة فارغة واضحة مع زر استعادة عند عدم تطابق البحث.

### متى لا تستخدمه

- عند الحاجة لمعاينة الصف المحدد واتخاذ إجراءات عليه بجانب الجدول، استخدم القائمة والتفاصيل بدلًا منه.

## المكوّنات المستخدمة

- `PageHeader` — accounts heading and subtitle.
- `Card` — flush raised table card with search and filter controls in its header.
- `Input` — search box filtering companies by name or domain.
- `Button` — active-only toggle and Clear filters recovery action.
- `DataTable`, `EntityCell`, `StatusCell` — tabular list with entity details and status badges.
- `EmptyState` — distinct states for no records yet and no search matches.

## الشيفرة

Copy `templates/list/` into your app. For a complete workspace page inside `AppShell`, also copy `templates/app-shell/` as a sibling folder. Import the CSS files after the library styles following the [consumer stylesheet setup](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#styles-locale-and-theme):

```css
@import "../app-shell/app-shell.css";
@import "./list.css";
```

Omit `../app-shell/app-shell.css` if you mount `List` inside your own shell.

- [عرض على GitHub](https://github.com/moeghashim/tensquads-ui/tree/main/templates/list)

### List.tsx

```tsx
import { Button, Card, DataTable, EmptyState, EntityCell, Input, PageHeader, StatusCell } from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";

type Account = { id: string; name: string; domain: string; plan: string; active: boolean; squads: number };

const defaults = {
	en: {
		title: "Accounts",
		subtitle: "See companies, subscription plans and active squads.",
		table: "Companies",
		search: "Search companies",
		activeOnly: "Active only",
		columns: { company: "Company", plan: "Plan", status: "Status", squads: "Squads" },
		active: "Active",
		paused: "Paused",
		empty: "No companies yet",
		emptyDetail: "Companies appear here when they join your workspace.",
		noResults: "No matching companies",
		tryAgain: "Change the search or clear the filters.",
		clear: "Clear filters",
		accounts: [
			{
				id: "northstar",
				name: "Northstar Goods",
				domain: "northstar.example",
				plan: "Growth",
				active: true,
				squads: 5,
			},
			{ id: "forms", name: "Forma Studio", domain: "forma.example", plan: "Starter", active: true, squads: 3 },
			{ id: "coast", name: "Coast Supply", domain: "coast.example", plan: "Growth", active: false, squads: 4 },
			{ id: "common", name: "Common Store", domain: "common.example", plan: "Starter", active: true, squads: 2 },
		],
	},
	ar: {
		title: "الحسابات",
		subtitle: "تابع الشركات وخطط الاشتراك والفرق النشطة.",
		table: "الشركات",
		search: "البحث عن شركة",
		activeOnly: "النشطة فقط",
		columns: { company: "الشركة", plan: "الخطة", status: "الحالة", squads: "الفرق" },
		active: "نشط",
		paused: "متوقف",
		empty: "لا توجد شركات بعد",
		emptyDetail: "تظهر الشركات هنا عند انضمامها إلى مساحة عملك.",
		noResults: "لا توجد شركات مطابقة",
		tryAgain: "غيّر عبارة البحث أو امسح عوامل التصفية.",
		clear: "مسح عوامل التصفية",
		accounts: [
			{ id: "northstar", name: "متجر النجم", domain: "northstar.example", plan: "النمو", active: true, squads: 5 },
			{ id: "forms", name: "استوديو فورما", domain: "forma.example", plan: "البداية", active: true, squads: 3 },
			{ id: "coast", name: "إمدادات الساحل", domain: "coast.example", plan: "النمو", active: false, squads: 4 },
			{ id: "common", name: "المتجر العام", domain: "common.example", plan: "البداية", active: true, squads: 2 },
		],
	},
};

type Filters = { query: string; activeOnly: boolean };
const emptyFilters: Filters = { query: "", activeOnly: false };

export type ListProps = {
	locale?: Locale;
	copy?: typeof defaults.en;
	accounts?: Account[];
	filters?: Filters;
	onFiltersChange?: (filters: Filters) => void;
};

export function List({
	locale = "en",
	copy = defaults[locale],
	accounts = copy.accounts,
	filters = emptyFilters,
	onFiltersChange,
}: ListProps) {
	const number = new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US");
	const query = filters.query.trim().toLocaleLowerCase(locale);
	const matches = accounts.filter(
		({ name, domain, active }) =>
			(!filters.activeOnly || active) &&
			[name, domain].some((text) => text.toLocaleLowerCase(locale).includes(query)),
	);
	return (
		<section className="template-list">
			<PageHeader title={copy.title} subtitle={copy.subtitle} />
			<Card
				title={copy.table}
				count={number.format(matches.length)}
				flush={matches.length > 0}
				actions={
					onFiltersChange && (
						<div className="template-list__filters">
							<Input
								type="search"
								aria-label={copy.search}
								placeholder={copy.search}
								value={filters.query}
								onValueChange={(query) => onFiltersChange({ ...filters, query })}
							/>
							<Button
								variant="soft"
								size="sm"
								aria-pressed={filters.activeOnly}
								onClick={() => onFiltersChange({ ...filters, activeOnly: !filters.activeOnly })}
							>
								{copy.activeOnly}
							</Button>
						</div>
					)
				}
			>
				{matches.length > 0 ? (
					<DataTable
						caption={copy.table}
						columns={[
							{ key: "company", label: copy.columns.company },
							{ key: "plan", label: copy.columns.plan },
							{ key: "status", label: copy.columns.status },
							{ key: "squads", label: copy.columns.squads, align: "end" },
						]}
						rows={matches.map(({ id, name, domain, plan, active, squads }) => ({
							id,
							cells: {
								company: <EntityCell name={name} detail={domain} />,
								plan,
								status: (
									<StatusCell
										label={active ? copy.active : copy.paused}
										tone={active ? "success" : "default"}
									/>
								),
								squads: number.format(squads),
							},
						}))}
					/>
				) : accounts.length > 0 ? (
					<EmptyState
						title={copy.noResults}
						description={copy.tryAgain}
						action={
							onFiltersChange && (
								<Button variant="soft" onClick={() => onFiltersChange(emptyFilters)}>
									{copy.clear}
								</Button>
							)
						}
					/>
				) : (
					<EmptyState title={copy.empty} description={copy.emptyDetail} />
				)}
			</Card>
		</section>
	);
}
```

### list.css

```css
.template-list > .ts-page-header {
	margin-block-end: var(--ts-space-6);
}

.template-list__filters {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--ts-space-1);
}

.template-list__filters [data-slot="input"] {
	inline-size: 12rem;
	max-inline-size: 100%;
}

@media (max-width: 47.5rem) {
	.template-list__filters,
	.template-list__filters [data-slot="input"] {
		inline-size: 100%;
	}
}
```

## التخطيط والاستجابة

- Desktop (`> 47.5rem` / `760px`): card header keeps the `12rem` search input and active-only filter button inline beside the table title.
- Mobile (`<= 47.5rem` / `760px`): toolbar controls wrap and the search input expands to `100%` width; `DataTable` scrolls inside its own container with no page overflow.

## الحركة

The active-only toggle and Clear filters button use the press recipe (`--ts-duration-press`, 100 ms). Under `prefers-reduced-motion: reduce`, press scaling is disabled while focus and hover states stay visible.

## What it shows

A searchable, filterable `DataTable` of company accounts inside a raised `Card` with inline search and active-only toggle controls in the card header, plus distinct empty states for zero records and zero search matches. Follows [Accounts](https://github.com/moeghashim/tensquads-ui/blob/main/design/screens/Accounts.dc.html) and the [list layout](https://github.com/moeghashim/tensquads-ui/blob/main/DESIGN.md#42-list-and-table).

## Files

- `List.tsx` — Renders `List`, sample accounts and `ListProps`; client file.
- `list.css` — Card header toolbar layout, `12rem` search input width and mobile wrapping; stylesheet, not a client file.

## Copy it

Copy `templates/list/` into your app. For a complete workspace page inside `AppShell`, also copy `templates/app-shell/` as a sibling folder. Import the CSS files after the library styles following the [consumer stylesheet setup](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#styles-locale-and-theme):

```css
@import "../app-shell/app-shell.css";
@import "./list.css";
```

Omit `../app-shell/app-shell.css` if you mount `List` inside your own shell.

## Data

Sample company records and localized strings live in `templates/list/List.tsx` (`defaults`). Pass `ListProps` to wire your data and URL or page state:

- `locale`: `"en" | "ar"` (defaults to `"en"`).
- `accounts`: company records in newest-first order.
- `filters`: `{ query: string; activeOnly: boolean }` owned by the host page or URL.
- `onFiltersChange`: callback receiving the updated filter object when search text, active-only toggle or Clear filters changes.

## Components used

- `PageHeader` — accounts heading and subtitle.
- `Card` — flush raised table card with search and filter controls in its header.
- `Input` — search box filtering companies by name or domain.
- `Button` — active-only toggle and Clear filters recovery action.
- `DataTable`, `EntityCell`, `StatusCell` — tabular list with entity details and status badges.
- `EmptyState` — distinct states for no records yet and no search matches.

## Layout

- Desktop (`> 47.5rem` / `760px`): card header keeps the `12rem` search input and active-only filter button inline beside the table title.
- Mobile (`<= 47.5rem` / `760px`): toolbar controls wrap and the search input expands to `100%` width; `DataTable` scrolls inside its own container with no page overflow.

## Motion and reduced motion

The active-only toggle and Clear filters button use the press recipe (`--ts-duration-press`, 100 ms). Under `prefers-reduced-motion: reduce`, press scaling is disabled while focus and hover states stay visible.

## Right to left

Set `lang="ar" dir="rtl"` on `<html>` and pass `locale="ar"`. Table columns, search input, numeric values and status badges mirror automatically through logical CSS properties.

## Accessibility

- The search `Input` carries an accessible label; the active-only toggle exposes `aria-pressed`.
- `DataTable` uses semantic column headers and `EntityCell` / `StatusCell` text labels.
- Keyboard users move through the search field, filter toggle and Clear filters button with Tab and activate buttons with Enter or Space.
