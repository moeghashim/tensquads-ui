import { readdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const namedColors = new Set(
	`
	 aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood
	 cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray
	 darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen
	 darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue
	 firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew
	 hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan
	 lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray
	 lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid
	 mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream
	 mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise
	 palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown
	 salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan
	 teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen
`
		.trim()
		.split(/\s+/),
);

export function stripCommentsAndStrings(css) {
	return css.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/g, " ");
}

export function findRawColors(css) {
	const source = stripCommentsAndStrings(css);
	const violations = [];
	for (const declaration of source.matchAll(/(?:^|[;{}])\s*([\w-]+)\s*:\s*([^;{}]*)/gm)) {
		const [, property, value] = declaration;
		if (/#[\da-f]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color)\s*\(/i.test(value)) {
			violations.push(`${property}: ${value.trim()}`);
			continue;
		}
		const identifiers =
			value
				.replace(/var\(\s*--[\w-]+/gi, "var(")
				.toLowerCase()
				.match(/[a-z][a-z-]*/g) ?? [];
		if (identifiers.some((name) => namedColors.has(name))) {
			violations.push(`${property}: ${value.trim()}`);
		}
	}
	return violations;
}

function hasDirectionAncestor(selector) {
	const direction = /:dir\b/i;
	const checksAncestor = (list) =>
		list.split(",").some((branch) => {
			const compounds = branch.trim().split(/[\s>+~]+/);
			return compounds.slice(0, -1).some((part) => direction.test(part));
		});

	let list = selector.replace(/\[[^\]]*\]/g, "[]");
	while (direction.test(list)) {
		const group = /\(([^()]*)\)/.exec(list);
		if (!group) return checksAncestor(list);
		if (checksAncestor(group[1])) return true;
		list = list.replace(group[0], direction.test(group[1]) ? ":dir" : "");
	}
	return false;
}

const directionFile = resolve(import.meta.dirname, "../packages/ui/src/styles/direction.css");

function setsDirection(selector, block) {
	const scoped = /^@scope \(\[dir="auto" i\]:dir\((ltr|rtl)\)\)$/.test(selector);
	if (scoped) {
		const scope = /^\{\s*:scope\s*(\{[^{}]*\})\s*\}/.exec(block);
		if (!scope) return false;
		block = scope[1];
	} else if (
		selector !== ':root, [dir="ltr" i]' &&
		selector !== '[dir="rtl" i]' &&
		!/^:where\(\[dir="auto" i\]\):dir\((ltr|rtl)\)$/.test(selector)
	) {
		return false;
	}
	return /^\{\s*(?:--ts-(?:dir|mirror|mirror-ltr|mirror-scale)\s*:[^;{}]+;\s*)+\}/.test(block);
}

function selectors(css, path) {
	const source = css.replace(/\/\*[\s\S]*?\*\//g, "");
	const result = [];
	for (const match of source.matchAll(/(?:^|[{};])([^{};]+)(?=\{)/g)) {
		const selector = match[1].trim().replace(/\s+/g, " ");
		if (path === directionFile && setsDirection(selector, source.slice(match.index + match[0].length))) continue;
		result.push(selector);
	}
	return result;
}

export function findDirectionSelectors(css, path) {
	const attribute = /\[\s*dir\s*(?:\]|[~|^$*]?=)/i;
	return selectors(css, path).filter((selector) => attribute.test(selector) || hasDirectionAncestor(selector));
}

/**
 * A rule of the library, a template or the gallery must not pick a side with `:dir()`: an app's CSS build can rewrite it into a list of languages.
 * `direction.css` is the one file that reads the direction, and other rules use its values.
 */
export function findDirRules(css, path) {
	return selectors(css, path).filter((selector) => /:(?:-moz-)?dir\s*\(/i.test(selector));
}

export async function checkDirectory(directory, find = findRawColors) {
	const entries = await readdir(directory, { withFileTypes: true });
	const failures = [];
	for (const entry of entries) {
		const path = join(directory, entry.name);
		if (entry.isDirectory()) failures.push(...(await checkDirectory(path, find)));
		else if (entry.isFile() && entry.name.endsWith(".css")) {
			const violations = find(await readFile(path, "utf8"), path);
			for (const violation of violations) failures.push(`${path}: ${violation}`);
		}
	}
	return failures;
}

async function run() {
	const stylesDirectory = fileURLToPath(new URL("../packages/ui/src/styles/", import.meta.url));
	const templatesDirectory = fileURLToPath(new URL("../templates/", import.meta.url));
	const galleryDirectory = fileURLToPath(new URL("../apps/preview/src/styles/", import.meta.url));
	const failures = await checkDirectory(stylesDirectory);
	if (failures.length) {
		console.error("Raw color literals found in UI styles. Use Agent-UI color tokens instead:");
		for (const failure of failures) console.error(`- ${failure}`);
		process.exitCode = 1;
	} else {
		console.log("UI styles use no raw color literals.");
	}
	const directionFailures = [
		...(await checkDirectory(stylesDirectory, findDirectionSelectors)),
		...(await checkDirectory(templatesDirectory, findDirectionSelectors)),
		...(await checkDirectory(galleryDirectory, findDirectionSelectors)),
	];
	if (directionFailures.length) {
		console.error(
			"Ancestor direction selectors found. Use logical properties or var(--ts-dir) and var(--ts-mirror) from direction.css.",
		);
		for (const failure of directionFailures) console.error(`- ${failure}`);
		process.exitCode = 1;
	} else {
		console.log("Styles use no ancestor direction selectors.");
	}
	const previewSource = fileURLToPath(new URL("../apps/preview/src/", import.meta.url));
	const dirFailures = [
		...(await checkDirectory(stylesDirectory, findDirRules)),
		...(await checkDirectory(templatesDirectory, findDirRules)),
		...(await checkDirectory(previewSource, findDirRules)),
	];
	if (dirFailures.length) {
		console.error(":dir() found in styles. Use var(--ts-dir) or var(--ts-mirror) from direction.css:");
		for (const failure of dirFailures) console.error(`- ${failure}`);
		process.exitCode = 1;
	} else {
		console.log("Library, template and gallery styles pick no side with :dir().");
	}
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) await run();
