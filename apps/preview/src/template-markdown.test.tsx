// @vitest-environment node
import { readdirSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createMemoryHistory, createRootRoute, createRouter, RouterContextProvider } from "@tanstack/react-router";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { builderCopy } from "../../../templates/workflow-builder/copy";
import { demoWorkflow, workflowIds } from "../../../templates/workflow-builder/demo-workflows";
import { WorkflowBuilder } from "../../../templates/workflow-builder/WorkflowBuilder";
import { buildMarkdown } from "../scripts/site-markdown";
import { catalogGroups } from "./catalog-groups";
import { TaskJumps } from "./components/task-jumps";
import { siteCopy } from "./copy";
import { installExample } from "./install-commands";
import { rewriteRepoLink } from "./markdown-links";
import { markdownPath } from "./markdown-path";
import { commandId, taskIndex } from "./task-index";
import { rankedComponents } from "./task-search";
import { templateCopy, templateNames, templatePath, templates } from "./template-catalog";
import {
	extractReadmeH2Headings,
	extractReadmeSection,
	parseTemplateReadmeFiles,
	REQUIRED_TEMPLATE_README_SECTIONS,
	readStageGuide,
} from "./template-readme";

const repoRoot = fileURLToPath(new URL("../../../", import.meta.url));

function withoutLinkTargets(markdown: string): string {
	return markdown.replace(/\]\([^)]*\)/g, "](LINK)");
}

function extractMarkdownHeadings(markdown: string): Array<{ level: number; text: string }> {
	const headings: Array<{ level: number; text: string }> = [];
	let inFence = false;
	for (const line of markdown.split(/\r?\n/)) {
		if (/^```/.test(line.trim())) {
			inFence = !inFence;
			continue;
		}
		if (inFence) continue;
		const match = /^(#{1,6})\s+(.+)$/.exec(line.trim());
		if (match?.[1] && match[2]) {
			headings.push({ level: match[1].length, text: match[2].trim() });
		}
	}
	return headings;
}

describe("template Markdown twins", () => {
	const { files } = buildMarkdown();

	test.each(["en", "ar"] as const)("owner-home Markdown fits the 16 KB budget (%s)", (locale) => {
		const twin = files[markdownPath("/templates/owner-home", locale)];
		expect(Buffer.byteLength(twin ?? "")).toBeLessThanOrEqual(16_000);
	});

	for (const locale of ["en", "ar"] as const) {
		test(`live chat publishes the Vite adapter as JavaScript (${locale})`, () => {
			const twin = files[markdownPath("/templates/live-chat", locale)];
			expect(twin).toMatch(/### server\/vite\.js\s+```js\n/);
		});

		for (const name of templateNames) {
			test(`/templates/${name}.md (${locale}) preserves page headings, template files and README sections`, () => {
				const twinPath = markdownPath(`/templates/${name}`, locale);
				const twin = files[twinPath];
				expect(twin, `missing Markdown twin ${twinPath}`).toBeDefined();
				const headings = extractMarkdownHeadings(twin ?? "");
				const copy = templateCopy[locale];
				const localized = templates[name][locale];

				const expectedPageHeadings: Array<{ level: number; text: string }> = [
					{ level: 1, text: localized.title },
					{ level: 2, text: copy.whenTitle },
					{ level: 3, text: copy.useTitle },
					{ level: 3, text: copy.notTitle },
					{ level: 2, text: copy.codeTitle },
					...(name === "app-shell" ? [{ level: 3, text: copy.detail }] : []),
				];

				for (const expected of expectedPageHeadings) {
					expect(
						headings,
						`${twinPath} is missing heading ${"#".repeat(expected.level)} ${expected.text}`,
					).toContainEqual(expected);
				}

				const h2Texts = headings.filter(({ level }) => level === 2).map(({ text }) => text);
				expect(new Set(h2Texts).size, `${twinPath} has duplicate h2 headings: ${h2Texts.join(", ")}`).toBe(
					h2Texts.length,
				);

				const readme = readFileSync(`${repoRoot}${templatePath(name)}/README.md`, "utf8");
				const readmeH2s = extractReadmeH2Headings(readme);
				const h2AfterCode = h2Texts.slice(h2Texts.indexOf(copy.codeTitle) + 1);
				expect(h2AfterCode).toEqual(readmeH2s);
				if (locale === "ar") {
					expect(twin).toContain(copy.readmeLanguageNote);
				}

				const directory = `${repoRoot}${templatePath(name)}`;
				const diskFiles = readdirSync(directory, { recursive: true, withFileTypes: true })
					.filter((entry) => entry.isFile() && entry.name !== "README.md" && !/\.test\.tsx?$/.test(entry.name))
					.map((entry) => `${entry.parentPath}/${entry.name}`.slice(directory.length + 1))
					.sort();
				const fileHeadings = extractMarkdownHeadings(extractReadmeSection(twin ?? "", copy.codeTitle)).filter(
					({ level }) => level === 3,
				);
				expect(fileHeadings.map(({ text }) => text).sort()).toEqual(diskFiles);
				for (const section of REQUIRED_TEMPLATE_README_SECTIONS) {
					let expected = extractReadmeSection(readme, section);
					if (name === "app-shell" && section === "Layout") {
						expected = `${expected}\n\n### ${copy.detail}\n\n${copy.detailBody}`;
					}
					expect(withoutLinkTargets(extractReadmeSection(twin ?? "", section))).toBe(withoutLinkTargets(expected));
				}
				for (const asset of diskFiles.filter((file) => file.endsWith(".webp"))) {
					expect(twin).toContain(
						`[Image](https://github.com/moeghashim/tensquads-ui/blob/main/${templatePath(name)}/${asset})`,
					);
				}
			});
		}
	}
});

test("index sidebars and Markdown twins expose the same registered task destinations", () => {
	const router = createRouter({ routeTree: createRootRoute(), history: createMemoryHistory() });
	const phrases = { en: ["inspect stock", "count stock"], ar: ["فحص المخزون", "عد المخزون"] } as const;
	const start = taskIndex.length;
	try {
		taskIndex.push(
			{ kind: "component", name: "RecordTable", route: "/components/RecordTable", phrases, example: "stock" },
			{ kind: "stage", name: "onboarding", route: "/templates/onboarding", phrases, stage: "stock" },
		);
		const { files } = buildMarkdown();
		const rows = taskIndex.filter((task) => task.kind === "component" && task.name === "RecordTable");
		expect(new Set(rows.map(commandId)).size).toBe(rows.length);
		for (const phrase of ["edit prices", "تعديل الأسعار", ...phrases.en, ...phrases.ar]) {
			expect(rankedComponents(phrase).filter(({ name }) => name === "RecordTable")).toHaveLength(1);
			for (const locale of ["en", "ar"] as const)
				expect(files[markdownPath("/components/RecordTable", locale)]).toContain(phrase);
		}
		for (const locale of ["en", "ar"] as const) {
			for (const area of ["components", "templates"] as const) {
				const search = locale === "ar" ? { locale } : {};
				const label = locale === "en" ? "Inspect stock" : "فحص المخزون";
				const html = renderToStaticMarkup(
					<RouterContextProvider router={router}>
						<TaskJumps area={area} locale={locale} search={search} />
					</RouterContextProvider>,
				);
				const link = Array.from(html.matchAll(/<a[^>]* href="([^"]+)"[^>]*>([^<]+)<\/a>/g)).find(
					(match) => match[2] === label,
				);
				const target = area === "components" ? "/components/RecordTable" : "/templates/onboarding";
				const params = area === "components" ? "example=stock" : "stage=stock";
				const href = target + (locale === "ar" ? "?locale=ar&" : "?") + params;
				expect(link?.[1]?.replaceAll("&amp;", "&")).toBe(href);
				const twin = files[markdownPath(`/${area}`, locale)] ?? "";
				const title = locale === "en" ? "Jump to a task" : "الانتقال إلى مهمة";
				expect(extractReadmeSection(twin, title)).toContain(`- [${label}](${href})`);
			}
		}
	} finally {
		taskIndex.splice(start);
	}
});

describe("documentation indexes", () => {
	const { files } = buildMarkdown();

	test("the repo and live indexes are the same short index", () => {
		const repo = readFileSync(`${repoRoot}llms.txt`, "utf8");
		expect(files["/llms.txt"]).toBe(repo);
		for (const heading of ["Components", "Templates", "Reference"]) expect(repo).toContain(`\n## ${heading}\n`);
	});

	test("the sitemap lists the HTML page of every Markdown twin", () => {
		const origin = "https://tensquads-ui-preview.moe-678.workers.dev";
		const twins = Object.keys(files)
			.filter((path) => path.endsWith(".md") && !path.includes("?"))
			.filter((path) => !["/start.md", "/AGENTS.md", "/agents.md", "/skill.md"].includes(path))
			.map((path) => `${origin}${path === "/index.md" ? "/" : path.slice(0, -3)}`);
		const urls = Array.from(files["/sitemap.xml"]?.matchAll(/<loc>([^<]+)<\/loc>/g) ?? [], (match) => match[1]);
		expect(urls.sort()).toEqual(twins.sort());
	});

	test("the start pages serve one text, with the release address", () => {
		const built = buildMarkdown().files;
		for (const path of ["/AGENTS.md", "/agents.md", "/skill.md"]) expect(built[path]).toBe(built["/start.md"]);
		expect(built["/start.md"]).toContain(installExample);
		expect(Buffer.byteLength(built["/start.md"] ?? "")).toBeLessThanOrEqual(5 * 1024);
		expect(built["/llms.txt"]?.startsWith(built["/start.md"]?.trim() ?? "-")).toBe(true);
	});

	test("components.json holds each catalog component with its import and page", () => {
		const data = JSON.parse(files["/components.json"] ?? "{}") as {
			components: { name: string; summary: string; import: string; page: string; openui: string | null }[];
		};
		expect(data.components.map(({ name }) => name).sort()).toEqual(Object.values(catalogGroups).flat().sort());
		for (const component of data.components) {
			expect(component.summary, component.name).toBeTruthy();
			expect(component.page).toContain(`/components/${component.name}.md`);
		}
		const approval = data.components.find(({ name }) => name === "ApprovalCard");
		expect(approval?.import).toBe('import { ApprovalCard } from "@tensquads/ui/react";');
		expect(approval?.openui).toMatch(/^ApprovalCard\(approvalId, action, content, contentHash, rule\?/);
	});
});

describe("workflow Markdown copy contract", () => {
	const { files } = buildMarkdown();
	for (const locale of ["en", "ar"] as const) {
		for (const route of ["/nodes", ...workflowIds.map((id) => `/nodes/${id}`), "/workflows"]) {
			test(`${route} (${locale}) publishes its README instructions and complete file list`, () => {
				const folder = route === "/workflows" ? "templates/workflows" : "templates/workflow-builder";
				const readme = readFileSync(`${repoRoot}${folder}/README.md`, "utf8");
				const twin = files[markdownPath(route, locale)] ?? "";
				for (const section of ["Copy it", "Files"]) {
					expect(withoutLinkTargets(extractReadmeSection(twin, section))).toBe(
						withoutLinkTargets(extractReadmeSection(readme, section)),
					);
				}
				if (route === "/workflows") {
					// D61: the published copy instructions link to the gallery shell specification.
					expect(twin).toContain(
						`[Gallery site shell](/foundations/guide.md${locale === "ar" ? "?locale=ar" : ""}#48-gallery-site-shell)`,
					);
				}
				for (const file of parseTemplateReadmeFiles(readme)) {
					expect(extractMarkdownHeadings(twin)).toContainEqual({ level: 3, text: file });
					if (route.startsWith("/nodes/")) {
						expect(twin).toContain(`](https://github.com/moeghashim/tensquads-ui/blob/main/${folder}/${file})`);
					} else if (/\.(ts|tsx|css)$/.test(file)) {
						const content = readFileSync(`${repoRoot}${folder}/${file}`, "utf8").trim();
						expect(twin).toContain(`\n${content}\n\`\`\``);
					}
				}
			});
		}

		test(`/nodes.md (${locale}) lists every builder bar action in order and localizes the edge activity rate`, () => {
			const html = renderToStaticMarkup(
				createElement(WorkflowBuilder, {
					workflow: demoWorkflow("support", locale),
					locale,
					dir: locale === "ar" ? "rtl" : "ltr",
					theme: "light",
				}),
			);
			const barMatch = /<div class="builder-bar__actions">([\s\S]*?)<\/div>/.exec(html);
			expect(barMatch?.[1], "Missing .builder-bar__actions in rendered WorkflowBuilder").toBeTruthy();
			const barActions = [...(barMatch?.[1] ?? "").matchAll(/<button[^>]*>([\s\S]*?)<\/button>/g)].map((match) =>
				(match[1] ?? "")
					.replace(/<kbd>[\s\S]*?<\/kbd>/g, "")
					.replace(/<[^>]+>/g, " ")
					.replace(/\s+/g, " ")
					.trim(),
			);
			expect(barActions.length).toBeGreaterThanOrEqual(4);

			const twin = files[markdownPath("/nodes", locale)] ?? "";
			const copy = builderCopy[locale];
			const actionsSection = extractReadmeSection(twin, copy.actions);
			const actionLines = actionsSection.split(/\r?\n/).filter((line) => line.startsWith("- "));

			let lastIndex = -1;
			for (const label of barActions) {
				const target = label === copy.pause ? copy.pauseFlow : label;
				const matchIndex = actionLines.findIndex((line) => line.includes(target));
				expect(
					matchIndex,
					`Builder bar action "${label}" missing from /nodes.md (${locale}) Actions`,
				).toBeGreaterThan(lastIndex);
				lastIndex = matchIndex;
			}

			const connectionsSection = extractReadmeSection(twin, copy.connections);
			const unit = siteCopy[locale].designSystem.activityPerMinute;
			expect(connectionsSection).toContain(unit);
			if (locale === "ar") {
				expect(connectionsSection).not.toContain("/min");
			}
		});
	}
});

describe("component Markdown twins", () => {
	const { files } = buildMarkdown();

	test("component twins include the bilingual search phrases", () => {
		for (const task of taskIndex) {
			if (task.kind !== "component") continue;
			for (const phrase of [...task.phrases.en, ...task.phrases.ar]) {
				for (const locale of ["en", "ar"] as const)
					expect(files[markdownPath(task.route, locale)]).toContain(phrase);
			}
		}
	});
	test("every component twin rewrites all repository-relative links", () => {
		for (const name of Object.values(catalogGroups).flat()) {
			const twin = files[markdownPath(`/components/${name}`)] ?? "";
			expect(twin, `Missing twin for ${name}`).toBeTruthy();
			expect(twin, `Twin for ${name} still has relative links`).not.toMatch(/\]\(\.\.?\//);
		}
	});
});

describe("design guide Markdown link contract", () => {
	const { files } = buildMarkdown();
	for (const locale of ["en", "ar"] as const) {
		test(`guide twin resolves repository links (${locale})`, () => {
			const twin = files[markdownPath("/foundations/guide", locale)] ?? "";
			const links = Array.from(twin.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g), (match) => ({
				label: match[1],
				href: match[2] ?? "",
			}));
			const builderHref = links.find(({ label }) => label === "Workflow builder README")?.href;
			expect(builderHref).toBe(locale === "ar" ? "/nodes.md?locale=ar" : "/nodes.md");
			expect(files[builderHref ?? ""]).toBeTruthy();
			for (const { href } of links) {
				expect(href, "Published guide links must resolve independently of the guide directory").toMatch(
					/^(?:\/|#|[a-zA-Z][a-zA-Z0-9+.-]*:)/,
				);
			}
		});
	}
});

describe("repository documentation link destinations", () => {
	for (const [href, sourceDir, html, markdownEn, markdownAr] of [
		[
			"../../DESIGN.md#48-gallery-site-shell",
			"templates/workflows",
			"/foundations/guide#48-gallery-site-shell",
			"/foundations/guide.md#48-gallery-site-shell",
			"/foundations/guide.md?locale=ar#48-gallery-site-shell",
		],
		[
			"../Card/Card.md#usage",
			"packages/ui/src/react/Button",
			"/components/Card#usage",
			"/components/Card.md#usage",
			"/components/Card.md#usage",
		],
		[
			"templates/workflow-builder/README.md",
			"",
			"https://github.com/moeghashim/tensquads-ui/blob/main/templates/workflow-builder/README.md",
			"/nodes.md",
			"/nodes.md?locale=ar",
		],
		[
			"../../README.md#agent-ready-screens",
			"templates/workflows",
			"https://github.com/moeghashim/tensquads-ui/blob/main/README.md#agent-ready-screens",
			"https://github.com/moeghashim/tensquads-ui/blob/main/README.md#agent-ready-screens",
			"https://github.com/moeghashim/tensquads-ui/blob/main/README.md#agent-ready-screens",
		],
	] as const) {
		test(`${sourceDir}/${href} follows the published documentation routes`, () => {
			expect(rewriteRepoLink(href, sourceDir, { mode: "html" })).toBe(html);
			expect(rewriteRepoLink(href, sourceDir, { mode: "markdown", locale: "en" })).toBe(markdownEn);
			expect(rewriteRepoLink(href, sourceDir, { mode: "markdown", locale: "ar" })).toBe(markdownAr);
		});
	}
});

test("each registered stage links to a complete guide with real files in both twins", () => {
	const { files } = buildMarkdown();
	const registered = taskIndex.filter((task) => task.kind === "stage");
	const expected: Record<string, Record<string, [string, string]>> = {
		onboarding: {
			idea: ["Idea", "InterviewStage.tsx"],
			market: ["Market", "ResearchStage.tsx"],
			website: ["Website", "WebsiteStage.tsx"],
			menu: ["Menu", "menu/MenuKiosk.tsx"],
			launch: ["Launch", "OnboardingDemo.tsx"],
		},
		"team-board": { thread: ["Thread", "TeamBoard.tsx"], "live-work": ["Live work", "TeamBoard.tsx"] },
	};
	for (const [name, guides] of Object.entries(expected)) {
		const stages = registered.filter((task) => task.name === name);
		expect(stages.map((task) => task.stage).sort()).toEqual(Object.keys(guides).sort());
		for (const task of stages) expect(task.route).toBe(`/templates/${name}`);
	}
	for (const task of registered) {
		const root = repoRoot + templatePath(task.name);
		const readme = readFileSync(`${root}/README.md`, "utf8");
		const guide = readStageGuide(readme, task.stage);
		const match = expected[task.name]?.[task.stage];
		if (!match) throw new Error(`Unexpected stage ${task.name}/${task.stage}`);
		const [heading, file] = match;
		expect(guide.text.split("\n", 1)[0]).toBe(`### ${heading}`);
		expect(guide.file).toBe(file);
		expect(parseTemplateReadmeFiles(readme)).toContain(guide.file);
		for (const part of ["Files", "Data", "Styles", "Public imports", "State", "Checks"])
			expect(guide.text).toContain(`- ${part}: `);
		for (const [, file] of guide.text.matchAll(/`([^`]+\.(?:tsx?|css|webp|md))`/g)) {
			expect(statSync(`${root}/${file}`).isFile(), file).toBe(true);
		}
		for (const locale of ["en", "ar"] as const) {
			const twin = files[markdownPath(task.route, locale)] ?? "";
			expect(twin).toContain(`](#${task.stage})`);
			expect(readStageGuide(twin, task.stage)).toEqual(guide);
		}
	}
});
