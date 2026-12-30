import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { documentationIndex, pageExample, pageProps, site } from "./documentation-index.mjs";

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

const skillPath = join(root, ".agents/skills/tensquads-ui/SKILL.md");
const skillStart = "<!-- start:start -->";
const skillEnd = "<!-- start:end -->";

// The preview source imports TypeScript files without an extension. Node needs help to find them.
async function loadIndex() {
	const hooks = registerHooks({
		resolve(specifier, context, next) {
			try {
				return next(specifier, context);
			} catch (error) {
				if (!specifier.startsWith(".")) throw error;
				return next(`${specifier}.ts`, context);
			}
		},
	});
	try {
		return await import("../apps/preview/scripts/llms-index.ts");
	} finally {
		hooks.deregister();
	}
}

const isComplete = (code) => /^import /m.test(code) && /^export (?:default )?function /m.test(code);

function usesComponent(code, name) {
	const imports = new Set();
	const tags = new Set();
	const tokens =
		/\/\/[^\n]*|\/\*[\s\S]*?\*\/|^import\s*\{([^}]*)\}\s*from\s*["']@tensquads\/ui\/(?:react|squadmates)["']|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`|<(\w+)(?=[\s/>])/gm;
	for (const [, names, tag] of code.matchAll(tokens)) {
		if (names) {
			for (const part of names.split(",")) imports.add(part.trim());
		}
		if (tag) tags.add(tag);
	}
	const parent = name === "Toast" ? "ToastRegion" : name === "MiniMap" ? "Canvas" : undefined;
	return imports.has(name) && tags.has(name) && (!parent || (imports.has(parent) && tags.has(parent)));
}

/** True when the type cell or one line of the page gives each value of the union. */
function givesValues(markdown, cell, values) {
	const holds = (text) => values.every((value) => text.includes(`"${value}"`) || text.includes(`\`${value}\``));
	return holds(cell) || markdown.split("\n").some(holds);
}

/**
 * The faults of one component page: no complete example, a public prop that is not there, a cut type,
 * or a named string union with no values.
 */
export function pageProblems(markdown, parts, unions = new Map()) {
	const problems = [];
	const rootName = markdown.match(/^# (\w+)\s*$/m)?.[1];
	const example = pageExample(markdown);
	if (!example) problems.push("has no tsx example");
	else if (!isComplete(example)) {
		problems.push("has a first tsx block that is not a complete example");
	} else if (!rootName || !usesComponent(example, rootName)) {
		problems.push("has a first tsx block that does not import and render the documented component");
	}
	const tables = pageProps(markdown);
	for (const part of parts) {
		const names = new Set();
		for (const table of tables) {
			if (table.kind === "props" && (table.name ?? rootName) === part.name) {
				for (const row of table.rows) names.add(row.name);
			}
		}
		for (const prop of part.props) {
			if (!names.has(prop)) problems.push(`does not list the prop ${part.name}.${prop}`);
		}
	}
	for (const table of tables) {
		for (const row of table.rows) {
			if (!row.type.trim()) problems.push(`gives no type for ${row.name}`);
			for (const name of new Set(row.type.match(/\b[A-Z]\w*/g))) {
				const values = unions.get(name);
				if (values && !givesValues(markdown, row.type, values)) {
					problems.push(`gives no values for ${name}, the type of ${row.name}`);
				}
			}
			// A rest parameter is a full type. A cut type has no name after the dots.
			if (/\.\.\.(?![A-Za-z_$])|…/.test(row.type)) problems.push(`cuts the type of ${row.name} short`);
		}
	}
	return problems;
}

/** Type checks each example against the library source, with the strict settings of this repository. */
export function compileExamples(examples) {
	if (!examples.length) return "";
	const cache = join(root, "node_modules/.cache");
	mkdirSync(cache, { recursive: true });
	const directory = mkdtempSync(join(cache, "doc-examples-"));
	try {
		const source = (path) => join(root, "packages/ui/src", path);
		const { exports } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
		const paths = {};
		for (const [name, target] of Object.entries(exports)) {
			const built = target.types;
			if (!built) continue;
			const path = built.replace("./packages/ui/dist/", "").replace(/\.d\.ts$/, "");
			const found = [`${path}.ts`, `${path}.tsx`].find((file) => existsSync(source(file)));
			paths[`@tensquads/ui${name.slice(1)}`] = [source(found)];
		}
		examples.forEach(({ name, code }) => {
			writeFileSync(join(directory, `${name}.tsx`), `${code}\n`);
		});
		writeFileSync(
			join(directory, "tsconfig.json"),
			JSON.stringify({
				extends: join(root, "tsconfig.json"),
				compilerOptions: { paths, types: [], noUnusedLocals: false },
				include: ["*.tsx"],
			}),
		);
		execFileSync(join(root, "node_modules/.bin/tsc"), ["--noEmit", "-p", join(directory, "tsconfig.json")], {
			cwd: directory,
			encoding: "utf8",
			stdio: "pipe",
		});
		return "";
	} catch (error) {
		return error.stdout || error.message;
	} finally {
		rmSync(directory, { recursive: true, force: true });
	}
}

/** Checks every component page against the public props of its component. */
export async function checkPages() {
	const { componentTypes } = await import("./build-llms.props.mjs");
	const { pages, unions } = componentTypes();
	const { startText } = await loadIndex();
	const examples = [{ name: "start", code: pageExample(startText()) }];
	const problems = [];
	for (const entry of documentationIndex().components) {
		const markdown = readFileSync(join(root, entry.path), "utf8");
		const directory = entry.path.split("/").at(-2);
		const found = pageProblems(markdown, pages.get(directory) ?? [], unions);
		problems.push(...found.map((problem) => `${entry.name} ${problem}`));
		const code = pageExample(markdown);
		// A fragment is reported above. To compile it would only repeat that.
		if (code && isComplete(code)) examples.push({ name: entry.name, code });
	}
	const errors = compileExamples(examples);
	if (errors) problems.push(`Examples do not compile:\n${errors}`);
	return problems;
}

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
		await readFile(join(root, "packages/ui/src/styles/direction.css"), "utf8"),
	].join("\n");
	const tokens = new Set(Array.from(css.matchAll(/^\s*(--ts-[\w-]+):/gm), ([, name]) => name));
	const references = new Set(guide.match(/--ts-(?:[\w-]+\*?|\*)/g));
	const unknown = [...references].filter((name) =>
		name.endsWith("*") ? ![...tokens].some((token) => token.startsWith(name.slice(0, -1))) : !tokens.has(name),
	);
	if (unknown.length) throw new Error(`DESIGN.md refers to unknown tokens: ${unknown.join(", ")}`);

	const { components: entries } = documentationIndex();
	const { llmsIndex, startText } = await loadIndex();
	const generated = llmsIndex();
	const skill = await readFile(skillPath, "utf8");
	const skillFrom = skill.indexOf(skillStart);
	const skillTo = skill.indexOf(skillEnd);
	if (skillFrom < 0 || skillTo < skillFrom) throw new Error("SKILL.md has no start markers.");
	const nextSkill = `${skill.slice(0, skillFrom + skillStart.length)}\n\n${startText()}\n\n${skill.slice(skillTo)}`;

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
		if (skill !== nextSkill) throw new Error("The start text of SKILL.md is stale. Run pnpm run docs.");
		console.log(
			`llms.txt, README.md, and Icon.md are current (${entries.length} component docs, ${iconNames.length} icons).`,
		);
	} else {
		await writeFile(outputPath, generated);
		await writeFile(readmePath, nextReadme);
		await writeFile(iconDocPath, nextIconDoc);
		await writeFile(skillPath, nextSkill);
		console.log(
			`Wrote llms.txt, README.md, and Icon.md (${entries.length} component docs, ${iconNames.length} icons).`,
		);
	}
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const checkOnly = process.argv.includes("--check");
	await buildDocs({ checkOnly });
	if (checkOnly) {
		const problems = await checkPages();
		if (problems.length) throw new Error(`Component pages are not complete:\n${problems.join("\n")}`);
		console.log("Every component page has a complete example and lists its public props.");
	}
}
