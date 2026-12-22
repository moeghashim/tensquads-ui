import { createFileRoute, useRouterState } from "@tanstack/react-router";
import { squadmateCharacterName } from "@tensquads/ui/react";
import { AgentSlugSchema } from "@tensquads/ui/schemas";
import { DocsLayout } from "../components/docs-layout";
import { DocsArticleRail, docsRailLabel, ReferenceSidebar, referenceSidebarLabel } from "../components/docs-nav";
import { DocsTocDisclosure } from "../components/docs-rail";
import { MascotHero } from "../components/mascot-hero";
import { SquadmateStates } from "../components/squadmate-states";
import { siteCopy } from "../copy";
import { getMascotHeroCopy } from "../mascot-hero-copy";
import { getPreviewState, readerSearch } from "../state";

export const Route = createFileRoute("/reference/mascot-states")({ component: MascotStatesPage });

function MascotStatesPage() {
	const search = useRouterState({ select: (state) => readerSearch(state.location.search) });
	const { locale } = getPreviewState(search);
	const copy = siteCopy[locale];
	const toc = [
		{ id: "meet-the-squad", label: getMascotHeroCopy(locale).title, active: true },
		{ id: "states", label: copy.designSystem.states },
	];
	const askLead =
		locale === "ar"
			? "انسخ هذا الأمر لوكيل البرمجة لاستخدام Squadmate مع المعرّفات والحالات الصحيحة."
			: "Paste this prompt into your coding agent to render Squadmate with valid agent slugs and states.";
	const prompt =
		"Render agents with <Squadmate agent={slug} state={state} locale={locale} /> from @tensquads/ui/squadmates, mapping role IDs via AGENT_ROLE_TO_SLUG.";

	return (
		<DocsLayout
			sidebarLabel={referenceSidebarLabel(locale)}
			railLabel={docsRailLabel(locale)}
			mainClassName="docs-main"
			sidebar={<ReferenceSidebar locale={locale} search={search} active={{ kind: "mascot-states" }} />}
			rail={<DocsArticleRail locale={locale} toc={toc} askLead={askLead} prompt={prompt} />}
		>
			<div id="meet-the-squad">
				<MascotHero locale={locale} />
			</div>
			<DocsTocDisclosure title={docsRailLabel(locale)} items={toc} />
			<section id="states" className="reference-state-gallery" aria-label={copy.designSystem.states} tabIndex={-1}>
				{AgentSlugSchema.options.map((agent) => (
					<section key={agent} className="reference-state-group">
						<h2>{squadmateCharacterName(agent, locale)}</h2>
						<SquadmateStates agent={agent} locale={locale} />
					</section>
				))}
			</section>
		</DocsLayout>
	);
}
