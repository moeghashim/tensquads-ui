import { Link } from "@tanstack/react-router";
import { Button } from "@tensquads/ui/react";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import { useEffect, useRef, useState } from "react";
import { catalogGroups, openUIComponents } from "../catalog";
import { siteCopy } from "../copy";
import { formatNumber, homeCopy } from "../copy/home";
import type { Direction, Locale } from "../state";
import { CatalogPreview } from "./catalog-preview";

type GroupId = keyof typeof catalogGroups;
const groupIds = Object.keys(catalogGroups) as GroupId[];
const totalComponents = Object.values(catalogGroups).flat().length;

export function HomeBrowse({
	locale,
	direction,
	search,
}: {
	locale: Locale;
	direction: Direction;
	search: Record<string, unknown>;
}) {
	const [activeGroup, setActiveGroup] = useState<GroupId>("chat");
	const design = siteCopy[locale].designSystem;
	const copy = homeCopy[locale];
	const activeItems = catalogGroups[activeGroup];
	const { group: _group, ...baseSearch } = search;
	const section = useRef<HTMLElement>(null);
	// The live examples rest while the section is out of view, so the page does no work there.
	useEffect(() => {
		const node = section.current;
		if (!node) return;
		const observer = new IntersectionObserver(([entry]) => {
			node.toggleAttribute("data-ts-motion-reduced", !entry?.isIntersecting);
		});
		observer.observe(node);
		return () => observer.disconnect();
	}, []);

	return (
		<section className="home-browse" ref={section} aria-labelledby="browse-heading" data-ts-motion-reduced="">
			<header className="home-browse__head">
				<h2 id="browse-heading">{copy.browseTitle}</h2>
				<p>{copy.browseLead(totalComponents, groupIds.length)}</p>
			</header>

			<Tabs
				className="home-browse__tabs-root"
				value={activeGroup}
				onValueChange={(value) => {
					if (value && Object.hasOwn(catalogGroups, value)) setActiveGroup(value as GroupId);
				}}
			>
				<TabsList className="home-browse__tabs" aria-label={copy.browseTabsLabel}>
					{groupIds.map((id) => (
						<TabsTab className="home-browse__tab" value={id} key={id}>
							<span>{design.groups[id]}</span>
							<span className="home-browse__count">{formatNumber(catalogGroups[id].length, locale)}</span>
						</TabsTab>
					))}
				</TabsList>

				{groupIds.map((id) => (
					<TabsPanel className="home-browse__panel" value={id} key={id}>
						{activeGroup === id && (
							<div className="home-browse__grid">
								{catalogGroups[id].map((name) => (
									<Link
										className="home-browse__card"
										key={name}
										to="/components/$name"
										params={{ name }}
										search={search}
									>
										<div className="home-browse__card-head">
											<div className="home-browse__card-title">
												<strong dir="ltr">{name}</strong>
												{openUIComponents.has(name) && (
													<span className="home-browse__openui" dir="ltr">
														OpenUI
													</span>
												)}
											</div>
											<p>{design.componentLeads[name]}</p>
										</div>
										<CatalogPreview name={name} locale={locale} direction={direction} />
									</Link>
								))}
							</div>
						)}
					</TabsPanel>
				))}
			</Tabs>

			<div className="home-browse__ctas">
				<Button
					variant="outline"
					size="md"
					pill
					render={<Link to="/components" search={{ ...baseSearch, group: activeGroup }} />}
				>
					{copy.browseGroupCta(activeItems.length, design.groups[activeGroup])}
				</Button>
				<Button variant="soft" size="md" pill render={<Link to="/components" search={baseSearch} />}>
					{copy.browseAllCta(totalComponents)}
				</Button>
			</div>
		</section>
	);
}
