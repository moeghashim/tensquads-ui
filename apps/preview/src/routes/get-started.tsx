import { createFileRoute, Link, useRouterState } from "@tanstack/react-router";
import {
	Button,
	CopyButton,
	SegmentedControl,
	SegmentedControlIndicator,
	SegmentedControlItem,
} from "@tensquads/ui/react";
import { useState } from "react";
import { agentPrompt } from "../agent-prompt";
import { NewAppPrompt } from "../components/agent-handoff";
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
	checkExample,
	createExample,
	installExample,
	localeExample,
	nextLayoutExample,
	nextRouteExample,
	openuiClientExample,
	openuiProgramExample,
	reactExample,
	revision,
	runExample,
	skillInstallExample,
	styleExample,
	uiSdkVersion,
	viteRecipeCopy,
	viteRuntimeExample,
	workerExample,
} from "../get-started-examples";
import { getPreviewState } from "../state";

export const Route = createFileRoute("/get-started")({ component: GetStartedPage });

function GetStartedPage() {
	const search = useRouterState({ select: (state) => state.location.search as Record<string, unknown> });
	const { locale } = getPreviewState(search);
	const copy = siteCopy[locale].getStartedPage;
	const [existing, setExisting] = useState(false);
	const [activated, setActivated] = useState(false);
	const pathTitle = existing ? copy.existingApp : copy.newApp;
	const pathLead = existing ? copy.existingLead : copy.newLead;
	const pathCode = existing ? checkExample : createExample;
	const reactLead = existing ? copy.reactLead : copy.newReactLead;
	const installLead = revision ? copy.installLead : copy.fallback;
	const toc = [
		{ id: "project-heading", label: pathTitle, active: true },
		{ id: "install-heading", label: copy.installTitle },
		{ id: "styles-heading", label: copy.stylesTitle },
		{ id: "skills-heading", label: copy.skillsTitle },
		{ id: "react-heading", label: copy.reactTitle },
		{ id: "vite-heading", label: viteRecipeCopy[locale].title },
		{ id: "openui-client-heading", label: copy.openuiClientTitle },
		{ id: "server-heading", label: copy.serverTitle },
		{ id: "nextjs-heading", label: copy.nextjsTitle },
		{ id: "agent-heading", label: copy.agentTitle },
	];
	const prompt = [
		copy.prerequisites,
		pathLead,
		pathCode,
		installLead,
		installExample,
		copy.installNote,
		copy.pnpmNote,
		copy.stylesLead,
		existing ? copy.migration : copy.starterStyles,
		styleExample,
		copy.localeLead,
		localeExample,
		skillInstallExample,
		reactLead,
		reactExample,
		...(existing ? [] : [copy.runLabel, runExample]),
		copy.agentTask,
	]
		.filter(Boolean)
		.join("\n\n");

	return (
		<DocsLayout
			sidebarLabel={siblingAreasSidebarLabel(locale)}
			railLabel={docsRailLabel(locale)}
			mainClassName="docs-main get-started-page"
			sidebar={<SiblingAreasSidebar locale={locale} search={search} active="get-started" />}
			rail={
				<DocsArticleRail
					locale={locale}
					toc={toc}
					askLead={copy.agentLeadIn}
					prompt={existing ? prompt : agentPrompt({ kind: "app" }, locale)}
				/>
			}
		>
			<DocsPageHeader locale={locale} eyebrow={copy.eyebrow} title={copy.title} lead={copy.intro} toc={toc} />

			<NewAppPrompt locale={locale} />

			<SegmentedControl
				className="setup-path"
				aria-label={copy.pathLabel}
				value={existing ? "existing" : "new"}
				onValueChange={(value) => setExisting(value === "existing")}
			>
				<SegmentedControlIndicator />
				<SegmentedControlItem value="new">{copy.newApp}</SegmentedControlItem>
				<SegmentedControlItem value="existing">{copy.existingApp}</SegmentedControlItem>
			</SegmentedControl>
			<details className="setup-agent">
				<summary>{copy.agentSetup}</summary>
				<CopyableCode code={prompt} label={`${pathTitle} — ${copy.agentSetup}`} copy={copy} wrap />
			</details>
			<section className="get-started-section" aria-labelledby="project-heading">
				<StepHeading step={1} id="project-heading" title={pathTitle} lead={`${copy.prerequisites} ${pathLead}`} />
				<CopyableCode code={pathCode} label={existing ? copy.checkLabel : copy.createLabel} copy={copy} />
			</section>
			<section className="get-started-section" aria-labelledby="install-heading">
				<StepHeading step={2} id="install-heading" title={copy.installTitle} lead={installLead} />
				<CopyableCode code={installExample} label={copy.installCodeLabel} copy={copy} wrap />
				<p className="get-started-note">{copy.installNote}</p>
				<p className="get-started-note">{copy.pnpmNote}</p>
			</section>
			<section className="get-started-section" aria-labelledby="styles-heading">
				<StepHeading step={3} id="styles-heading" title={copy.stylesTitle} lead={copy.stylesLead} />
				<p className="get-started-note">{existing ? copy.migration : copy.starterStyles}</p>
				<div className="setup-grid">
					<div className="setup-rules">
						<CopyableCode code={styleExample} label={copy.stylesCodeLabel} copy={copy} />
						<p className="get-started-note">
							{copy.stylesNote}{" "}
							<Link to="/foundations/$name" params={{ name: "typography" }} search={search}>
								{copy.typography}
							</Link>
						</p>
						<CopyableCode code={localeExample} label={copy.localeTitle} copy={copy} />
						<p className="get-started-note">
							{copy.localeLead}{" "}
							<Link to="/foundations/guide" search={search}>
								{copy.direction}
							</Link>
							{" / "}
							<Link to="/foundations/$name" params={{ name: "colour" }} search={search}>
								{copy.colour}
							</Link>
						</p>
					</div>
					<div className="setup-proof ts-card">
						<h3>{copy.proof}</h3>
						<p className="get-started-note">{copy.proofLead}</p>
						<Button onClick={() => setActivated(true)}>{copy.proofButton}</Button>
						<span role="status">{activated && copy.proofResult}</span>
					</div>
				</div>
			</section>

			<section className="get-started-section" aria-labelledby="skills-heading">
				<StepHeading step={4} id="skills-heading" title={copy.skillsTitle} lead={copy.skillsLead} />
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
				<StepHeading step={5} id="react-heading" title={copy.reactTitle} lead={reactLead} />
				<CopyableCode code={reactExample} label="App.tsx" copy={copy} language="tsx" />
				{!existing && <CopyableCode code={runExample} label={copy.runLabel} copy={copy} language="sh" />}
			</section>

			<ViteRecipe locale={locale} copy={copy} />

			<section className="get-started-section" aria-labelledby="openui-client-heading">
				<StepHeading
					step={6}
					id="openui-client-heading"
					title={copy.openuiClientTitle}
					lead={copy.openuiClientLead}
				/>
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
				<StepHeading step={7} id="server-heading" title={copy.serverTitle} lead={copy.serverLead} />
				<CopyableCode code={workerExample} label={copy.workerCodeLabel} copy={copy} language="ts" />
				<p className="get-started-note">{copy.sdkNote}</p>
				<p className="get-started-note">{copy.serverNote}</p>
			</section>

			<section className="get-started-section" aria-labelledby="nextjs-heading">
				<StepHeading step={8} id="nextjs-heading" title={copy.nextjsTitle} lead={copy.nextjsLead} />
				<CopyableCode code={nextLayoutExample} label={copy.nextLayoutLabel} copy={copy} language="tsx" />
				<CopyableCode code={nextRouteExample} label={copy.nextRouteLabel} copy={copy} language="ts" />
				<p className="get-started-note">{copy.nextjsBoundariesNote}</p>
				<p className="get-started-note">{copy.nextjsTemplatesNote}</p>
			</section>

			<section className="get-started-section" aria-labelledby="agent-heading">
				<StepHeading step={9} id="agent-heading" title={copy.agentTitle} lead={copy.agentLead(uiSdkVersion)} />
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

function ViteRecipe({ locale, copy }: { locale: "en" | "ar"; copy: CopyLabels }) {
	const recipe = viteRecipeCopy[locale];
	return (
		<section className="get-started-section" aria-labelledby="vite-heading">
			<div>
				<h2 id="vite-heading">{recipe.title}</h2>
				<p className="get-started-note">{recipe.lead}</p>
			</div>
			<CopyableCode code={viteRuntimeExample} label={recipe.label} copy={copy} language="tsx" />
		</section>
	);
}

function StepHeading({ step, id, title, lead }: { step: number; id: string; title: string; lead: string }) {
	return (
		<div className="get-started-section__heading">
			<span className="get-started-step" aria-hidden="true">
				{String(step).padStart(2, "0")}
			</span>
			<div>
				<h2 id={id}>{title}</h2>
				<p>{lead}</p>
			</div>
		</div>
	);
}

type CopyLabels = { copy: string; copied: string; copyFailed: string };

function CopyableCode({
	code,
	label,
	copy,
	language,
	wrap,
}: {
	code: string;
	label: string;
	copy: CopyLabels;
	language?: string;
	wrap?: boolean;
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
				<pre dir={wrap ? "auto" : "ltr"} data-wrap={wrap || undefined}>
					<code className={language ? `language-${language}` : undefined}>{code}</code>
				</pre>
			</section>
		</div>
	);
}
