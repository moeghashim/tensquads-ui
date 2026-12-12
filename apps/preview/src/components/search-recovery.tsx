import { Link } from "@tanstack/react-router";
import { Button } from "@tensquads/ui/react";
import { useContext } from "react";
import { siteCopy } from "../copy";
import type { Locale } from "../state";
import { closestGroups } from "../task-search";

import { CatalogFilters } from "./catalog-filters";
import { useCloseDocsDrawer } from "./docs-drawer-context";

export function SearchRecovery({
	query,
	locale,
	search,
	onClear,
	onFollow,
}: {
	query: string;
	locale: Locale;
	search: Record<string, unknown>;
	onClear: () => void;
	onFollow?: () => void;
}) {
	const closeDrawer = useCloseDocsDrawer();
	const filters = useContext(CatalogFilters);
	const groups = closestGroups(query, filters?.includes);
	const ar = locale === "ar";
	return (
		<section className="task-search__empty">
			{groups.length > 0 && (
				<>
					<h2>{ar ? "مجموعات قريبة من بحثك" : "Closest groups"}</h2>
					<div className="task-search__actions">
						{groups.map((group) => (
							<Button
								key={group}
								variant="outline"
								size="sm"
								render={
									<Link
										to="/components"
										search={{
											...search,
											group,
											item: undefined,
											stage: undefined,
											example: undefined,
										}}
										onClick={(event) => {
											if (
												event.button !== 0 ||
												event.metaKey ||
												event.ctrlKey ||
												event.shiftKey ||
												event.altKey
											)
												return;
											filters?.setQuery("");
											onFollow?.();
											closeDrawer();
										}}
									/>
								}
							>
								{siteCopy[locale].designSystem.groups[group]}
							</Button>
						))}
					</div>
				</>
			)}
			<Button size="sm" onClick={onClear}>
				{ar ? "مسح البحث" : "Clear search"}
			</Button>
			{!groups.length && filters && (
				<Button size="sm" onClick={() => filters.setFilter("all")}>
					{ar ? "مسح تصفية النوع" : "Clear type filter"}
				</Button>
			)}
		</section>
	);
}
