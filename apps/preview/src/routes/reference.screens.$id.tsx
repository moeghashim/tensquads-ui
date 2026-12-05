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
import { productScreens, productScreenTitle } from "../reference";
import { getPreviewState } from "../state";

export const Route = createFileRoute("/reference/screens/$id")({
	loader: ({ params }) => {
		const screen = productScreens.find(({ id }) => id === params.id);
		if (!screen) throw notFound();
		return screen;
	},
	component: ScreenPage,
});

function ScreenPage() {
	const screen = Route.useLoaderData();
	const search = useRouterState({ select: (state) => state.location.search });
	const { locale } = getPreviewState(search);
	const copy = siteCopy[locale];
	const title = productScreenTitle(screen, locale);
	const numbers = new Intl.NumberFormat(locale);
	const toc = [{ id: "viewer", label: locale === "ar" ? "معاينة الشاشة" : "Screen preview", active: true }];
	const askLead =
		locale === "ar"
			? "انسخ هذا الأمر لوكيل البرمجة لمقارنة شاشتك مع هذه الشاشة المرجعية."
			: "Paste this prompt into your coding agent to compare your screen against this reference.";
	const prompt = `Match the layout, spacing, surfaces and tokens of the "${screen.title}" reference screen (${screen.src}) using @tensquads/ui components and DESIGN.md.`;

	return (
		<DocsLayout
			sidebarLabel={referenceSidebarLabel(locale)}
			railLabel={docsRailLabel(locale)}
			mainClassName="docs-main"
			sidebar={<ReferenceSidebar locale={locale} search={search} active={{ kind: "screen", id: screen.id }} />}
			rail={<DocsArticleRail locale={locale} toc={toc} askLead={askLead} prompt={prompt} />}
		>
			<DocsPageHeader
				locale={locale}
				breadcrumb={[{ label: copy.designSystem.screens, to: "/reference/screens", search }, { label: title }]}
				title={title}
				lead={copy.reference.dimensions(numbers.format(screen.width), numbers.format(screen.height))}
				resourceHref={llmsUrl}
				toc={toc}
			/>
			<section id="viewer">
				<ReferenceViewer {...screen} title={title} locale={locale} />
			</section>
		</DocsLayout>
	);
}
