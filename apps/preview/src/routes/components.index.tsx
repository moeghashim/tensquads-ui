import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Input, SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "@tensquads/ui/react";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import { useState } from "react";
import { type ComponentName, catalogGroups, openUIComponents } from "../catalog";
import { CatalogPreview } from "../components/catalog-preview";
import { siteCopy } from "../copy";
import { getPreviewState } from "../state";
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
	const navigate = useNavigate();
	const { locale, direction } = getPreviewState(search);
	const copy = siteCopy[locale].designSystem;
	const [query, setQuery] = useState("");
	const [filter, setFilter] = useState<Filter>("all");
	const activeGroup: GroupTab = parseGroup(search.group) ?? "all";
	const { group: _group, ...componentSearch } = search;

	const formatCount = new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US");
	const term = query.trim().toLocaleLowerCase(locale);

	const groupsWithItems = categories.map((id) => {
		const names = catalogGroups[id].filter((name) => {
			const openUI = openUIComponents.has(name);
			if ((filter === "openui" && !openUI) || (filter === "react" && openUI)) return false;
			return `${name} ${copy.componentLeads[name]}`.toLocaleLowerCase(locale).includes(term);
		});
		return { id, names };
	});

	const visibleCategories = groupsWithItems.filter(({ names }) => names.length > 0);
	const filteredTotal = groupsWithItems.reduce((sum, { names }) => sum + names.length, 0);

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
		<main id="main" className="design-wrap idx-page">
			<header className="idx-hero">
				<div className="idx-hero__copy">
					<h1>{siteCopy[locale].nav.components}</h1>
					<p>
						{copy.catalogCount
							.replace("{total}", formatCount.format(componentTotal))
							.replace("{openui}", formatCount.format(openUIComponents.size))}
					</p>
				</div>
				<div className="idx-hero__controls">
					<div className="idx-search">
						<svg aria-hidden="true" viewBox="0 0 24 24">
							<circle cx="10.8" cy="10.8" r="6.8" />
							<path d="m16 16 5 5" />
						</svg>
						<Input
							type="search"
							aria-label={copy.filter}
							placeholder={copy.filter}
							value={query}
							onChange={(event) => setQuery(event.currentTarget.value)}
						/>
					</div>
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

			<Tabs
				className="idx-tabs-root"
				value={activeGroup}
				onValueChange={(value) => {
					if (value === "all") {
						void navigate({ to: ".", search: componentSearch, replace: true });
					} else if (categories.includes(value as Category)) {
						void navigate({ to: ".", search: { ...componentSearch, group: value as Category }, replace: true });
					}
				}}
			>
				<TabsList className="idx-tabs" aria-label={copy.categories}>
					<TabsTab className="idx-tab" value="all">
						<span>{copy.filterAll}</span>
						<span className="idx-tab__count">{formatCount.format(filteredTotal)}</span>
					</TabsTab>
					{groupsWithItems.map(({ id, names }) => (
						<TabsTab className="idx-tab" key={id} value={id}>
							<span>{copy.groups[id]}</span>
							<span className="idx-tab__count">{formatCount.format(names.length)}</span>
						</TabsTab>
					))}
				</TabsList>

				<TabsPanel className="idx-panel" value="all">
					{activeGroup === "all" &&
						(visibleCategories.length === 0 ? (
							<p className="idx-empty" role="status">
								{copy.noMatches}
							</p>
						) : (
							<div className="idx-sections">
								{visibleCategories.map(({ id, names }) => renderSection(id, names))}
							</div>
						))}
				</TabsPanel>

				{groupsWithItems.map(({ id, names }) => (
					<TabsPanel className="idx-panel" key={id} value={id}>
						{activeGroup === id &&
							(names.length === 0 ? (
								<p className="idx-empty" role="status">
									{copy.noMatches}
								</p>
							) : (
								<div className="idx-sections">{renderSection(id, names)}</div>
							))}
					</TabsPanel>
				))}
			</Tabs>
		</main>
	);
}
