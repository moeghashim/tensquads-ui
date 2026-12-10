import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const componentsRoot = join(root, "packages/ui/src/react");
const iconSourcePath = join(root, "packages/ui/src/icons/icons.ts");
const iconDocPath = join(root, "packages/ui/src/icons/Icon.md");
const outputPath = join(root, "llms.txt");
const checkOnly = process.argv.includes("--check");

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
const iconSummary =
	nextIconDoc
		.split(/\r?\n/)
		.find((line) => line.trim() && !line.startsWith("#"))
		?.trim() || "Icon reference.";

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

const entries = [];
for (const directory of (await readdir(componentsRoot, { withFileTypes: true })).filter((entry) =>
	entry.isDirectory(),
)) {
	const name = directory.name;
	const componentDirectory = join(componentsRoot, name);
	const files = await readdir(componentDirectory);
	if (files.includes(`${name}.openui.ts`) && !files.includes(`${name}.md`)) {
		throw new Error(`Registered component ${name} has no ${name}.md`);
	}
	if (files.includes(`${name}.md`)) {
		const markdown = await readFile(join(componentDirectory, `${name}.md`), "utf8");
		const summary = markdown
			.split(/\r?\n/)
			.find((line) => line.trim() && !line.startsWith("#"))
			?.trim();
		// The OpenUI description is the shortest plain statement of what the component is.
		const openui = files.includes(`${name}.openui.schema.ts`)
			? await readFile(join(componentDirectory, `${name}.openui.schema.ts`), "utf8")
			: files.includes(`${name}.openui.ts`)
				? await readFile(join(componentDirectory, `${name}.openui.ts`), "utf8")
				: "";
		const tagline = openui.match(/\n\tdescription:\s*"((?:[^"\\]|\\.)+)"/)?.[1];
		entries.push({
			name: markdown.match(/^# (\w+)\s*$/m)?.[1] ?? name,
			tagline,
			summary: summary || "Component documentation.",
			path: `packages/ui/src/react/${name}/${name}.md`,
		});
	}
}

entries.sort((left, right) => left.name.localeCompare(right.name));
const templateEntries = [];
for (const directory of await readdir(join(root, "templates"), { withFileTypes: true })) {
	if (!directory.isDirectory()) continue;
	const path = `templates/${directory.name}/README.md`;
	const [heading, , summary] = (await readFile(join(root, path), "utf8")).split(/\r?\n/);
	templateEntries.push(`- [${heading.slice(2)}](${path}): ${summary}`);
}
templateEntries.sort();
const site = "https://tensquads-ui-preview.mohanadgh.workers.dev";
const generated = [
	"# tensquads UI component index",
	"",
	`@tensquads/ui is a React component library with ${entries.length} documented components. Live gallery: ${site}/components. Live index: ${site}/llms.txt.`,
	"",
	"## Start here",
	"",
	"- [Design guide](DESIGN.md): Read this before you build a screen",
	"- [Setup and API](README.md): Install, styles, Next.js App Router, OpenUI client and server, and agent-ready screens",
	"- [Agent skill](.agents/skills/tensquads-ui/SKILL.md): Coding-agent rules for composing @tensquads/ui and OpenUI",
	"",
	"## Components",
	"",
	...entries.map(({ name, summary, path }) => `- [${name}](${path}): ${summary}`),
	`- [Icon](packages/ui/src/icons/Icon.md): ${iconSummary}`,
	"",
	"## Templates",
	"",
	...templateEntries,
	"",
	"## Foundations",
	"",
	`- [Foundations index](${site}/foundations.md): Token tables, typography, motion, logo, and squadmates`,
	`- [Colour](${site}/foundations/colour.md): Semantic surface, text, border, status, and chart tokens (source: design/tokens.json)`,
	`- [Typography](${site}/foundations/typography.md): IBM Plex Sans, IBM Plex Sans Arabic, JetBrains Mono, and Compact type scale (source: design/tokens.json)`,
	`- [Spacing](${site}/foundations/spacing.md): 4 px spacing grid and layout measures (source: design/tokens.json)`,
	`- [Radius](${site}/foundations/radius.md): Corner radius tokens (source: design/tokens.json)`,
	`- [Shadow](${site}/foundations/shadow.md): Card lift and overlay elevation tokens (source: design/tokens.json)`,
	`- [Motion](${site}/foundations/motion.md): Motion tokens, recipes, and reduced-motion rules`,
	`- [Logo](${site}/foundations/logo.md): Signal mark, lockup, and app icon files (source: design/logo/)`,
	`- [Squadmates](${site}/foundations/mascots.md): Roster, portraits, palettes, and states (source: design/mascots/mascots.json)`,
	`- [Mascot motion](${site}/foundations/mascots/motion.md): Whole-portrait state motion timings and reduced-motion rules`,
	"",
	"## Guides",
	"",
	"- [Principles](design/agent-ui/README.md): Agent-UI visual principles and neutral surface rules",
	"- [Data display](design/agent-ui/data-display.md): Dashboard, table, and chart guidance",
	"- [TensquadsRenderer](packages/ui/src/openui/TensquadsRenderer.md): OpenUI client renderer, error handling, and hiding the Inspect button",
	"- [Fonts](packages/ui/src/fonts/README.md): Self-hosted font files and licences",
	`- [Product screens](${site}/reference/screens.md): Synced Agent-UI product screen references`,
	`- [Page designs](${site}/reference/pages.md): Live homepage and archived page design references`,
	`- [Mascot states](${site}/reference/mascot-states.md): Every squadmate in all ten Agent loop states`,
	"",
	"## Demos",
	"",
	`- [Workflow builder](${site}/nodes.md): Interactive workflow canvas demo`,
	`- [Workflows](${site}/workflows.md): Demo workflow cards and metrics`,
	`- [Chat](${site}/chat.md): Annotated Petra conversation demo`,
	`- [Store owner dashboard](${site}/dashboards/home.md): Store owner dashboard demo with agent tools`,
	`- [Platform admin dashboard](${site}/dashboards/admin.md): Super admin dashboard demo`,
	"",
].join("\n");

// The README carries the same list as a table, so a reader finds the components on the first screen.
const readmePath = join(root, "README.md");
const startMarker = "<!-- components:start -->";
const endMarker = "<!-- components:end -->";
const brief = (name, summary) => {
	const sentences = summary.split(/(?<=\.)\s+/);
	return (
		sentences.find((sentence) => sentence.startsWith(`${name} `)) ??
		sentences.find((sentence) => !sentence.startsWith("Import ")) ??
		summary
	);
};
const table = [
	startMarker,
	"",
	"| Component | What it is | Live |",
	"|---|---|---|",
	...entries.map(
		({ name, tagline, summary, path }) =>
			`| [${name}](${path}) | ${(tagline ?? brief(name, summary)).replaceAll("|", "\\|")} | [open](${site}/components/${name}) |`,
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
	console.log(`Wrote llms.txt, README.md, and Icon.md (${entries.length} component docs, ${iconNames.length} icons).`);
}
