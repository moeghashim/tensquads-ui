import { readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { taskDescription } from "../apps/preview/src/task-index.ts";
import { documentationIndex, indexLink, site } from "./documentation-index.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const iconSourcePath = join(root, "packages/ui/src/icons/icons.ts");
const iconDocPath = join(root, "packages/ui/src/icons/Icon.md");
const outputPath = join(root, "llms.txt");

// OpenUI schema descriptions stay accurate for the narrower streamed subset; these overrides describe the full React component in README.md.
export const README_COMPONENT_DESCRIPTIONS = {
	Field: "A labeled form field with optional description and validation message for inputs and other controls (text input in OpenUI).",
	Form: "A named form combining a native form and FieldSet for collecting values and submitting them (submits as a chat action in OpenUI).",
	Menu: "A button menu for actions, radio and checkbox items, and submenus, with solid, soft, and ghost trigger styles (up to six serializable actions in OpenUI).",
	RecordTable:
		"An editable Calm-styled record grid with comfortable or compact density, typed columns, inline editing, filters, sorting, selection, optional totals, and an agent column (read-only in OpenUI).",
	SplitButton:
		"A primary action button paired with an attached dropdown menu for related secondary actions (up to six options in OpenUI).",
	StarterCards:
		"A grid of starting prompt cards for an empty chat that call onSelect with the chosen prompt (sends a chat action turn in OpenUI).",
	Suggestions:
		"A row of follow-up prompt pills shown above a chat composer that call onSelect with the chosen prompt (sends a chat action turn in OpenUI).",
};

const brief = (name, summary) => {
	const sentences = summary.split(/(?<=\.)\s+/);
	return (
		sentences.find((sentence) => sentence.startsWith(`${name} `)) ??
		sentences.find((sentence) => !sentence.startsWith("Import ")) ??
		summary
	);
};

export function componentTableRowDescription({ name, tagline, summary }) {
	return README_COMPONENT_DESCRIPTIONS[name] ?? tagline ?? brief(name, summary);
}

export async function buildDocs({ checkOnly = false } = {}) {
	const iconSource = await readFile(iconSourcePath, "utf8");
	const iconBlock = iconSource.match(/export const ICON_PATHS = \{([\s\S]*?)\} as const;/);
	if (!iconBlock) throw new Error("packages/ui/src/icons/icons.ts has no ICON_PATHS block.");
	const iconNames = Array.from(
		iconBlock[1].matchAll(/^\s*(?:"([^"]+)"|'([^']+)'|([A-Za-z_$][\w$]*))\s*:/gm),
		(match) => match[1] ?? match[2] ?? match[3],
	).sort((left, right) => left.localeCompare(right));
	if (iconNames.length === 0) throw new Error("packages/ui/src/icons/icons.ts has no icon names.");

	const iconDoc = await readFile(iconDocPath, "utf8");
	const iconsStartMarker = "<!-- icons:start -->";
	const iconsEndMarker = "<!-- icons:end -->";
	const iconsStart = iconDoc.indexOf(iconsStartMarker);
	const iconsEnd = iconDoc.indexOf(iconsEndMarker);
	if (iconsStart < 0 || iconsEnd < iconsStart) {
		throw new Error("packages/ui/src/icons/Icon.md has no icons markers.");
	}
	const iconListSection = [
		iconsStartMarker,
		"",
		iconNames.map((name) => `\`${name}\``).join(", "),
		"",
		iconsEndMarker,
	].join("\n");
	const nextIconDoc = iconDoc.slice(0, iconsStart) + iconListSection + iconDoc.slice(iconsEnd + iconsEndMarker.length);
	const guide = await readFile(join(root, "DESIGN.md"), "utf8");
	const css = [
		await readFile(join(root, "packages/ui/src/tokens/tokens.css"), "utf8"),
		await readFile(join(root, "packages/ui/src/styles/data-charts.css"), "utf8"),
	].join("\n");
	const tokens = new Set(Array.from(css.matchAll(/^\s*(--ts-[\w-]+):/gm), ([, name]) => name));
	const references = new Set(guide.match(/--ts-(?:[\w-]+\*?|\*)/g));
	const unknown = [...references].filter((name) =>
		name.endsWith("*") ? ![...tokens].some((token) => token.startsWith(name.slice(0, -1))) : !tokens.has(name),
	);
	if (unknown.length) throw new Error(`DESIGN.md refers to unknown tokens: ${unknown.join(", ")}`);

	const { components: entries, sections } = documentationIndex();
	const generated = [
		"# tensquads UI component index",
		"",
		`@tensquads/ui is a React component library with ${entries.length} documented components. Live gallery: ${site}/components. Live index: ${site}/llms.txt.`,
		"",
		...sections.flatMap(({ title, entries }) => [
			`## ${title}`,
			"",
			...entries.map((entry) => `- [${entry.title}](${indexLink(entry, site)}): ${taskDescription(entry)}`),
			"",
		]),
	].join("\n");

	// The README carries the same list as a table, so a reader finds the components on the first screen.
	const readmePath = join(root, "README.md");
	const startMarker = "<!-- components:start -->";
	const endMarker = "<!-- components:end -->";
	const table = [
		startMarker,
		"",
		"| Component | What it is | Live |",
		"|---|---|---|",
		...entries.map(
			(entry) =>
				`| [${entry.name}](${entry.path}) | ${componentTableRowDescription(entry).replaceAll("|", "\\|")} | [open](${site}/components/${entry.name}) |`,
		),
		"",
		endMarker,
	].join("\n");
	const readme = await readFile(readmePath, "utf8");
	const start = readme.indexOf(startMarker);
	const end = readme.indexOf(endMarker);
	if (start < 0 || end < start) throw new Error("README.md has no components markers.");
	const nextReadme = readme.slice(0, start) + table + readme.slice(end + endMarker.length);

	if (checkOnly) {
		let current = "";
		try {
			current = await readFile(outputPath, "utf8");
		} catch {
			// A missing generated file is stale output.
		}
		if (current !== generated) throw new Error("llms.txt is stale. Run pnpm run docs.");
		if (readme !== nextReadme) throw new Error("README.md component table is stale. Run pnpm run docs.");
		if (iconDoc !== nextIconDoc) throw new Error("packages/ui/src/icons/Icon.md is stale. Run pnpm run docs.");
		console.log(
			`llms.txt, README.md, and Icon.md are current (${entries.length} component docs, ${iconNames.length} icons).`,
		);
	} else {
		await writeFile(outputPath, generated);
		await writeFile(readmePath, nextReadme);
		await writeFile(iconDocPath, nextIconDoc);
		console.log(
			`Wrote llms.txt, README.md, and Icon.md (${entries.length} component docs, ${iconNames.length} icons).`,
		);
	}
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	await buildDocs({ checkOnly: process.argv.includes("--check") });
}
