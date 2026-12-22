import { createFileRoute, useRouterState } from "@tanstack/react-router";
import guide from "../../../../DESIGN.md?raw";
import { llmsUrl } from "../components/design-reference";
import { extractMarkdownToc, MarkdownProse } from "../components/docs/markdown-document";
import { DocsLayout } from "../components/docs-layout";
import {
	DocsArticleRail,
	DocsPageHeader,
	docsRailLabel,
	FoundationsSidebar,
	foundationsSidebarLabel,
} from "../components/docs-nav";
import { siteCopy } from "../copy";
import { formatSiteHref, rewriteRepoLink } from "../markdown-links";
import { getPreviewState, readerSearch } from "../state";

export const Route = createFileRoute("/foundations/guide")({ component: DesignGuidePage });

const markdown = guide.replaceAll("](https://tensquads-ui-preview.moe-678.workers.dev/", "](/");
const guideToc = extractMarkdownToc(markdown, 2).map((item, index) => ({
	...item,
	active: index === 0,
}));

function DesignGuidePage() {
	const search = useRouterState({ select: (state) => readerSearch(state.location.search) });
	const { locale } = getPreviewState(search);
	const design = siteCopy[locale].designSystem;
	const { title, sourceLanguage } = design.foundationsIndex.guide;
	const askLead =
		locale === "ar"
			? "انسخ هذا الأمر لوكيل البرمجة ليتّبع قواعد دليل التصميم ورموز --ts-*."
			: "Paste this prompt into your coding agent to follow DESIGN.md and semantic --ts-* tokens.";
	const prompt =
		"Read DESIGN.md (served at /foundations/guide) before building any tensquads screen. Follow its shell, layout, token, RTL and contrast rules.";

	return (
		<DocsLayout
			sidebarLabel={foundationsSidebarLabel(locale)}
			railLabel={docsRailLabel(locale)}
			mainClassName="docs-main"
			sidebar={<FoundationsSidebar locale={locale} search={search} active="guide" />}
			rail={<DocsArticleRail locale={locale} toc={guideToc} askLead={askLead} prompt={prompt} />}
		>
			<DocsPageHeader
				locale={locale}
				breadcrumb={[{ label: design.foundations, to: "/foundations", search }, { label: title }]}
				title={title}
				resourceHref={llmsUrl}
				toc={guideToc}
			/>
			{sourceLanguage && <p className="sl-prose">{sourceLanguage}</p>}
			<article className="markdown-document reference-prose docs-prose-article design-guide" lang="en" dir="ltr">
				<MarkdownProse
					markdown={markdown}
					showCode
					omitTitle
					headingIds
					resolveHref={(href) =>
						rewriteRepoLink(href, "", {
							mode: "html",
							siteHref: (path, hash) => formatSiteHref(path, hash, search),
						})
					}
				/>
			</article>
		</DocsLayout>
	);
}
