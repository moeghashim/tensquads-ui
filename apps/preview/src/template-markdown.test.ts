// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";
import mascots from "../../../design/mascots/mascots.json";
import tokens from "../../../design/tokens.json";
import { squadmateCharacterName } from "../../../packages/ui/src/react/Squadmate/Squadmate";
import { AGENT_ROLE_TO_SLUG } from "../../../packages/ui/src/schemas";
import { workflowIds } from "../../../templates/workflow-builder/demo-workflows";
import { buildMarkdown } from "../scripts/site-markdown";
import { siteCopy } from "./copy";
import { colourGroups, logoGroups, primitives } from "./foundations";
import { markdownPath } from "./markdown-path";
import { mascotMotionCopy, mascotMotionPath } from "./mascot-motion-copy";
import { motionCopy, recipes } from "./motion-copy";
import { designGuidePath, foundationNames } from "./reference";
import { templateCopy, templateNames, templatePath, templates } from "./template-catalog";
import { extractReadmeSection, parseTemplateReadmeFiles, REQUIRED_TEMPLATE_README_SECTIONS } from "./template-readme";

const repoRoot = fileURLToPath(new URL("../../../", import.meta.url));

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

	for (const locale of ["en", "ar"] as const) {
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
					{ level: 2, text: copy.compTitle },
					{ level: 2, text: copy.codeTitle },
					{ level: 2, text: copy.layoutTitle },
					...(name === "app-shell" ? [{ level: 3, text: copy.detail }] : []),
					{ level: 2, text: copy.motionTitle },
				];

				for (const expected of expectedPageHeadings) {
					expect(
						headings,
						`${twinPath} is missing heading ${"#".repeat(expected.level)} ${expected.text}`,
					).toContainEqual(expected);
				}

				const readme = readFileSync(`${repoRoot}${templatePath(name)}/README.md`, "utf8");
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
					const expected = extractReadmeSection(readme, section).replace(
						/\]\((?!https?:|#)([^)]+)\)/g,
						(_, target: string) =>
							`](${new URL(target, `https://github.com/moeghashim/tensquads-ui/blob/main/${templatePath(name)}/`).href})`,
					);
					expect(extractReadmeSection(twin ?? "", section)).toBe(expected);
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

describe("foundation and guide Markdown twins", () => {
	const { files } = buildMarkdown();
	const designGuideHeadings = extractMarkdownHeadings(readFileSync(`${repoRoot}DESIGN.md`, "utf8")).filter(
		({ level }) => level <= 2,
	);
	const principlesHeadings = extractMarkdownHeadings(
		readFileSync(`${repoRoot}design/agent-ui/README.md`, "utf8"),
	).filter(({ level }) => level === 2);

	for (const locale of ["en", "ar"] as const) {
		const design = siteCopy[locale].designSystem;
		const getStarted = siteCopy[locale].getStartedPage;

		test(`/foundations (${locale}) matches its HTML page headings`, () => {
			const twinPath = markdownPath("/foundations", locale);
			const headings = extractMarkdownHeadings(files[twinPath] ?? "");
			expect(headings).toEqual([
				{ level: 1, text: design.foundations },
				{ level: 2, text: design.reference },
			]);
		});

		for (const name of foundationNames) {
			test(`/foundations/${name} (${locale}) matches its HTML page headings`, () => {
				const twinPath = markdownPath(`/foundations/${name}`, locale);
				const twin = files[twinPath];
				expect(twin, `missing Markdown twin ${twinPath}`).toBeDefined();
				const headings = extractMarkdownHeadings(twin ?? "");
				const title = design.foundationsIndex[name].title;
				const expected: Array<{ level: number; text: string }> = [{ level: 1, text: title }];

				switch (name) {
					case "colour":
						expected.push(
							{ level: 2, text: design.themes },
							...colourGroups.map(({ label }) => ({ level: 2, text: design[label] })),
							{ level: 2, text: design.palette },
							...Array.from(primitives.keys(), (family) => ({ level: 3, text: family })),
						);
						break;
					case "typography":
						expected.push(
							{ level: 2, text: design.fontFamilies },
							{ level: 2, text: design.styles },
							...tokens.type.groups.map(({ name: groupName }) => ({ level: 3, text: groupName })),
						);
						break;
					case "motion": {
						const motion = motionCopy[locale];
						expected.push(
							{ level: 2, text: motion.tokensHeading },
							{ level: 2, text: motion.recipesHeading },
							...recipes.map((recipe) => ({ level: 3, text: motion.r[recipe][0] })),
						);
						break;
					}
					case "logo":
						expected.push(...logoGroups(design).map(({ title: groupTitle }) => ({ level: 2, text: groupTitle })));
						break;
					case "mascots":
						expected.push(
							...mascots.map((mascot) => ({
								level: 2,
								text: squadmateCharacterName(
									AGENT_ROLE_TO_SLUG[mascot.id as keyof typeof AGENT_ROLE_TO_SLUG],
									locale,
								),
							})),
							{ level: 2, text: design.mascotStates },
						);
						break;
					case "spacing":
					case "radius":
					case "shadow":
						break;
				}

				expect(headings).toEqual(expected);
			});
		}

		test(`${mascotMotionPath} (${locale}) matches its HTML page headings`, () => {
			const copy = mascotMotionCopy[locale];
			const twinPath = markdownPath(mascotMotionPath, locale);
			const headings = extractMarkdownHeadings(files[twinPath] ?? "");
			expect(headings).toEqual([
				{ level: 1, text: copy.title },
				{ level: 2, text: copy.principlesTitle },
				...copy.principles.map(([title]) => ({ level: 3, text: title })),
				{ level: 2, text: copy.statesTitle },
				{ level: 2, text: copy.flowTitle },
				{ level: 2, text: copy.sizeTitle },
				{ level: 2, text: copy.specTitle },
				{ level: 2, text: copy.guidanceTitle },
				{ level: 3, text: copy.doTitle },
				{ level: 3, text: copy.dontTitle },
			]);
		});

		test(`${designGuidePath} (${locale}) matches DESIGN.md headings`, () => {
			const twinPath = markdownPath(designGuidePath, locale);
			const headings = extractMarkdownHeadings(files[twinPath] ?? "").filter(({ level }) => level <= 2);
			expect(headings).toEqual(designGuideHeadings);
		});

		test(`/foundations/principles (${locale}) matches its HTML page headings`, () => {
			const twinPath = markdownPath("/foundations/principles", locale);
			const headings = extractMarkdownHeadings(files[twinPath] ?? "");
			expect(headings).toContainEqual({ level: 1, text: design.principles });
			for (const expected of principlesHeadings) {
				expect(headings).toContainEqual(expected);
			}
		});

		test(`/get-started (${locale}) matches its HTML page headings`, () => {
			const twinPath = markdownPath("/get-started", locale);
			const headings = extractMarkdownHeadings(files[twinPath] ?? "");
			expect(headings).toEqual([
				{ level: 1, text: getStarted.title },
				{ level: 2, text: getStarted.installTitle },
				{ level: 2, text: getStarted.stylesTitle },
				{ level: 2, text: getStarted.skillsTitle },
				{ level: 2, text: getStarted.reactTitle },
				{ level: 2, text: getStarted.serverTitle },
				{ level: 2, text: getStarted.nextjsTitle },
			]);
		});
	}

	test("repo and live indexes publish the same complete ordered inventory", () => {
		const parseIndex = (markdown: string) => {
			let section = "";
			const entries: { section: string; title: string; url: string }[] = [];
			for (const line of markdown.split(/\r?\n/)) {
				if (line.startsWith("## ")) section = line.slice(3);
				const entry = /^- \[([^\]]+)\]\(([^)]+)\):/.exec(line);
				if (entry?.[1] && entry[2]) entries.push({ section, title: entry[1], url: entry[2] });
			}
			return entries;
		};
		const repo = parseIndex(readFileSync(`${repoRoot}llms.txt`, "utf8"));
		const live = parseIndex(files["/llms.txt"] ?? "");
		const orderedTitles = (entries: typeof repo) => entries.map(({ section, title }) => [section, title]);
		expect(orderedTitles(live)).toEqual(orderedTitles(repo));
		expect([...new Set(repo.map(({ section }) => section))]).toEqual([
			"Start here",
			"Components",
			"Templates",
			"Foundations",
			"Guides",
			"Demos",
		]);
		expect(repo.filter(({ section }) => section === "Start here").map(({ title }) => title)).toEqual([
			"Design guide",
			"Setup and API",
			"Agent skill",
			"Home",
		]);
		expect(
			repo
				.filter(({ section }) => section === "Guides")
				.slice(0, 7)
				.map(({ title }) => title),
		).toEqual([
			"Principles",
			"Data display",
			"TensquadsRenderer",
			"Fonts",
			"Product screens",
			"Page designs",
			"Mascot states",
		]);
		const components = repo
			.filter(({ section, title }) => section === "Components" && title !== "Components index")
			.map(({ title }) => title);
		expect(components).toContain("Icon");
		expect(components).toEqual([...components].sort((a, b) => a.localeCompare(b)));
		const origin = "https://tensquads-ui-preview.mohanadgh.workers.dev";
		const twins = new Set(Object.keys(files).filter((path) => path.endsWith(".md") && !path.includes("?")));
		const indexedTwins = new Set(
			live.filter(({ url }) => url.startsWith(origin)).map(({ url }) => new URL(url).pathname),
		);
		expect([...indexedTwins].sort()).toEqual([...twins].sort());
		for (const [i, entry] of repo.entries()) {
			expect(live[i]?.url).toBe(
				entry.url.startsWith("https://")
					? entry.url
					: `https://github.com/moeghashim/tensquads-ui/blob/main/${entry.url}`,
			);
		}
	});
});

describe("workflow Markdown copy contract", () => {
	const { files } = buildMarkdown();
	for (const locale of ["en", "ar"] as const) {
		for (const route of ["/nodes", ...workflowIds.map((id) => `/nodes/${id}`), "/workflows"]) {
			test(`${route} (${locale}) publishes its README instructions and complete file list`, () => {
				const folder = route === "/workflows" ? "templates/workflows" : "templates/workflow-builder";
				// Published Markdown links to the repository README, not a site-relative README.
				const readme = readFileSync(`${repoRoot}${folder}/README.md`, "utf8").replaceAll(
					"](../../README.md#agent-ready-screens)",
					"](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#agent-ready-screens)",
				);
				const twin = files[markdownPath(route, locale)] ?? "";
				expect(extractReadmeSection(twin, "Copy it")).toBe(extractReadmeSection(readme, "Copy it"));
				expect(extractReadmeSection(twin, "Files")).toBe(extractReadmeSection(readme, "Files"));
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
	}
});
