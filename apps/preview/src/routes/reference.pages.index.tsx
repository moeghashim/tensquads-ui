import { createFileRoute, Link, useRouterState } from "@tanstack/react-router";
import { Button } from "@tensquads/ui/react";
import { llmsUrl } from "../components/design-reference";
import { DocsLayout } from "../components/docs-layout";
import { DocsPageHeader, ReferenceSidebar, referenceSidebarLabel } from "../components/docs-nav";
import { siteCopy } from "../copy";
import { liveHomepages, pageDesigns } from "../reference";
import { getPreviewState, readerSearch } from "../state";

export const Route = createFileRoute("/reference/pages/")({ component: PageDesigns });

function PageDesigns() {
	const search = useRouterState({ select: (state) => readerSearch(state.location.search) });
	const { locale } = getPreviewState(search);
	const copy = siteCopy[locale];

	return (
		<DocsLayout
			sidebarLabel={referenceSidebarLabel(locale)}
			mainClassName="docs-main docs-main--index"
			sidebar={<ReferenceSidebar locale={locale} search={search} active={{ kind: "pages" }} />}
		>
			<DocsPageHeader
				locale={locale}
				title={copy.designSystem.pages}
				lead={copy.reference.pages}
				resourceHref={llmsUrl}
			/>
			<div className="reference-page-gallery">
				<article className="reference-page-card reference-page-card--homepage">
					<div className="reference-page-card__body">
						<h2>{copy.reference.homepage}</h2>
						<p>{copy.reference.homepageDescription}</p>
						<div className="reference-page-card__shots">
							<a href={liveHomepages.en} hrefLang="en" target="_blank" rel="noreferrer">
								{copy.reference.homepageEnglish}
							</a>
							<a href={liveHomepages.ar} hrefLang="ar" target="_blank" rel="noreferrer">
								{copy.reference.homepageArabic}
							</a>
						</div>
					</div>
				</article>
				{pageDesigns.map(({ id, screenshot }) => (
					<article key={id} className="reference-page-card">
						<img src={screenshot} alt="" />
						<div className="reference-page-card__body">
							<h2>{copy.reference.pageTitles[id]}</h2>
							<Button variant="soft" render={<Link to="/reference/pages/$id" params={{ id }} search={search} />}>
								{copy.reference.openViewer}
							</Button>
							<div className="reference-page-card__shots">
								<a href={screenshot}>{copy.reference.desktopShot}</a>
							</div>
						</div>
					</article>
				))}
			</div>
		</DocsLayout>
	);
}
