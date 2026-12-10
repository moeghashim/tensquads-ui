// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";
import { workflowIds } from "../../../templates/workflow-builder/demo-workflows";
import { buildMarkdown } from "../scripts/site-markdown";
import { markdownPath } from "./markdown-path";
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

describe("documentation indexes", () => {
	const { files } = buildMarkdown();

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
