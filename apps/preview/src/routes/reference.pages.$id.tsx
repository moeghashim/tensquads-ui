import { createFileRoute, notFound, useRouterState } from "@tanstack/react-router";
import { llmsUrl } from "../components/design-reference";
import { DocsLayout } from "../components/docs-layout";
import {
	DocsArticleRail,
	DocsPageHeader,
	docsRailLabel,
	ReferenceSidebar,
	referenceSidebarLabel,
} from "../components/docs-nav";
import { ReferenceViewer } from "../components/reference-viewer";
import { siteCopy } from "../copy";
import { pageDesigns } from "../reference";
import { getPreviewState } from "../state";

export const Route = createFileRoute("/reference/pages/$id")({
	loader: ({ params }) => {
		const design = pageDesigns.find(({ id }) => id === params.id);
		if (!design) throw notFound();
		return design;
	},
	component: PageDesign,
});

function PageDesign() {
	const design = Route.useLoaderData();
	const search = useRouterState({ select: (state) => state.location.search });
	const { locale } = getPreviewState(search);
	const copy = siteCopy[locale];
	const title = copy.reference.pageTitles[design.id];
	const toc = [{ id: "viewer", label: locale === "ar" ? "معاينة التصميم" : "Design preview", active: true }];
	const askLead =
		locale === "ar"
			? "انسخ هذا الأمر لوكيل البرمجة لمقارنة التنفيذ مع تصميم الصفحة المرجعي."
			: "Paste this prompt into your coding agent to compare your implementation with this page design.";
	const prompt = `Match the structure, spacing and tokens of the "${title}" reference page (${design.src}) using @tensquads/ui components and DESIGN.md.`;

	return (
		<DocsLayout
			sidebarLabel={referenceSidebarLabel(locale)}
			railLabel={docsRailLabel(locale)}
			mainClassName="docs-main"
			sidebar={<ReferenceSidebar locale={locale} search={search} active={{ kind: "page", id: design.id }} />}
			rail={<DocsArticleRail locale={locale} toc={toc} askLead={askLead} prompt={prompt} />}
		>
			<DocsPageHeader
				locale={locale}
				breadcrumb={[{ label: copy.designSystem.pages, to: "/reference/pages", search }, { label: title }]}
				title={title}
				lead={copy.designSystem.pages}
				resourceHref={llmsUrl}
				toc={toc}
			/>
			<section id="viewer">
				<ReferenceViewer {...design} title={title} locale={locale} />
			</section>
		</DocsLayout>
	);
}
