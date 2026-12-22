#!/usr/bin/env node
import { existsSync, realpathSync } from "node:fs";
import { cp, mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, join, posix, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// This file runs from packages/ui/src/cli and from packages/ui/dist/cli. Both are four folders below the package root.
const PACKAGE_ROOT = fileURLToPath(new URL("../../../../", import.meta.url));
const DEFAULT_TARGET = "src/tensquads";
const IMAGE_FILE = /\.(webp|png|jpe?g|svg)$/;
const TEST_FILE = /\.test\.[cm]?[jt]sx?$/;
/** The screen that a person adds first. Every list of templates starts with it. */
export const FIRST_TEMPLATE = "owner-home";

const HELP = `tensquads-ui adds screens and prints component pages from @tensquads/ui. It needs no network.

  list [--json]                                Show the templates.
    npx tensquads-ui list
  add <template> [dir] [--force] [--dry-run]   Copy a template into your app. The default dir is ${DEFAULT_TARGET}.
    npx tensquads-ui add dashboard
  docs [Component]                             Print one component page, or the index.
    npx tensquads-ui docs StatTile
  copy-portraits <dir>                         Copy the squadmate portraits into a public folder.
    npx tensquads-ui copy-portraits public/squadmates/portraits
  --help                                       Show this text.
    npx tensquads-ui --help`;

const FLAGS = { list: ["--json"], add: ["--force", "--dry-run"], docs: [], "copy-portraits": [] };
const COMMANDS = Object.keys(FLAGS);

function defaultSourceDir() {
	return fileURLToPath(new URL("../squadmates/portraits/", import.meta.url));
}

export function suggestBaseUrl(targetDir) {
	const segments = targetDir.split(/[\\/]+/).filter(Boolean);
	const publicIndex = segments.lastIndexOf("public");
	return publicIndex === -1 ? null : `/${segments.slice(publicIndex + 1).join("/")}`;
}

export async function copyPortraits(targetDir, { sourceDir = defaultSourceDir() } = {}) {
	let sourceInfo;
	try {
		sourceInfo = await stat(sourceDir);
	} catch {
		throw new Error(`Portrait source folder is missing: ${sourceDir}`);
	}
	if (!sourceInfo.isDirectory()) {
		throw new Error(`Portrait source path is not a directory: ${sourceDir}`);
	}

	const entries = await readdir(sourceDir, { withFileTypes: true });
	const files = entries
		.filter((entry) => entry.isFile() && entry.name.endsWith(".webp"))
		.map((entry) => entry.name)
		.sort((left, right) => left.localeCompare(right));

	if (files.length === 0) {
		throw new Error(`No portrait .webp files found in source folder: ${sourceDir}`);
	}

	const resolvedTarget = resolve(targetDir);
	await mkdir(resolvedTarget, { recursive: true });
	await Promise.all(files.map((file) => cp(join(sourceDir, file), join(resolvedTarget, file))));

	return {
		count: files.length,
		files,
		targetDir: resolvedTarget,
		baseUrl: suggestBaseUrl(targetDir),
	};
}

function distance(left, right) {
	let row = Array.from({ length: right.length + 1 }, (_, index) => index);
	for (let i = 1; i <= left.length; i += 1) {
		const next = [i];
		for (let j = 1; j <= right.length; j += 1) {
			next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (left[i - 1] === right[j - 1] ? 0 : 1));
		}
		row = next;
	}
	return row[right.length];
}

export function closestName(input, names) {
	const wanted = input.toLowerCase();
	const completion = names.find((name) => name.toLowerCase().startsWith(wanted));
	if (completion) return completion;
	let nearest;
	let best = Infinity;
	for (const name of names) {
		const edits = distance(wanted, name.toLowerCase());
		if (edits < best) {
			best = edits;
			nearest = name;
		}
	}
	if (best <= 2) return nearest;
	// A part name such as SidebarAgent belongs to the page whose name starts it.
	const prefix = names
		.filter((name) => name.length >= 4 && wanted.startsWith(name.toLowerCase()))
		.sort((left, right) => right.length - left.length)[0];
	return prefix ?? nearest;
}

async function listFiles(directory, prefix = "") {
	const files = [];
	for (const entry of await readdir(join(directory, prefix), { withFileTypes: true })) {
		if (entry.name.startsWith(".")) continue;
		const path = posix.join(prefix, entry.name);
		if (entry.isDirectory()) files.push(...(await listFiles(directory, path)));
		else if (!TEST_FILE.test(entry.name)) files.push(path);
	}
	return files.sort();
}

function section(markdown, heading) {
	const start = markdown.indexOf(`\n## ${heading}\n`);
	if (start < 0) return "";
	const body = markdown.slice(start + heading.length + 5);
	const end = body.search(/^## /m);
	return end < 0 ? body : body.slice(0, end);
}

// Returns each fenced block of one language, with the paragraph that comes before it.
function fences(markdown, language) {
	const blocks = [];
	for (const match of markdown.matchAll(new RegExp(`^\`\`\`${language}\\n([\\s\\S]*?)^\`\`\`$`, "gm"))) {
		const lead = markdown.slice(0, match.index).trimEnd().split("\n").at(-1) ?? "";
		blocks.push({ code: match[1].trimEnd(), lead });
	}
	return blocks;
}

async function readReadme(directory) {
	return (await readFile(join(directory, "README.md"), "utf8")).replaceAll("\r\n", "\n");
}

async function readTemplates() {
	const root = join(PACKAGE_ROOT, "templates");
	const templates = new Map();
	const entries = await readdir(root, { withFileTypes: true });
	const rank = ({ name }) => (name === FIRST_TEMPLATE ? 0 : 1);
	for (const entry of entries.sort((left, right) => rank(left) - rank(right) || left.name.localeCompare(right.name))) {
		if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
		const dir = join(root, entry.name);
		const readme = await readReadme(dir);
		const [heading, , description] = readme.split("\n");
		templates.set(entry.name, {
			name: entry.name,
			title: heading.replace(/^# /, ""),
			description: description.replaceAll("`", ""),
			readme,
			dir,
		});
	}
	return templates;
}

const RELATIVE_SPECIFIER = /(?:\bfrom\s*|\bimport\s*\(?\s*|@import\s+|\burl\(\s*)["'](\.\.?\/[^"']+)["']/g;

// The template and each sibling folder that its sources import.
async function templateClosure(name, templates) {
	const found = new Map();
	const queue = [name];
	while (queue.length > 0) {
		const current = queue.shift();
		if (found.has(current)) continue;
		const { dir } = templates.get(current);
		const files = await listFiles(dir);
		const sources = [];
		for (const file of files.filter((path) => /\.(tsx?|css)$/.test(path))) {
			const source = await readFile(join(dir, file), "utf8");
			sources.push(source);
			for (const [, specifier] of source.matchAll(RELATIVE_SPECIFIER)) {
				const target = posix.join(current, posix.dirname(file), specifier);
				const sibling = target.split("/")[0];
				if (sibling !== current && templates.has(sibling)) queue.push(sibling);
			}
		}
		found.set(current, { files, sources });
	}
	return found;
}

function toPosix(path) {
	return path.split(sep).join("/");
}

function dotted(path) {
	return path.startsWith("../") ? path : `./${path}`;
}

// Where the printed lines go. A Next.js app imports global styles in its root layout.
function entryPoint(cwd, target) {
	for (const folder of ["app", "src/app"]) {
		const base = join(cwd, folder);
		const extensions = ["tsx", "jsx", "js"];
		const layout = extensions.find((ext) => existsSync(join(base, `layout.${ext}`)));
		if (layout) {
			const page = extensions.find((ext) => existsSync(join(base, `page.${ext}`))) ?? layout;
			return { base, styles: `${folder}/layout.${layout}`, page: `${folder}/page.${page}` };
		}
	}
	const base = target === cwd ? cwd : dirname(target);
	const folder = toPosix(relative(cwd, base));
	const file = folder ? `a file in ${folder}/` : "a file in the project folder";
	return { base, styles: `${file} (for example ${posix.join(folder, "main.tsx")})`, page: file };
}

// The styles of a new create-next-app or create-vite app are not in a layer, so they win over the library styles.
const STARTER_STYLES = [
	{ path: "app/globals.css", mark: "--background", from: "app/layout" },
	{ path: "src/app/globals.css", mark: "--background", from: "src/app/layout" },
	{ path: "src/index.css", mark: "#root", from: "src/main" },
];

async function starterNote(cwd) {
	for (const { path, mark, from } of STARTER_STYLES) {
		const file = ["tsx", "jsx", "js"].map((ext) => `${from}.${ext}`).find((name) => existsSync(join(cwd, name)));
		const sheet = `./${posix.basename(path)}`;
		if (!file || !existsSync(join(cwd, path))) continue;
		if (!(await readFile(join(cwd, path), "utf8")).includes(mark)) continue;
		if (!(await readFile(join(cwd, file), "utf8")).includes(sheet)) continue;
		return `Delete the line that imports ${sheet} from ${file}: the starter styles override the library styles.`;
	}
}

async function nextSteps({ template, closure, cwd, target, targetArg }) {
	const entry = entryPoint(cwd, target);
	// `path` is relative to the templates folder, as in "dashboard/Dashboard".
	const specifier = (path) => dotted(toPosix(relative(entry.base, join(target, path))));
	const fromTemplate = (path) => posix.join(template.name, path);
	const readme = await readReadme(PACKAGE_ROOT);
	const styles = section(readme, "Styles, locale, and theme");
	const libraryStyles = [...(fences(styles, "css")[0]?.code ?? "").matchAll(/@import "(@tensquads\/ui\/[^"]+)";/g)];
	const portraits = styles.match(/^\*\*Portraits:\*\*.*$/m)?.[0];
	const copyIt = section(template.readme, "Copy it");
	const templateStyles = fences(copyIt, "css")
		.flatMap(({ code }) => [...code.matchAll(/@import "(\.[^"]+)";/g)])
		.map(([, path]) => fromTemplate(path))
		.filter((path) => closure.has(path.split("/")[0]));
	const imports = [
		...libraryStyles.map(([, path]) => path),
		...new Set(templateStyles.map((path) => specifier(path))),
	].map((path) => `import "${path}";`);

	const lines = ["", `1. Styles. Add these lines to ${entry.styles}, in this order:`, "", ...imports];
	const starter = await starterNote(cwd);
	if (starter) lines.push("", starter);
	if (portraits) lines.push("", `2. ${portraits.replace(/\*\*|`/g, "")}`);
	const pages = fences(copyIt, "tsx");
	for (const [index, { code, lead }] of pages.entries()) {
		let title = index === 0 ? `3. The page, for ${entry.page}:` : lead.replace(/`/g, "");
		if (index && targetArg) {
			const folder = /^[\w./-]+$/.test(targetArg) ? targetArg : `'${targetArg.replaceAll("'", "'\\''")}'`;
			title = title.replace("add app-shell", (command) => `${command} ${folder}`);
		}
		const rebased = code.replace(/(["'])(\.\.?\/[^"']+)\1/g, (match, quote, path) => {
			const inTemplates = fromTemplate(path);
			return templateExists(inTemplates) ? `${quote}${specifier(inTemplates)}${quote}` : match;
		});
		lines.push("", title, "", rebased);
	}

	const manifest = JSON.parse(await readFile(join(PACKAGE_ROOT, "package.json"), "utf8"));
	const extra = new Set();
	for (const { sources } of closure.values()) {
		for (const source of sources) {
			for (const [, name] of source.matchAll(/\bfrom\s*["'](@ui-sdk\/[^/"']+)/g)) extra.add(name);
		}
	}
	if (extra.size > 0) {
		const packages = [...extra].sort().map((name) => `${name}@${manifest.dependencies[name]}`);
		lines.push("", `Also install: npm install ${packages.join(" ")}`);
	}
	lines.push(
		"",
		'Arabic: set lang="ar" dir="rtl" on <html> and change every locale prop or constant from "en" to "ar".',
		"Component pages: npx tensquads-ui docs <Component>",
	);
	return lines;
}

// Only rewrite quoted paths that name a file of a template.
function templateExists(path) {
	const full = join(PACKAGE_ROOT, "templates", path);
	return ["", ".tsx", ".ts"].some((extension) => existsSync(`${full}${extension}`));
}

async function addTemplate({ name, targetArg, force, dryRun, cwd, stdout, stderr }) {
	const templates = await readTemplates();
	const template = templates.get(name);
	if (!template) {
		stderr(`Unknown template "${name}". Did you mean "${closestName(name, [...templates.keys()])}"?`);
		stderr("See all templates: npx tensquads-ui list");
		return 1;
	}
	const closure = await templateClosure(name, templates);
	const target = resolve(cwd, targetArg ?? DEFAULT_TARGET);
	const shown = (path) => toPosix(relative(cwd, path)) || ".";

	const plan = [];
	for (const [folder, { files }] of closure) {
		for (const file of files) {
			const destination = join(target, folder, file);
			const content = await readFile(join(templates.get(folder).dir, file));
			let state = "new";
			try {
				state = content.equals(await readFile(destination)) ? "unchanged" : "changed";
			} catch (error) {
				if (error.code !== "ENOENT") throw new Error(`Cannot write ${shown(destination)}: ${error.message}`);
			}
			plan.push({ destination, content, state });
		}
	}

	const changed = plan.filter((file) => file.state === "changed");
	if (changed.length > 0 && !force && !dryRun) {
		stderr("Nothing was written. These files exist and are different from the template:");
		for (const file of changed) stderr(`  ${shown(file.destination)}`);
		stderr("Move them or choose another folder. To replace them, run the command again with --force.");
		return 1;
	}

	const writes = plan.filter((file) => file.state !== "unchanged");
	if (!dryRun) {
		for (const file of writes) {
			await mkdir(dirname(file.destination), { recursive: true });
			await writeFile(file.destination, file.content, { flag: force ? "w" : "wx" });
		}
	}

	const folders = [...closure.keys()].map((folder) => `${shown(join(target, folder))}/`);
	stdout(
		dryRun
			? `Dry run. Nothing was written. add ${name} uses ${folders.join(" and ")}:`
			: `Added ${name}: ${writes.length} files written to ${folders.join(" and ")}.`,
	);
	// Images would fill the screen with names that nobody has to read, so they print as one count for each folder.
	const images = new Map();
	for (const file of plan) {
		if (IMAGE_FILE.test(file.destination) && file.state !== "changed") {
			const folder = `${shown(dirname(file.destination))}/`;
			const key = `${folder} (${file.state})`;
			images.set(key, (images.get(key) ?? 0) + 1);
			continue;
		}
		const state = file.state === "changed" && !force ? "changed, needs --force" : file.state;
		stdout(`  ${shown(file.destination)} (${state})`);
	}
	for (const [key, count] of images) stdout(`  ${count} images in ${key}`);
	for (const line of await nextSteps({ template, closure, cwd, target, targetArg })) stdout(line);
	return 0;
}

async function componentPages() {
	const react = join(PACKAGE_ROOT, "packages/ui/src/react");
	const pages = new Map();
	async function register(name, path) {
		const content = (await readFile(path, "utf8")).trimEnd();
		const heading = content.split(/\r?\n/, 1)[0].replace(/^# /, "");
		pages.set(name, content);
		pages.set(heading, content);
	}
	for (const entry of await readdir(react, { withFileTypes: true })) {
		const page = join(react, entry.name, `${entry.name}.md`);
		if (entry.isDirectory() && existsSync(page)) await register(entry.name, page);
	}
	await register("Icon", join(PACKAGE_ROOT, "packages/ui/src/icons", "Icon.md"));
	return pages;
}

async function printDocs({ name, stdout, stderr }) {
	if (name === undefined) {
		stdout((await readFile(join(PACKAGE_ROOT, "llms.txt"), "utf8")).trimEnd());
		stdout("\nPrint one page: npx tensquads-ui docs <Component>");
		return 0;
	}
	const pages = await componentPages();
	const wanted = [...pages.keys()].find((page) => page.toLowerCase() === name.toLowerCase());
	if (!wanted) {
		stderr(`Unknown component "${name}". Did you mean "${closestName(name, [...pages.keys()])}"?`);
		stderr("See all components: npx tensquads-ui docs");
		return 1;
	}
	stdout(pages.get(wanted));
	return 0;
}

async function listTemplates({ json, stdout }) {
	const templates = await readTemplates();
	const rows = [];
	for (const { name, title, description } of templates.values()) {
		const closure = await templateClosure(name, templates);
		rows.push({ name, title, description, requires: [...closure.keys()].filter((folder) => folder !== name) });
	}
	if (json) {
		stdout(JSON.stringify(rows, null, 2));
		return 0;
	}
	const width = Math.max(...rows.map(({ name }) => name.length)) + 2;
	for (const { name, description } of rows) stdout(`${name.padEnd(width)}${description}`);
	stdout("\nAdd one: npx tensquads-ui add <template>");
	return 0;
}

export async function runCli(
	argv,
	{ stdout = console.log, stderr = console.error, sourceDir, cwd = process.cwd() } = {},
) {
	if (argv.includes("--help") || argv.includes("-h") || argv[0] === "help") {
		stdout(HELP);
		return 0;
	}
	const [command, ...rest] = argv;
	if (!command) {
		stderr(HELP);
		return 1;
	}
	if (!COMMANDS.includes(command)) {
		stderr(`Unknown command "${command}". Did you mean "${closestName(command, COMMANDS)}"?`);
		stderr("See all commands: npx tensquads-ui --help");
		return 1;
	}
	const flags = rest.filter((argument) => argument.startsWith("-"));
	const args = rest.filter((argument) => !argument.startsWith("-"));
	const unknown = flags.find((flag) => !FLAGS[command].includes(flag));
	const [min, max] = { list: [0, 0], add: [1, 2], docs: [0, 1], "copy-portraits": [1, 1] }[command];
	if (unknown || args.includes("") || args.length < min || args.length > max) {
		const usage = HELP.split("\n").find((line) => line.trimStart().startsWith(command));
		if (unknown) stderr(`Unknown option "${unknown}" for ${command}.`);
		stderr(`Usage: tensquads-ui ${usage.trim().split(/\s{2,}/)[0]}`);
		return 1;
	}
	try {
		if (command === "list") return await listTemplates({ json: flags.includes("--json"), stdout });
		if (command === "docs") return await printDocs({ name: args[0], stdout, stderr });
		if (command === "add") {
			return await addTemplate({
				name: args[0],
				targetArg: args[1],
				force: flags.includes("--force"),
				dryRun: flags.includes("--dry-run"),
				cwd,
				stdout,
				stderr,
			});
		}
		const result = await copyPortraits(resolve(cwd, args[0]), sourceDir ? { sourceDir } : undefined);
		const baseUrl = suggestBaseUrl(args[0]);
		const instruction =
			baseUrl === null
				? "Serve this folder and pass its URL to <SquadmatePortraits baseUrl=…>."
				: `Pass baseUrl="${baseUrl}" to <SquadmatePortraits>.`;
		stdout(`Copied ${result.count} portrait files to ${result.targetDir}. ${instruction}`);
		return 0;
	} catch (error) {
		stderr(error instanceof Error ? error.message : String(error));
		return 1;
	}
}

const isEntrypoint = (() => {
	if (!process.argv[1]) return false;
	try {
		return pathToFileURL(realpathSync(process.argv[1])).href === import.meta.url;
	} catch {
		return false;
	}
})();

if (isEntrypoint) {
	process.exitCode = await runCli(process.argv.slice(2));
}
