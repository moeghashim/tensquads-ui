import { createFileRoute, useRouterState } from "@tanstack/react-router";
import principles from "../../../../design/agent-ui/README.md?raw";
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
import { getPreviewState, readerSearch } from "../state";

export const Route = createFileRoute("/foundations/principles")({ component: PrinciplesPage });

const principlesToc = extractMarkdownToc(principles, 2).map((item, index) => ({
	...item,
	active: index === 0,
}));

function PrinciplesPage() {
	const search = useRouterState({ select: (state) => readerSearch(state.location.search) });
	const { locale } = getPreviewState(search);
	const copy = siteCopy[locale];
	const title = copy.designSystem.principles;
	const askLead =
		locale === "ar"
			? "انسخ هذا الأمر لوكيل البرمجة ليلتزم بمبادئ Agent-UI والسطوح المحايدة."
			: "Paste this prompt into your coding agent to apply the Agent-UI neutral surface and colour rules.";
	const prompt =
		"Follow the Agent-UI principles at /foundations/principles: neutral grey surfaces, colour only for state or defined roles, near-black primary actions, and semantic --ts-* tokens.";

	return (
		<DocsLayout
			sidebarLabel={foundationsSidebarLabel(locale)}
			railLabel={docsRailLabel(locale)}
			mainClassName="docs-main"
			sidebar={<FoundationsSidebar locale={locale} search={search} active="principles" />}
			rail={<DocsArticleRail locale={locale} toc={principlesToc} askLead={askLead} prompt={prompt} />}
		>
			<DocsPageHeader
				locale={locale}
				breadcrumb={[{ label: copy.designSystem.foundations, to: "/foundations", search }, { label: title }]}
				title={title}
				lead={copy.reference.principles}
				resourceHref={llmsUrl}
				toc={principlesToc}
			/>
			{copy.reference.sourceLanguage && <p className="sl-prose">{copy.reference.sourceLanguage}</p>}
			<article className="markdown-document reference-prose docs-prose-article" lang="en" dir="ltr">
				<MarkdownProse markdown={principles} headingIds />
			</article>
		</DocsLayout>
	);
}
