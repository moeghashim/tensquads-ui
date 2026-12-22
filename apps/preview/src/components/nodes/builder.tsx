import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { type CommandPaletteProps, themePreference } from "@tensquads/ui/react";
import { createLocalStorage } from "@ui-sdk/core";
import { useContext, useMemo } from "react";
import { demoWorkflow, type WorkflowId } from "../../../../../templates/workflow-builder/demo-workflows";
import { WorkflowBuilder } from "../../../../../templates/workflow-builder/WorkflowBuilder";
import { siteCopy } from "../../copy";
import { getPreviewState, readerSearch } from "../../state";
import { GalleryCommandDialog } from "../site-command-palette";
import { SiteCommandGroups, siteSearchEvent } from "../site-page-commands";
import { SITE_THEME_STORAGE_KEY } from "../site-shell-data";
import { BuilderTheme } from "../site-theme";

const themeStorage = createLocalStorage(SITE_THEME_STORAGE_KEY);

function BuilderSearch({ open, onOpenChange, groups, labels, locale = "en" }: CommandPaletteProps) {
	const siteGroups = useContext(SiteCommandGroups);
	const search = useRouterState({ select: (state) => state.location.search });
	return (
		<GalleryCommandDialog
			open={open}
			onOpenChange={onOpenChange}
			groups={siteGroups}
			primaryGroups={groups}
			labels={labels}
			locale={locale}
			search={readerSearch(search)}
		/>
	);
}

export function BuilderRoute({ id }: { id: WorkflowId }) {
	const search = useRouterState({ select: (state) => state.location.search as Record<string, unknown> });
	const { locale, direction } = getPreviewState(search);
	const theme = useContext(BuilderTheme);
	const navigate = useNavigate();
	const workflow = useMemo(() => demoWorkflow(id, locale), [id, locale]);
	const site = siteCopy[locale];
	const setTheme = (next: "light" | "dark") => {
		// A URL override can differ from the stored default. Persist an explicit choice even when it equals that default.
		if (!themePreference.set(next)) themeStorage.set(next);
		void navigate({ to: ".", search: { ...search, theme: next }, replace: true });
	};
	return (
		<WorkflowBuilder
			key={`${id}-${locale}-${direction}`}
			workflow={workflow}
			locale={locale}
			dir={direction}
			theme={theme}
			onTheme={setTheme}
			breadcrumbLabel={site.nav.nodes}
			renderBreadcrumbLink={({ children }) => (
				<Link to="/workflows" search={readerSearch(search)}>
					{children}
				</Link>
			)}
			commandPalette={BuilderSearch}
			searchEventName={siteSearchEvent}
		/>
	);
}
