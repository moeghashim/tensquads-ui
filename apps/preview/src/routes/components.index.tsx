import { createFileRoute, Link } from "@tanstack/react-router";
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "@tensquads/ui/react";

import { type ComponentName, catalogGroups, openUIComponents } from "../catalog";
import { CatalogPreview } from "../components/catalog-preview";
import { DocsLayout } from "../components/docs-layout";
import { DocsSidebar, type DocsSidebarGroup } from "../components/docs-sidebar";
import { SearchRecovery } from "../components/search-recovery";
import { TaskJumps } from "../components/task-jumps";
import { siteCopy } from "../copy";
import { getPreviewState } from "../state";
import { rankedComponents, resultCount } from "../task-search";
import "../styles/components-index.css";

type Category = keyof typeof catalogGroups;
type GroupTab = "all" | Category;
type ComponentsSearch = Record<string, unknown> & { group?: Category };

function parseGroup(value: unknown): Category | undefined {
	return typeof value === "string" && Object.hasOwn(catalogGroups, value) ? (value as Category) : undefined;
}

export const Route = createFileRoute("/components/")({
	validateSearch: (search: Record<string, unknown>): ComponentsSearch => ({
		...search,
		group: parseGroup(search.group),
	}),
	component: ComponentsPage,
});

const categories = Object.keys(catalogGroups) as Category[];
const componentTotal = categories.reduce((sum, id) => sum + catalogGroups[id].length, 0);

function ComponentsPage() {
	const search = Route.useSearch();
	const { locale, direction } = getPreviewState(search);
	const copy = siteCopy[locale].designSystem;
	const pageCopy = siteCopy[locale].componentPage;
	const navigate = Route.useNavigate();
	const query = typeof search.q === "string" ? search.q : "";
	const filter = search.type === "openui" || search.type === "react" ? search.type : "all";
	const updateFilters = (values: { q?: string; type?: string }) =>
		void navigate({ search: (previous) => ({ ...previous, ...values }), replace: true, resetScroll: false });
	const activeGroup: GroupTab = parseGroup(search.group) ?? "all";
	const {
		group: _group,
		item: selectedItem,
		stage: _stage,
		example: _example,
		q: _q,
		type: _type,
		...componentSearch
	} = search;

	const formatCount = new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US");
	const matches = rankedComponents(
		query,
		(name) => filter === "all" || openUIComponents.has(name) === (filter === "openui"),
	);
	const visible = matches.filter(({ id }) => activeGroup === "all" || activeGroup === id);
	const searching = Boolean(query.trim());
	const sidebarItem = (name: ComponentName) => ({
		id: name,
		active: selectedItem === name,
		label: name,
		to: "/components/$name",
		params: { name },
		search: componentSearch,
		dir: "ltr" as const,
	});
	const sidebarGroups: DocsSidebarGroup[] = categories.map((id) => {
		const items = matches.filter((item) => item.id === id).map(({ name }) => sidebarItem(name));
		return {
			id,
			label: copy.groups[id],
			count: formatCount.format(items.length),
			items,
			defaultOpen: activeGroup === "all" ? id === "actions" : id === activeGroup,
			to: "/components",
			search: { ...search, group: id },
			active: activeGroup === id,
		};
	});

	const renderGrid = (names: readonly ComponentName[]) => (
		<div className="idx-grid">
			{names.map((name) => {
				const openUI = openUIComponents.has(name);
				return (
					<Link
						className="idx-card component-card"
						to="/components/$name"
						params={{ name }}
						search={componentSearch}
						key={name}
					>
						<div className="idx-card__head">
							<div className="idx-card__title-row">
								<strong lang="en" dir="ltr">
									{name}
								</strong>
								{openUI && (
									<span className="idx-card__pill" lang="en" dir="ltr">
										OpenUI
									</span>
								)}
							</div>
							<p>{copy.componentLeads[name]}</p>
						</div>
						<CatalogPreview name={name} locale={locale} direction={direction} />
					</Link>
				);
			})}
		</div>
	);
	const renderSection = (id: Category, names: readonly ComponentName[]) => (
		<section className="idx-section" id={`group-${id}`} key={id} aria-labelledby={`category-${id}`}>
			<header className="idx-section__head">
				<div className="idx-section__title">
					<h2 id={`category-${id}`}>{copy.groups[id]}</h2>
					<span className="idx-tab__count">{formatCount.format(names.length)}</span>
				</div>
				<p>{copy.groupLeads[id]}</p>
			</header>
			{renderGrid(names)}
		</section>
	);

	return (
		<DocsLayout
			sidebarLabel={siteCopy[locale].nav.components}
			mainClassName="idx-page"
			sidebar={
				<DocsSidebar
					jumps={<TaskJumps area="components" locale={locale} search={componentSearch} />}
					filter={{
						value: query,
						onChange: (value) => updateFilters({ q: value || undefined }),
						placeholder: copy.filter,
						ariaLabel: copy.filter,
						shortcut: "/",
					}}
					allLink={{
						label: pageCopy.backToComponents,
						count: formatCount.format(matches.length),
						to: "/components",
						search: { ...search, group: undefined },
						active: activeGroup === "all",
					}}
					groups={searching ? undefined : sidebarGroups}
					flatItems={searching ? matches.map(({ name }) => sidebarItem(name)) : undefined}
					navLabel={copy.categories}
				/>
			}
		>
			<header className="idx-hero">
				<div className="idx-hero__copy sl-prose">
					<h1>{siteCopy[locale].nav.components}</h1>
					<p>
						{copy.catalogCount
							.replace("{total}", formatCount.format(componentTotal))
							.replace("{openui}", formatCount.format(openUIComponents.size))}
					</p>
				</div>
				<div className="idx-hero__controls">
					<SegmentedControl
						className="idx-type-seg"
						aria-label={copy.filterTypes}
						value={filter}
						onValueChange={(value) => {
							if (value === "all" || value === "openui" || value === "react")
								updateFilters({ type: value === "all" ? undefined : value });
						}}
					>
						<SegmentedControlIndicator />
						<SegmentedControlItem value="all">{copy.filterAll}</SegmentedControlItem>
						<SegmentedControlItem value="openui" dir="ltr">
							OpenUI
						</SegmentedControlItem>
						<SegmentedControlItem value="react">{copy.filterReact}</SegmentedControlItem>
					</SegmentedControl>
				</div>
			</header>

			{searching && visible.length > 0 && (
				<p role="status" className="idx-result-count">
					{resultCount(visible.length, locale)}
				</p>
			)}
			{visible.length === 0 ? (
				<>
					<p role="status" className="idx-empty">
						{copy.noMatches}
					</p>
					<SearchRecovery
						query={query}
						locale={locale}
						search={componentSearch}
						onClear={() => updateFilters({ q: undefined, type: undefined })}
					/>
				</>
			) : searching ? (
				renderGrid(visible.map(({ name }) => name))
			) : (
				<div className="idx-sections">
					{categories.map((id) => {
						const names = visible.filter((item) => item.id === id).map(({ name }) => name);
						return names.length > 0 && renderSection(id, names);
					})}
				</div>
			)}
		</DocsLayout>
	);
}
