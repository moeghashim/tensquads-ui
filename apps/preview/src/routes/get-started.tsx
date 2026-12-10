import { createFileRoute, useRouterState } from "@tanstack/react-router";
import { CopyButton } from "@tensquads/ui/react";
import { DocsLayout } from "../components/docs-layout";
import {
	DocsArticleRail,
	DocsPageHeader,
	docsRailLabel,
	SiblingAreasSidebar,
	siblingAreasSidebarLabel,
} from "../components/docs-nav";
import { siteCopy } from "../copy";
import {
	agentBridgeExample,
	agentInstallExample,
	installExample,
	nextLayoutExample,
	nextRouteExample,
	openuiClientExample,
	openuiProgramExample,
	reactExample,
	skillInstallExample,
	styleExample,
	uiSdkVersion,
	workerExample,
} from "../get-started-examples";
import { getPreviewState } from "../state";

export const Route = createFileRoute("/get-started")({ component: GetStartedPage });

function GetStartedPage() {
	const search = useRouterState({ select: (state) => state.location.search as Record<string, unknown> });
	const { locale } = getPreviewState(search);
	const copy = siteCopy[locale].getStartedPage;
	const toc = [
		{ id: "install-heading", label: copy.installTitle, active: true },
		{ id: "styles-heading", label: copy.stylesTitle },
		{ id: "skills-heading", label: copy.skillsTitle },
		{ id: "react-heading", label: copy.reactTitle },
		{ id: "openui-client-heading", label: copy.openuiClientTitle },
		{ id: "server-heading", label: copy.serverTitle },
		{ id: "nextjs-heading", label: copy.nextjsTitle },
		{ id: "agent-heading", label: copy.agentTitle },
	];
	const askLead =
		locale === "ar"
			? "انسخ هذا الأمر لوكيل البرمجة لتثبيت @tensquads/ui واستيراد الأنماط والمهارات."
			: "Paste this prompt into your coding agent to install @tensquads/ui, styles and agent skills.";
	const prompt =
		"Set up @tensquads/ui following /get-started: install from the pinned commit, import fonts.css, tokens.css, styles.css and base.css after @layer ui-sdk, tensquads;, and read DESIGN.md and llms.txt.";

	return (
		<DocsLayout
			sidebarLabel={siblingAreasSidebarLabel(locale)}
			railLabel={docsRailLabel(locale)}
			mainClassName="docs-main get-started-page"
			sidebar={<SiblingAreasSidebar locale={locale} search={search} active="get-started" />}
			rail={<DocsArticleRail locale={locale} toc={toc} askLead={askLead} prompt={prompt} />}
		>
			<DocsPageHeader locale={locale} eyebrow={copy.eyebrow} title={copy.title} lead={copy.intro} toc={toc} />

			<section className="get-started-section" aria-labelledby="install-heading">
				<div className="get-started-section__heading">
					<span className="get-started-step" aria-hidden="true">
						01
					</span>
					<div>
						<h2 id="install-heading">{copy.installTitle}</h2>
						<p>{copy.installLead}</p>
					</div>
				</div>
				<CopyableCode code={installExample} label={copy.installCodeLabel} copy={copy} />
				<p className="get-started-note">{copy.installNote}</p>
			</section>

			<section className="get-started-section" aria-labelledby="styles-heading">
				<div className="get-started-section__heading">
					<span className="get-started-step" aria-hidden="true">
						02
					</span>
					<div>
						<h2 id="styles-heading">{copy.stylesTitle}</h2>
						<p>{copy.stylesLead}</p>
					</div>
				</div>
				<CopyableCode code={styleExample} label={copy.stylesCodeLabel} copy={copy} />
				<p className="get-started-note">{copy.stylesNote}</p>
			</section>

			<section className="get-started-section" aria-labelledby="skills-heading">
				<div className="get-started-section__heading">
					<span className="get-started-step" aria-hidden="true">
						03
					</span>
					<div>
						<h2 id="skills-heading">{copy.skillsTitle}</h2>
						<p>{copy.skillsLead}</p>
					</div>
				</div>
				<ul className="get-started-list">
					<li>
						<code>.agents/skills/tensquads-ui/SKILL.md</code>
						<span>{copy.tensquadsSkill}</span>
					</li>
					<li>
						<code>.agents/skills/ui-sdk/SKILL.md</code>
						<span>{copy.uiSdkSkill}</span>
					</li>
				</ul>
				<CopyableCode code={skillInstallExample} label={copy.skillInstallLabel} copy={copy} />
				<p className="get-started-note">{copy.skillsNote}</p>
				<p className="get-started-doc-link">
					<a href="https://github.com/moeghashim/tensquads-ui/blob/main/llms.txt" target="_blank" rel="noreferrer">
						{copy.llmsLink}
					</a>
				</p>
			</section>

			<section className="get-started-section" aria-labelledby="react-heading">
				<div className="get-started-section__heading">
					<span className="get-started-step" aria-hidden="true">
						04
					</span>
					<div>
						<h2 id="react-heading">{copy.reactTitle}</h2>
						<p>{copy.reactLead}</p>
					</div>
				</div>
				<CopyableCode code={reactExample} label={copy.reactCodeLabel} copy={copy} language="tsx" />
			</section>

			<section className="get-started-section" aria-labelledby="openui-client-heading">
				<div className="get-started-section__heading">
					<span className="get-started-step" aria-hidden="true">
						05
					</span>
					<div>
						<h2 id="openui-client-heading">{copy.openuiClientTitle}</h2>
						<p>{copy.openuiClientLead}</p>
					</div>
				</div>
				<CopyableCode code={openuiClientExample} label={copy.openuiClientCodeLabel} copy={copy} language="tsx" />
				<p className="get-started-note">{copy.openuiClientNote}</p>
				<CopyableCode
					code={openuiProgramExample}
					label={copy.openuiProgramCodeLabel}
					copy={copy}
					language="openui"
				/>
				<p className="get-started-note">{copy.openuiProgramNote}</p>
			</section>

			<section className="get-started-section" aria-labelledby="server-heading">
				<div className="get-started-section__heading">
					<span className="get-started-step" aria-hidden="true">
						06
					</span>
					<div>
						<h2 id="server-heading">{copy.serverTitle}</h2>
						<p>{copy.serverLead}</p>
					</div>
				</div>
				<CopyableCode code={workerExample} label={copy.workerCodeLabel} copy={copy} language="ts" />
				<p className="get-started-note">{copy.sdkNote}</p>
				<p className="get-started-note">{copy.serverNote}</p>
			</section>

			<section className="get-started-section" aria-labelledby="nextjs-heading">
				<div className="get-started-section__heading">
					<span className="get-started-step" aria-hidden="true">
						07
					</span>
					<div>
						<h2 id="nextjs-heading">{copy.nextjsTitle}</h2>
						<p>{copy.nextjsLead}</p>
					</div>
				</div>
				<CopyableCode code={nextLayoutExample} label={copy.nextLayoutLabel} copy={copy} language="tsx" />
				<CopyableCode code={nextRouteExample} label={copy.nextRouteLabel} copy={copy} language="ts" />
				<p className="get-started-note">{copy.nextjsBoundariesNote}</p>
				<p className="get-started-note">{copy.nextjsTemplatesNote}</p>
			</section>

			<section className="get-started-section" aria-labelledby="agent-heading">
				<div className="get-started-section__heading">
					<span className="get-started-step" aria-hidden="true">
						08
					</span>
					<div>
						<h2 id="agent-heading">{copy.agentTitle}</h2>
						<p>{copy.agentLead(uiSdkVersion)}</p>
					</div>
				</div>
				<CopyableCode code={agentInstallExample} label={copy.agentInstallLabel} copy={copy} language="sh" />
				<CopyableCode code={agentBridgeExample} label={copy.agentBridgeLabel} copy={copy} language="ts" />
				<p className="get-started-note">{copy.agentConfirmNote}</p>
				<ul className="get-started-list">
					<li className="get-started-doc-link">
						<a
							href="https://github.com/moeghashim/tensquads-ui/blob/main/README.md#agent-ready-screens"
							target="_blank"
							rel="noreferrer"
						>
							{copy.agentReadmeLink}
						</a>
					</li>
					<li className="get-started-doc-link">
						<a
							href="https://github.com/moeghashim/tensquads-ui/blob/main/templates/dashboard/agent.ts"
							target="_blank"
							rel="noreferrer"
						>
							{copy.agentDashboardExampleLink}
						</a>
					</li>
					<li className="get-started-doc-link">
						<a
							href="https://github.com/moeghashim/tensquads-ui/blob/main/templates/workflow-builder/agent.ts"
							target="_blank"
							rel="noreferrer"
						>
							{copy.agentBuilderExampleLink}
						</a>
					</li>
				</ul>
			</section>
		</DocsLayout>
	);
}

type CopyLabels = { copy: string; copied: string; copyFailed: string };

function CopyableCode({
	code,
	label,
	copy,
	language,
}: {
	code: string;
	label: string;
	copy: CopyLabels;
	language?: string;
}) {
	return (
		<div className="get-started-code">
			<div className="get-started-code__header">
				<span>{label}</span>
				<CopyButton
					value={code}
					variant="ghost"
					size="sm"
					labels={{ copy: copy.copy, copied: copy.copied, failed: copy.copyFailed }}
				/>
			</div>
			{/* biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard users need to scroll long code samples. */}
			<section aria-label={label} className="get-started-code__scroll" dir="ltr" tabIndex={0}>
				<pre dir="ltr">
					<code className={language ? `language-${language}` : undefined}>{code}</code>
				</pre>
			</section>
		</div>
	);
}
