import { createFileRoute, Link } from "@tanstack/react-router";
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "@tensquads/ui/react";
import { useState } from "react";
import { type ComponentName, catalogGroups, openUIComponents } from "../catalog";
import { CatalogPreview } from "../components/catalog-preview";
import { DocsLayout } from "../components/docs-layout";
import { DocsSidebar, type DocsSidebarGroup } from "../components/docs-sidebar";
import { TaskJumps } from "../components/task-jumps";
import { siteCopy } from "../copy";
import { getPreviewState } from "../state";
import { rankedComponents, resultCount } from "../task-search";
import "../styles/components-index.css";

type Category = keyof typeof catalogGroups;
type GroupTab = "all" | Category;
type Filter = "all" | "openui" | "react";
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
	const [query, setQuery] = useState("");
	const [filter, setFilter] = useState<Filter>("all");
	const activeGroup: GroupTab = parseGroup(search.group) ?? "all";
	const { group: _group, item: selectedItem, stage: _stage, example: _example, ...componentSearch } = search;

	const formatCount = new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US");
	const groupsWithItems = rankedComponents(
		query,
		(name) => filter === "all" || openUIComponents.has(name) === (filter === "openui"),
	);
	const visibleCategories = groupsWithItems.filter(({ names }) => names.length > 0);
	const filteredTotal = groupsWithItems.reduce((sum, { names }) => sum + names.length, 0);
	const selectedGroup = activeGroup === "all" ? null : groupsWithItems.find(({ id }) => id === activeGroup);

	const sidebarGroups: DocsSidebarGroup[] = groupsWithItems.map(({ id, names }) => ({
		id,
		label: copy.groups[id],
		count: formatCount.format(names.length),
		defaultOpen: activeGroup === "all" ? id === "actions" : id === activeGroup,
		to: "/components",
		search: { ...componentSearch, group: id },
		active: activeGroup === id,
		items: names.map((name) => ({
			id: name,
			active: selectedItem === name,
			label: name,
			to: "/components/$name",
			params: { name },
			search: componentSearch,
			dir: "ltr" as const,
		})),
	}));

	const renderSection = (id: Category, names: readonly ComponentName[]) => (
		<section className="idx-section" id={`group-${id}`} key={id} aria-labelledby={`category-${id}`}>
			<header className="idx-section__head">
				<div className="idx-section__title">
					<h2 id={`category-${id}`}>{copy.groups[id]}</h2>
					<span className="idx-tab__count">{formatCount.format(names.length)}</span>
				</div>
				<p>{copy.groupLeads[id]}</p>
			</header>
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
						onChange: setQuery,
						placeholder: copy.filter,
						ariaLabel: copy.filter,
						shortcut: "/",
					}}
					allLink={{
						label: pageCopy.backToComponents,
						count: formatCount.format(filteredTotal),
						to: "/components",
						search: { ...componentSearch, group: undefined },
						active: activeGroup === "all",
					}}
					groups={sidebarGroups}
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
							if (value === "all" || value === "openui" || value === "react") setFilter(value);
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

			{query.trim() && (selectedGroup?.names.length ?? filteredTotal) > 0 && (
				<p role="status" className="idx-result-count">
					{resultCount(selectedGroup?.names.length ?? filteredTotal, locale)}
				</p>
			)}
			{selectedGroup ? (
				selectedGroup.names.length === 0 ? (
					<p className="idx-empty" role="status">
						{copy.noMatches}
					</p>
				) : (
					<div className="idx-sections">{renderSection(selectedGroup.id, selectedGroup.names)}</div>
				)
			) : visibleCategories.length === 0 ? (
				<p className="idx-empty" role="status">
					{copy.noMatches}
				</p>
			) : (
				<div className="idx-sections">{visibleCategories.map(({ id, names }) => renderSection(id, names))}</div>
			)}
		</DocsLayout>
	);
}
