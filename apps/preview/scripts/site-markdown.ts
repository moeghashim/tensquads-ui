import { readFileSync } from "node:fs";
import { documentationIndex, site as origin } from "../../../scripts/documentation-index.mjs";
import tokens from "../../../design/tokens.json";
import { squadmateCharacterName } from "../../../packages/ui/src/react/Squadmate/Squadmate";
import { AgentSlugSchema } from "../../../packages/ui/src/schemas";
import { builderCopy } from "../../../templates/workflow-builder/copy";
import { demoWorkflow, workflowIds } from "../../../templates/workflow-builder/demo-workflows";
import { buildCommit } from "../src/build-commit";
import { catalogGroups, componentDocumentName } from "../src/catalog-groups";
import { openUIComponents } from "../src/catalog";
import { partPages } from "../src/chat-parts";
import { siteCopy } from "../src/copy";
import { formatNumber, homeCopy } from "../src/copy/home";
import { type StageView, stageCopy, stageViews } from "../src/copy/home-stage";
import { credits, creditsTitles } from "../src/credits";
import { superAdminCopy } from "../../../templates/super-admin/copy";
import { demoCopy, storeHeader } from "../src/dashboard-copy";
import arDashboard from "../src/fixtures/dashboard-data.fixture.ar.json";
import enDashboard from "../src/fixtures/dashboard-data.fixture.en.json";
import {
	agentBridgeExample,
	agentInstallExample,
	checkExample,
	createExample,
	installCommand,
	localeExample,
	nextLayoutExample,
	nextRouteExample,
	openuiClientExample,
	openuiProgramExample,
	reactExample,
	runExample,
	skillInstallExample,
	styleExample,
	uiSdkVersion,
	viteRecipeCopy,
	viteRuntimeExample,
	viteStyleExample,
	workerExample,
} from "../src/get-started-examples";
import { agentPrompt, handoffCopy } from "../src/agent-prompt";
import { taskJumps, taskParams, taskText } from "../src/task-index";
import { rewriteMarkdownRepoLinks } from "../src/markdown-links";
import { markdownPath } from "../src/markdown-path";
import { getMascotHeroCopy } from "../src/mascot-hero-copy";
import { mascotMotionCopy, mascotMotionPath } from "../src/mascot-motion-copy";
import {
	designGuidePath,
	foundationNames,
	liveHomepages,
	pageDesigns,
	productScreens,
	productScreenTitle,
	referenceSections,
} from "../src/reference";
import type { FileRoutesByFullPath } from "../src/routeTree.gen";
import type { Locale } from "../src/state";
import { templateCopy, templateNames, templatePath, templates } from "../src/template-catalog";
import {
	extractReadmeH2Headings,
	extractReadmeSection,
	isTemplateSourceFile,
	parseTemplateReadmeFiles,
} from "../src/template-readme";
import { foundationMarkdown, mascotMotionMarkdown, mascotStates } from "./foundation-markdown";
import { componentsJson } from "./components-json";
import { llmsIndex, startText } from "./llms-index";
import { blocks, code, fence, heading, item, link } from "./markdown-format";

function jumpSection(area: "components" | "templates", locale: Locale) {
	const { title, entries } = taskJumps(area, locale);
	if (!entries.length) return "";
	return blocks(heading(2, title), entries.map(({ task, label }) => {
		const params = new URLSearchParams(locale === "ar" ? { locale } : {});
		for (const [key, value] of Object.entries(taskParams(task))) params.set(key, value);
		return item(label, `${task.route}?${params}`);
	}).join("\n"));
}

const repo = new URL("../../../", import.meta.url);
const sourceUrl = "https://github.com/moeghashim/tensquads-ui/blob/main";
const dashboardData = { en: enDashboard, ar: arDashboard };

type Page = { path: string; title: string; description: string; body: string };
type PageGroup = { title: string; routes: (keyof FileRoutesByFullPath)[] };
type RoutePages = Record<keyof FileRoutesByFullPath, Page[]>;

function source(path: string) {
	return readFileSync(new URL(path, repo), "utf8").trim();
}

function page(path: string, title: string, description: string, content = ""): Page {
	title = title.replaceAll("\n", " ");
	return {
		path,
		title,
		description,
		body: blocks(heading(1, title), description, content),
	};
}

function componentMarkdown(name: string) {
	const sourceName = componentDocumentName(name);
	const directory = `packages/ui/src/react/${sourceName}`;
	return rewriteMarkdownRepoLinks(source(`${directory}/${sourceName}.md`), directory, {
		mode: "markdown",
	});
}

function templateReadmeBlocks(path: string, locale: Locale, { inlineSource }: { inlineSource: boolean }) {
	const templateListing = templateCopy[locale];
	const rawReadme = source(`${path}/README.md`);
	const codeFiles = parseTemplateReadmeFiles(rawReadme);
	const languageFor = (relPath: string) => {
		if (relPath.endsWith(".css")) return "css";
		if (relPath.endsWith(".tsx")) return "tsx";
		return "ts";
	};
	const readmeSection = (sectionName: string) => {
		const body = extractReadmeSection(rawReadme, sectionName);
		if (!body) return "";
		const extra =
			path === "templates/app-shell" && sectionName === "Layout"
				? blocks(heading(3, templateListing.detail), templateListing.detailBody)
				: "";
		return blocks(heading(2, sectionName), rewriteMarkdownRepoLinks(body, path, { mode: "markdown", locale }), extra);
	};
	return blocks(
		heading(2, templateListing.codeTitle),
		item(templateListing.github, `https://github.com/moeghashim/tensquads-ui/tree/main/${path}`),
		...codeFiles.map((relPath) =>
			blocks(
				heading(3, relPath),
				inlineSource && isTemplateSourceFile(relPath)
					? fence(languageFor(relPath), source(`${path}/${relPath}`))
					: item(
							isTemplateSourceFile(relPath) || relPath.endsWith(".md") ? relPath : "Image",
							`${sourceUrl}/${path}/${relPath}`,
						),
			),
		),
		templateListing.readmeLanguageNote,
		...extractReadmeH2Headings(rawReadme).map(readmeSection),
	);
}

function routePages(locale: Locale, commit: string): RoutePages {
	const copy = siteCopy[locale];
	const design = copy.designSystem;
	const gettingStarted = copy.getStartedPage;
	const installExample = installCommand(commit);
	const fallback = gettingStarted.fallback.replace("<commit-sha>", "`<commit-sha>`");
	const reference = copy.reference;
	const mascotHero = getMascotHeroCopy(locale);
	const guide = design.foundationsIndex.guide;
	const componentItem = (name: keyof typeof design.componentLeads) =>
		item(name, markdownPath(`/components/${name}`, locale), design.componentLeads[name]);
	const foundations = foundationNames.map((name) => ({
		name,
		...design.foundationsIndex[name],
	}));
	const foundationLinks = (descriptions: boolean) =>
		[
			item(guide.title, markdownPath(designGuidePath, locale), descriptions ? guide.lead : undefined),
			...foundations.map(({ name, title, lead }) =>
				item(title, markdownPath(`/foundations/${name}`, locale), descriptions ? lead : undefined),
			),
		].join("\n");
	const referenceLinks = referenceSections
		.map(({ id, path }) => item(design[id], markdownPath(path, locale)))
		.join("\n");
	const screens = productScreens.map((screen) => ({
		...screen,
		title: productScreenTitle(screen, locale),
		path: `/reference/screens/${screen.id}`,
	}));
	const numbers = new Intl.NumberFormat(locale);
	const dimensions = ({ width, height }: { width: number; height: number }) =>
		reference.dimensions(numbers.format(width), numbers.format(height));
	const designs = pageDesigns.map((design) => ({
		...design,
		path: `/reference/pages/${design.id}`,
		title: reference.pageTitles[design.id],
	}));
	const componentsLead = design.uiLead;
	const templateListing = templateCopy[locale];
	const chat = copy.chat;
	const builder = builderCopy[locale];
	const workflows = workflowIds.map((id) => demoWorkflow(id, locale));
	const builderPage = (path: string, workflow: (typeof workflows)[number]) => {
		const nodesById = new Map(workflow.document.graph.nodes.map((node) => [node.id, node]));
		const hasFlow = Object.keys(workflow.edgeActivity).length > 0 || Object.keys(workflow.nodeStates).length > 0;
		const edges = workflow.document.graph.edges.map((edge) => {
			const from = nodesById.get(edge.from);
			const to = nodesById.get(edge.to);
			const branch = edge.fromPort !== undefined ? from?.branches?.[edge.fromPort] : undefined;
			const activity = workflow.edgeActivity[edge.id];
			const fromLabel = branch ? `${from?.title ?? edge.from} (${branch})` : (from?.title ?? edge.from);
			const toLabel = to?.title ?? edge.to;
			return `- ${fromLabel} → ${toLabel}${activity ? ` · ${countNumbers.format(activity)}${design.activityPerMinute}` : ""}`;
		});
		const actions = [
			`- ${builder.palette} ${code("A")}`,
			`- ${builder.search} ${code("⌘K")}`,
			...(hasFlow ? [`- ${builder.pauseFlow} / ${builder.resumeFlow}`] : []),
			`- ${builder.watchPetra}`,
			`- ${builder.guide}`,
			`- ${builder.tidy} ${code("⌘⇧L")}`,
			`- ${builder.pan} ${code("V")}`,
			`- ${builder.select} ${code("S")}`,
			`- ${builder.undo} ${code("⌘Z")}`,
			`- ${builder.redo} ${code("⌘⇧Z")}`,
			`- ${builder.duplicate} ${code("⌘D")}`,
			`- ${builder.deleteStep} ${code("⌫")}`,
			`- ${builder.toggleTheme} ${code("⌘⇧T")}`,
		];
		return page(
			path,
			workflow.name,
			builder.builderLead,
			blocks(
				link(builder.workflows, markdownPath("/workflows", locale)),
				heading(2, builder.guideTitle),
				builder.guideIntro,
				builder.steps.map(([step, description, key]) => `- **${step}** · ${description} (${code(key)})`).join("\n"),
				heading(2, copy.nav.nodes),
				workflow.document.graph.nodes.map(({ title, meta }) => `- ${title}${meta ? ` · ${meta}` : ""}`).join("\n"),
				heading(2, builder.connections),
				edges.join("\n"),
				heading(2, builder.actions),
				actions.join("\n"),
				templateReadmeBlocks("templates/workflow-builder", locale, { inlineSource: path === "/nodes" }),
			),
		);
	};
	const chatFixture = JSON.parse(source(`apps/preview/src/fixtures/chat-demo.fixture.${locale}.txt`)) as {
		request: string;
		reply: string;
	};
	const admin = demoCopy[locale];
	const store = storeHeader[locale];
	const stats = (key: "home") =>
		dashboardData[locale].stats[key]
			.map(({ label, value, foot }) => `- **${label}** — ${value}${foot ? ` (${foot})` : ""}`)
			.join("\n");

	const home = homeCopy[locale];
	const stage = stageCopy[locale];
	const stageTells: Record<StageView, string> = {
		dashboard: stage.petra.dashboard,
		chat: stage.reply,
		website: stage.petra.website,
		menu: stage.petra.menu,
	};
	const pkgVersion = (JSON.parse(source("package.json")) as { version: string }).version;
	const groupIds = Object.keys(catalogGroups) as (keyof typeof catalogGroups)[];
	const totalComponents = Object.values(catalogGroups).flat().length;
	const openUICount = openUIComponents.size;
	const countNumbers = new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US");
	const catalogSummary = design.catalogCount
		.replace("{total}", countNumbers.format(totalComponents))
		.replace("{openui}", countNumbers.format(openUICount));

	return {
		"/": [
			page(
				"/",
				home.title,
				home.lead,
				blocks(
					[link("start.md", "/start.md"), link("llms.txt", "/llms.txt")].join(" / "),
					[
						link(home.ctaPrimary, markdownPath("/components", locale)),
						link(home.ctaSecondary, markdownPath("/get-started", locale)),
					].join(" / "),
					heading(2, stage.screenLabel),
					`${stage.start}: ${stage.brand} (${stage.demo}).`,
					stageViews.map((view) => `- **${stage.views[view]}** — ${stageTells[view]}`).join("\n"),
					home.pillVersion(pkgVersion, totalComponents),
					heading(2, design.install),
					fence("sh", installExample),
					commit ? "" : fallback,
					heading(2, home.wall.approvalAction),
					home.wall.approvalContent,
					home.wall.sample,
					[
						home.wall.approved,
						home.wall.declined,
						home.wall.undo,
						link(home.wall.learn, markdownPath("/components/ApprovalCard", locale)),
					].join(" / "),
					heading(2, home.statsHeading),
					[
						`- **${formatNumber(totalComponents, locale)}** — ${home.stats.components}`,
						`- **${formatNumber(Object.keys(siteCopy).length, locale)}** — ${home.stats.languages}`,
						`- **${formatNumber(tokens.color.themes.length, locale)}** — ${home.stats.themes}`,
						`- **${formatNumber(openUICount, locale)}** — ${home.stats.openui}`,
					].join("\n"),
					heading(2, home.browseTitle),
					home.browseLead(totalComponents, groupIds.length),
					groupIds
						.map((group) =>
							item(
								`${design.groups[group]} (${formatNumber(catalogGroups[group].length, locale)})`,
								markdownPath("/components", locale),
								design.groupLeads[group],
							),
						)
						.join("\n"),
					heading(2, design.streamHeading),
					design.streamLead,
					heading(2, design.foundations),
					foundationLinks(false),
					heading(2, design.reference),
					referenceLinks,
					heading(2, design.demos),
					[
						item(copy.nav.nodes, markdownPath("/nodes", locale)),
						item(copy.nav.chat, markdownPath("/chat", locale)),
						item(copy.nav.dashboards, markdownPath("/dashboards/home", locale)),
						item(design.admin, markdownPath("/dashboards/admin", locale)),
					].join("\n"),
					heading(2, creditsTitles[locale]),
					credits.map(({ name, url, ...description }) => item(name, url, description[locale])).join("\n"),
				),
			),
		],
		"/foundations/": [
			page(
				"/foundations",
				design.foundations,
				design.foundationLead,
				blocks(foundationLinks(true), `**${design.reference}**`, referenceLinks),
			),
		],
		"/foundations/$name": foundations.map(({ name, title, lead }) =>
			page(`/foundations/${name}`, title, lead, foundationMarkdown(name, locale)),
		),
		[designGuidePath]: [
			{
				path: designGuidePath,
				title: guide.title,
				description: guide.lead,
				body: rewriteMarkdownRepoLinks(source("DESIGN.md"), "", { mode: "markdown", locale }).replace(/^# .+$/m, () =>
					heading(1, guide.title),
				),
			},
		],
		[mascotMotionPath]: [
			page(mascotMotionPath, mascotMotionCopy[locale].title, mascotMotionCopy[locale].lead, mascotMotionMarkdown(locale)),
		],
		"/components/": [
			page(
				"/components",
				copy.nav.components,
				componentsLead,
				blocks(
					catalogSummary,
					jumpSection("components", locale),
					...(Object.keys(catalogGroups) as (keyof typeof catalogGroups)[]).map((group) =>
						blocks(
							heading(2, `${design.groups[group]} (${countNumbers.format(catalogGroups[group].length)})`),
							design.groupLeads[group],
							catalogGroups[group].map(componentItem).join("\n"),
						),
					),
				),
			),
		],
		"/components/$name": Object.values(catalogGroups)
			.flat()
			.map((name) => ({
				path: `/components/${name}`,
				title: name,
				description: design.componentLeads[name],
				body: blocks(
					componentMarkdown(name),
					heading(2, locale === "ar" ? "المهام" : "Tasks"),
					taskText(`/components/${name}`),
				),
			})),
		"/templates/": [
			page(
				"/templates",
				templateListing.title,
				templateListing.lead,
				blocks(jumpSection("templates", locale), templateNames.map((name) => {
					const { title, description } = templates[name][locale];
					return item(title, markdownPath(`/templates/${name}`, locale), description);
				}).join("\n")),
			),
		],
		"/templates/$name": templateNames.map((name) => {
			const path = templatePath(name);
			const entry = templates[name];
			const localized = entry[locale];

			return page(
				`/${path}`,
				localized.title,
				localized.description,
				blocks(
					heading(2, locale === "ar" ? "المهام" : "Tasks"),
					taskText(`/${path}`),
					heading(2, templateListing.whenTitle),
					templateListing.whenLead(localized.title),
					heading(3, templateListing.useTitle),
					localized.docs.whenToUse.map((line) => `- ${line}`).join("\n"),
					heading(3, templateListing.notTitle),
					localized.docs.whenNotToUse.map(({ text }) => `- ${text}`).join("\n"),
					templateReadmeBlocks(path, locale, { inlineSource: true }),
				),
			);
		}),
		"/get-started": [
			page(
				"/get-started",
				gettingStarted.title,
				gettingStarted.intro,
				blocks(
					gettingStarted.prerequisites,
					heading(2, handoffCopy[locale].title),
					handoffCopy[locale].lead,
					fence("text", agentPrompt({ kind: "app" }, locale, installExample)),
					heading(2, gettingStarted.newApp),
					gettingStarted.newLead,
					fence("sh", createExample),
					heading(2, gettingStarted.existingApp),
					gettingStarted.existingLead,
					fence("sh", checkExample),
					heading(2, gettingStarted.installTitle),
					commit ? gettingStarted.installLead : fallback,
					fence("sh", installExample),
					gettingStarted.installNote,
					gettingStarted.pnpmNote,
					heading(2, gettingStarted.stylesTitle),
					gettingStarted.stylesLead,
					`**${gettingStarted.newApp}** — ${gettingStarted.starterStyles}`,
					fence("ts", viteStyleExample),
					`**${gettingStarted.existingApp}** — ${gettingStarted.migration}`,
					fence("css", styleExample),
					gettingStarted.stylesNote,
					link(gettingStarted.typography, markdownPath("/foundations/typography", locale)),
					`**${gettingStarted.localeTitle}**`,
					gettingStarted.localeLead,
					fence("html", localeExample),
					link(gettingStarted.direction, markdownPath("/foundations/guide", locale)),
					link(gettingStarted.colour, markdownPath("/foundations/colour", locale)),
					heading(3, gettingStarted.proof),
					gettingStarted.proofLead,
					gettingStarted.proofButton,
					gettingStarted.proofResult,
					`**${gettingStarted.agentSetup}**`,
					gettingStarted.agentTask,
					heading(2, gettingStarted.skillsTitle),
					gettingStarted.skillsLead,
					`- ${code(".agents/skills/tensquads-ui/SKILL.md")} — ${gettingStarted.tensquadsSkill}\n- ${code(".agents/skills/ui-sdk/SKILL.md")} — ${gettingStarted.uiSdkSkill}`,
					fence("sh", skillInstallExample),
					gettingStarted.skillsNote,
					link(gettingStarted.llmsLink, `${sourceUrl}/llms.txt`),
					heading(2, gettingStarted.reactTitle),
					`**${gettingStarted.newApp}** — ${gettingStarted.newReactLead}`,
					`**${gettingStarted.existingApp}** — ${gettingStarted.reactLead}`,
					fence("tsx", reactExample),
					`**${gettingStarted.newApp}** — ${gettingStarted.runLabel}`,
					fence("sh", runExample),
					heading(2, viteRecipeCopy[locale].title),
					viteRecipeCopy[locale].lead,
					fence("tsx", viteRuntimeExample),
					heading(2, gettingStarted.openuiClientTitle),
					gettingStarted.openuiClientLead,
					fence("tsx", openuiClientExample),
					gettingStarted.openuiClientNote,
					fence("openui", openuiProgramExample),
					gettingStarted.openuiProgramNote,
					heading(2, gettingStarted.serverTitle),
					gettingStarted.serverLead,
					fence("ts", workerExample),
					gettingStarted.sdkNote,
					gettingStarted.serverNote,
					heading(2, gettingStarted.nextjsTitle),
					gettingStarted.nextjsLead,
					fence("css", styleExample),
					fence("tsx", nextLayoutExample),
					fence("ts", nextRouteExample),
					gettingStarted.nextjsBoundariesNote,
					gettingStarted.nextjsTemplatesNote,
					heading(2, gettingStarted.agentTitle),
					gettingStarted.agentLead(uiSdkVersion),
					fence("sh", agentInstallExample),
					fence("ts", agentBridgeExample),
					gettingStarted.agentConfirmNote,
					[
						item(gettingStarted.agentReadmeLink, `${sourceUrl}/README.md#agent-ready-screens`),
						item(gettingStarted.agentDashboardExampleLink, `${sourceUrl}/templates/dashboard/agent.ts`),
						item(gettingStarted.agentBuilderExampleLink, `${sourceUrl}/templates/workflow-builder/agent.ts`),
					].join("\n"),
				),
			),
		],
		"/foundations/principles": [
			page(
				"/foundations/principles",
				design.principles,
				reference.principles,
				blocks(reference.sourceLanguage, source("design/agent-ui/README.md")),
			),
		],
		"/reference/screens/": [
			page(
				"/reference/screens",
				design.screens,
				reference.screens,
				screens.map((screen) => item(screen.title, markdownPath(screen.path, locale), dimensions(screen))).join("\n"),
			),
		],
		"/reference/screens/$id": screens.map((screen) =>
			page(screen.path, screen.title, dimensions(screen), item(reference.openViewer, screen.src)),
		),
		"/reference/pages/": [
			page(
				"/reference/pages",
				design.pages,
				reference.pages,
				blocks(
					heading(2, reference.homepage),
					reference.homepageDescription,
					[item(reference.homepageEnglish, liveHomepages.en), item(reference.homepageArabic, liveHomepages.ar)].join(
						"\n",
					),
					...designs.map((design) =>
						blocks(heading(2, design.title), item(reference.openViewer, markdownPath(design.path, locale))),
					),
				),
			),
		],
		"/reference/pages/$id": designs.map(({ path, title, src, width, height, screenshot }) =>
			page(
				path,
				title,
				design.pages,
				blocks(
					dimensions({ width, height }),
					[item(reference.openViewer, src), item(reference.desktopShot, screenshot)].join("\n"),
				),
			),
		),
		"/reference/mascot-states": [
			page(
				"/reference/mascot-states",
				mascotHero.title,
				mascotHero.lead,
				blocks(
					mascotHero.counts.map(({ value, label }) => `- ${value} ${label}`).join("\n"),
					`**${design.states}**`,
					reference.states,
					mascotStates(locale),
					item(design.foundationsIndex.mascots.title, markdownPath("/foundations/mascots", locale)),
					...AgentSlugSchema.options.map((agent) => heading(2, squadmateCharacterName(agent, locale))),
				),
			),
		],
		"/nodes/": [builderPage("/nodes", demoWorkflow("support", locale))],
		"/nodes/$id": workflows.map((workflow) => builderPage(`/nodes/${workflow.id}`, workflow)),
		"/workflows": [
			page(
				"/workflows",
				builder.workflows,
				builder.listLead,
				blocks(
					workflows
						.map(({ id, name, meta, status, stats }) =>
							[
								item(name, markdownPath(`/nodes/${id}`, locale), `${meta} (${builder[status]})`),
								...stats.map(({ label, value }) => `  - **${label}**: ${value}`),
							].join("\n"),
						)
						.join("\n"),
					templateReadmeBlocks("templates/workflows", locale, { inlineSource: true }),
				),
			),
		],
		"/chat": [
			page(
				"/chat",
				chat.title,
				chat.intro,
				blocks(
					chat.localOnly,
					locale === "ar" ? "يتابع الدليل المرقّم الرد الحالي. يوجد زر إعادة العرض في مقدمة الصفحة فقط. اضغط عليه لبدء المحادثة من جديد." : "The numbered guide follows the current reply. The hero contains the only Replay button. Use it to restart the conversation.",
					`> ${chatFixture.request}`,
					chatFixture.reply,
					heading(2, chat.sideHeading),
					...Object.entries(partPages).map(([id, names]) =>
						blocks(names.map(componentItem).join("\n"), chat.parts[id as keyof typeof partPages].detail),
					),
				),
			),
		],
		"/dashboards/home": [
			page(
				"/dashboards/home",
				store.title,
				store.lead,
				blocks(
					store.demo,
					admin.storeAgentNote,
					heading(2, admin.howItWorks),
					admin.storeLede,
					admin.storeAccess,
					stats("home"),
					heading(2, admin.revenueChartTitle),
					admin.lastFourteenDays,
					heading(2, admin.needsApproval),
					componentItem("ApprovalCard"),
					componentItem("ChatLauncher"),
				),
			),
		],
		"/dashboards/admin": [
			page(
				"/dashboards/admin",
				design.admin,
				admin.adminSummary,
				blocks(
					store.demo,
					heading(2, admin.howItWorks),
					admin.adminLede,
					[
						item(superAdminCopy[locale].nav.stores, "/templates/super-admin", admin.adminSummary),
						item(admin.imagesTitle, "/dashboards/admin?view=images", admin.imagesSubtitle),
					].join("\n"),
					componentItem("DataTable"),
					componentItem("BarChart"),
					componentItem("AccessBar"),
				),
			),
		],
	};
}

const groups: PageGroup[] = [
	{ title: "Start here", routes: [designGuidePath, "/get-started", "/"] },
	{ title: "Components", routes: ["/components/", "/components/$name"] },
	{ title: "Templates", routes: ["/templates/", "/templates/$name"] },
	{ title: "Foundations", routes: ["/foundations/", "/foundations/$name", mascotMotionPath] },
	{
		title: "Guides",
		routes: [
			"/foundations/principles",
			"/reference/screens/",
			"/reference/screens/$id",
			"/reference/pages/",
			"/reference/pages/$id",
			"/reference/mascot-states",
		],
	},
	{
		title: "Demos",
		routes: ["/nodes/", "/workflows", "/nodes/$id", "/chat", "/dashboards/home", "/dashboards/admin"],
	},
];

function sitemap(paths: string[]) {
	const urls = paths.map((path) => `\t<url><loc>${origin}${path}</loc></url>`);
	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}

export function buildMarkdown(commit = buildCommit) {
	const index = documentationIndex();
	const routes = { en: routePages("en", commit), ar: routePages("ar", commit) };
	const routePatterns = groups.flatMap(({ routes }) => routes);
	for (const [pattern, pages] of Object.entries(routes.en)) {
		if (!routePatterns.includes(pattern as keyof RoutePages) || !pages.length) {
			throw new Error(`No Markdown pages in navigation for ${pattern}`);
		}
	}
	const pages = routePatterns.flatMap((route) => routes.en[route]);
	const files: Record<string, string> = {};
	for (const locale of ["en", "ar"] as const) {
		for (const route of routePatterns) {
			for (const page of routes[locale][route]) {
				const path = markdownPath(page.path, locale);
				if (!page.body.trim() || Object.hasOwn(files, path)) throw new Error(`Invalid Markdown twin at ${path}`);
				files[path] = `${page.body}\n`;
			}
		}
	}
	files["/llms.txt"] = llmsIndex(commit);
	const start = `${startText(commit)}\n`;
	for (const path of ["/start.md", "/AGENTS.md", "/agents.md", "/skill.md"]) files[path] = start;
	files["/components.json"] = componentsJson();
	const htmlPaths = pages.map(({ path }) => path.replace(/\/$/, "") || "/");
	files["/sitemap.xml"] = sitemap(htmlPaths);
	const order = index.sections.flatMap(({ entries }) => entries.map(({ route }) => route));
	pages.sort((left, right) => order.indexOf(left.path) - order.indexOf(right.path));
	files["/llms-full.txt"] = `${pages.map(({ body }) => body).join("\n\n---\n\n")}\n`;
	return { files, routePatterns, htmlPaths };
}
