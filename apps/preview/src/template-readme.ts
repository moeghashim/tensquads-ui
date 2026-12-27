import { slugifyHeading } from "./markdown-path";

export const REQUIRED_TEMPLATE_README_SECTIONS = [
	"What it shows",
	"Files",
	"Copy it",
	"Data",
	"Components used",
	"Layout",
	"Motion and reduced motion",
	"Right to left",
	"Accessibility",
] as const;

export function extractReadmeSection(markdown: string, heading: string): string {
	const lines = markdown.split(/\r?\n/);
	const target = `## ${heading}`;
	const startIndex = lines.findIndex((line) => line.trim() === target);
	if (startIndex < 0) return "";
	let endIndex = lines.length;
	for (let index = startIndex + 1; index < lines.length; index += 1) {
		if (/^## /.test(lines[index] ?? "")) {
			endIndex = index;
			break;
		}
	}
	return lines
		.slice(startIndex + 1, endIndex)
		.join("\n")
		.trim();
}

export function extractReadmeH2Headings(markdown: string): string[] {
	return markdown
		.split(/\r?\n/)
		.map((line) => /^## (.+)$/.exec(line.trim())?.[1]?.trim())
		.filter((heading): heading is string => Boolean(heading));
}

export function parseTemplateReadmeFiles(markdown: string): string[] {
	const section = extractReadmeSection(markdown, "Files");
	const files: string[] = [];
	for (const line of section.split(/\r?\n/)) {
		const match = /^-\s+`([^`]+)`/.exec(line.trim());
		if (match?.[1]) files.push(match[1]);
	}
	return files;
}

export function isTemplateSourceFile(path: string): boolean {
	return /\.(?:ts|tsx|js|css)$/.test(path);
}

export function parseTemplateCopyIt(markdown: string): string {
	return extractReadmeSection(markdown, "Copy it");
}

export function parseTemplateSiblingDependencies(markdown: string, templateName: string): string[] {
	const section = extractReadmeSection(markdown, "Copy it");
	const siblings = new Set<string>();
	for (const sentence of section.split(/[.!?](?:\s+|$)/)) {
		if (!/\bsibling folder\b/i.test(sentence) || /\b(?:not|without)\b|\bno\s/i.test(sentence)) continue;
		for (const match of sentence.matchAll(/templates\/([a-z0-9-]+)\//g)) {
			const candidate = match[1];
			if (candidate && candidate !== templateName) siblings.add(candidate);
		}
	}
	return [...siblings].sort();
}

export function readStageGuide(readme: string, id: string) {
	const sections = extractReadmeSection(readme, "What it shows").split(/^### /m).slice(1);
	const section = sections.find((section) => slugifyHeading(section.split("\n", 1)[0] ?? "") === id);
	if (!section) throw new Error(`Missing stage guide: ${id}`);
	const file = /^- Files: `([^`]+)`/m.exec(section)?.[1];
	if (!file) throw new Error(`Missing stage file: ${id}`);
	return { file, text: `### ${section.trim()}` };
}
