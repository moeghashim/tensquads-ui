import { createFileRoute, Link, useRouterState } from "@tanstack/react-router";
import { Arrow, llmsUrl } from "../components/design-reference";
import { DocsLayout } from "../components/docs-layout";
import { DocsPageHeader, ReferenceSidebar, referenceSidebarLabel } from "../components/docs-nav";
import { siteCopy } from "../copy";
import { productScreens, productScreenTitle } from "../reference";
import { getPreviewState, readerSearch } from "../state";

export const Route = createFileRoute("/reference/screens/")({ component: ScreensPage });

function ScreensPage() {
	const search = useRouterState({ select: (state) => readerSearch(state.location.search) });
	const { locale, direction } = getPreviewState(search);
	const copy = siteCopy[locale];
	const numbers = new Intl.NumberFormat(locale);
	return (
		<DocsLayout
			sidebarLabel={referenceSidebarLabel(locale)}
			mainClassName="docs-main docs-main--index"
			sidebar={<ReferenceSidebar locale={locale} search={search} active={{ kind: "screens" }} />}
		>
			<DocsPageHeader
				locale={locale}
				title={copy.designSystem.screens}
				lead={copy.reference.screens}
				resourceHref={llmsUrl}
			/>
			<ul className="reference-screen-list">
				{productScreens.map((screen) => (
					<li key={screen.id}>
						<Link to="/reference/screens/$id" params={{ id: screen.id }} search={search}>
							<strong>{productScreenTitle(screen, locale)}</strong>
							<small>
								{copy.reference.dimensions(numbers.format(screen.width), numbers.format(screen.height))}
							</small>
							<Arrow direction={direction} />
						</Link>
					</li>
				))}
			</ul>
		</DocsLayout>
	);
}
