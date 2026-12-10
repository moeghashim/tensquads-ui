// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";
import { buildMarkdown } from "../scripts/site-markdown";
import { markdownPath } from "./markdown-path";
import { templateCopy, templateNames, templatePath, templates } from "./template-catalog";
import { extractReadmeSection, REQUIRED_TEMPLATE_README_SECTIONS } from "./template-readme";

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
