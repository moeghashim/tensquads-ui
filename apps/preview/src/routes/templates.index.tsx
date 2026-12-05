import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@tensquads/ui/react";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import { DocsLayout } from "../components/docs-layout";
import { DocsSidebar, type DocsSidebarGroup } from "../components/docs-sidebar";
import { TemplateMiniature } from "../components/template-miniature";
import { getPreviewState } from "../state";
import {
	featuredTemplateName,
	formatComponentCount,
	formatTemplateNumber,
	gridTemplateNames,
	isTemplateGroup,
	type TemplateGroupId,
	type TemplateName,
	templateCopy,
	templateGroupCopy,
	templateGroupOrder,
	templateNames,
	templates,
	templatesByGroup,
} from "../template-catalog";
import "../styles/components-index.css";
import "../styles/templates.css";

type GroupTab = "all" | TemplateGroupId;
type TemplatesSearch = Record<string, unknown> & { group?: TemplateGroupId };

function parseGroup(value: unknown): TemplateGroupId | undefined {
	return isTemplateGroup(value) ? value : undefined;
}

export const Route = createFileRoute("/templates/")({
	validateSearch: (search: Record<string, unknown>): TemplatesSearch => ({
		...search,
		group: parseGroup(search.group),
	}),
	component: TemplateIndex,
});

function DocIcon() {
	return (
		<span className="tpl-icon tpl-flip-rtl" aria-hidden="true">
			<svg aria-hidden="true" viewBox="0 0 24 24">
				<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
				<path d="M14 3v5h5" />
				<path d="M9 13h6" />
				<path d="M9 17h4" />
			</svg>
		</span>
	);
}

function ArrowEndIcon() {
	return (
		<span className="tpl-icon tpl-flip-rtl" aria-hidden="true">
			<svg aria-hidden="true" viewBox="0 0 24 24">
				<path d="M5 12h14" />
				<path d="m13 6 6 6-6 6" />
			</svg>
		</span>
	);
}

function TemplateIndex() {
	const search = Route.useSearch();
	const navigate = useNavigate();
	const { locale } = getPreviewState(search);
	const copy = templateCopy[locale];
	const groupLabels = templateGroupCopy[locale];
	const activeGroup: GroupTab = parseGroup(search.group) ?? "all";
	const { group: _group, ...templateSearch } = search;

	const sidebarGroups: DocsSidebarGroup[] = templateGroupOrder.map((groupId) => {
		const items = templatesByGroup(groupId);
		return {
			id: groupId,
			label: groupLabels[groupId],
			count: formatTemplateNumber(items.length, locale),
			defaultOpen: activeGroup === "all" ? groupId === "conversation" : groupId === activeGroup,
			items: items.map((item) => ({
				id: item,
				label: templates[item][locale].title,
				to: "/templates/$name",
				params: { name: item },
				search: templateSearch,
			})),
		};
	});

	const renderCard = (name: TemplateName, headingLevel: 2 | 3) => {
		const entry = templates[name];
		const localized = entry[locale];
		const shownComponents = entry.highlightComponents.slice(0, 3);
		const Heading = headingLevel === 2 ? "h2" : "h3";
		return (
			<Link className="tpl-card" key={name} to="/templates/$name" params={{ name }} search={templateSearch}>
				<div className="tpl-card__stage">
					<TemplateMiniature id={name} locale={locale} />
				</div>
				<div className="tpl-card__body">
					<div className="tpl-card__title-row">
						<Heading>{localized.title}</Heading>
						<span className="tpl-tag">{groupLabels[entry.group]}</span>
					</div>
					<p>{localized.description}</p>
				</div>
				<div className="tpl-card__meta">
					<div className="tpl-card__chips" dir="ltr">
						{shownComponents.map((component) => (
							<span className="tpl-chip" key={component}>
								{component}
							</span>
						))}
					</div>
					<span className="tpl-card__count">{formatComponentCount(entry.components.length, locale)}</span>
				</div>
			</Link>
		);
	};

	const featured = templates[featuredTemplateName];
	const featuredLocalized = featured[locale];
	const extraFeaturedCount = featured.components.length - featured.highlightComponents.length;

	return (
		<DocsLayout
			sidebarLabel={copy.catalogLabel}
			mainClassName="tpl-page"
			sidebar={
				<DocsSidebar
					allLink={{
						label: copy.allTemplates,
						count: formatTemplateNumber(templateNames.length, locale),
						to: "/templates",
						search: templateSearch,
						active: activeGroup === "all",
					}}
					groups={sidebarGroups}
					navLabel={copy.groupsLabel}
				/>
			}
		>
			<header className="idx-hero">
				<div className="idx-hero__copy sl-prose">
					<h1>{copy.title}</h1>
					<p>{copy.lead}</p>
				</div>
				<div className="idx-hero__controls">
					<Button variant="soft" size="sm" pill render={<Link to="/foundations/guide" search={templateSearch} />}>
						{copy.guide}
					</Button>
					<Button variant="outline" size="sm" pill render={<a href="/llms.txt" />}>
						<DocIcon />
						<span dir="ltr">llms.txt</span>
					</Button>
				</div>
			</header>

			<Tabs
				className="idx-tabs-root"
				value={activeGroup}
				onValueChange={(value) => {
					if (value === "all") {
						void navigate({ to: ".", search: templateSearch, replace: true });
					} else if (isTemplateGroup(value)) {
						void navigate({ to: ".", search: { ...templateSearch, group: value }, replace: true });
					}
				}}
			>
				<TabsList className="idx-tabs" aria-label={copy.groupsLabel}>
					<TabsTab className="idx-tab" value="all">
						<span>{copy.all}</span>
						<span className="idx-tab__count">{formatTemplateNumber(templateNames.length, locale)}</span>
					</TabsTab>
					{templateGroupOrder.map((groupId) => (
						<TabsTab className="idx-tab" key={groupId} value={groupId}>
							<span>{groupLabels[groupId]}</span>
							<span className="idx-tab__count">
								{formatTemplateNumber(templatesByGroup(groupId).length, locale)}
							</span>
						</TabsTab>
					))}
				</TabsList>

				<TabsPanel className="idx-panel" value="all">
					{activeGroup === "all" && (
						<div className="tpl-catalog">
							<Link
								className="tpl-featured"
								to="/templates/$name"
								params={{ name: featuredTemplateName }}
								search={templateSearch}
							>
								<div className="tpl-featured__stage">
									<TemplateMiniature id={featuredTemplateName} locale={locale} />
								</div>
								<div className="tpl-featured__body">
									<div className="tpl-featured__tags">
										<span className="tpl-tag is-accent">{copy.featured}</span>
										<span className="tpl-tag">{groupLabels[featured.group]}</span>
									</div>
									<h2>{featuredLocalized.title}</h2>
									<p>{featuredLocalized.description}</p>
									<div className="tpl-featured__chips" dir="ltr">
										{featured.highlightComponents.map((component) => (
											<span className="tpl-chip" key={component}>
												{component}
											</span>
										))}
										{extraFeaturedCount > 0 && (
											<span className="tpl-chip is-muted">
												+{formatTemplateNumber(extraFeaturedCount, locale)}
											</span>
										)}
									</div>
									<div className="tpl-featured__foot">
										<span className="tpl-card__count">
											{formatComponentCount(featured.components.length, locale)}
										</span>
										<span className="tpl-featured__cta">
											<span>{copy.openTemplate}</span>
											<ArrowEndIcon />
										</span>
									</div>
								</div>
							</Link>
							<div className="tpl-grid">{gridTemplateNames.map((name) => renderCard(name, 3))}</div>
						</div>
					)}
				</TabsPanel>

				{templateGroupOrder.map((groupId) => (
					<TabsPanel className="idx-panel" key={groupId} value={groupId}>
						{activeGroup === groupId && (
							<div className="tpl-grid">{templatesByGroup(groupId).map((name) => renderCard(name, 2))}</div>
						)}
					</TabsPanel>
				))}
			</Tabs>
		</DocsLayout>
	);
}
