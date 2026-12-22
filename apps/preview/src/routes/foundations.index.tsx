import { createFileRoute, useRouterState } from "@tanstack/react-router";
import { DesignReferenceLinks, FoundationLinks, llmsUrl } from "../components/design-reference";
import { DocsLayout } from "../components/docs-layout";
import { DocsPageHeader, FoundationsSidebar, foundationsSidebarLabel } from "../components/docs-nav";
import { siteCopy } from "../copy";
import { getPreviewState, readerSearch } from "../state";

export const Route = createFileRoute("/foundations/")({ component: FoundationsPage });

function FoundationsPage() {
	const search = useRouterState({ select: (state) => readerSearch(state.location.search) });
	const { locale, direction } = getPreviewState(search);
	const copy = siteCopy[locale].designSystem;

	return (
		<DocsLayout
			sidebarLabel={foundationsSidebarLabel(locale)}
			mainClassName="docs-main docs-main--index"
			sidebar={<FoundationsSidebar locale={locale} search={search} active="index" />}
		>
			<DocsPageHeader locale={locale} title={copy.foundations} lead={copy.foundationLead} resourceHref={llmsUrl} />
			<FoundationLinks locale={locale} direction={direction} search={search} descriptions />
			<nav className="design-reference-row" aria-label={copy.reference}>
				<strong>{copy.reference}</strong>
				<DesignReferenceLinks locale={locale} search={search} />
			</nav>
		</DocsLayout>
	);
}
