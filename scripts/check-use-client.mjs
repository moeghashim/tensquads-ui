import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const CLIENT_APIS = [
	"useState",
	"useEffect",
	"useLayoutEffect",
	"useRef",
	"useContext",
	"createContext",
	"useSyncExternalStore",
];

const CLIENT_API_RE = new RegExp(`\\b(${CLIENT_APIS.join("|")})\\b`, "g");
const DIRECTIVE_RE = /^(?:\s*(?:\/\/[^\n]*\n|\/\*[\s\S]*?\*\/))*\s*["']use client["']\s*(?:;|\r?\n|$)/;

function stripCommentsAndStrings(source) {
	return source
		.replace(/\/\*[\s\S]*?\*\//g, " ")
		.replace(/\/\/[^\n]*/g, " ")
		.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`/g, '""');
}

function walkJsFiles(dir) {
	const out = [];
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const full = join(dir, entry.name);
		if (entry.isDirectory()) {
			out.push(...walkJsFiles(full));
		} else if (entry.isFile() && (entry.name.endsWith(".js") || entry.name.endsWith(".mjs"))) {
			out.push(full);
		}
	}
	return out.sort();
}

export function hasUseClientDirective(source) {
	return DIRECTIVE_RE.test(source);
}

export function findClientApiUsage(source) {
	const code = stripCommentsAndStrings(source);
	const found = new Set();
	for (const match of code.matchAll(CLIENT_API_RE)) {
		found.add(match[1]);
	}
	return [...found].sort();
}

export function checkUseClient(distDir) {
	const resolvedDir = resolve(distDir);
	if (!existsSync(resolvedDir)) {
		throw new Error(`Build output directory not found: ${resolvedDir}. Run "pnpm run build" first.`);
	}
	const files = walkJsFiles(resolvedDir);
	const violations = [];
	for (const file of files) {
		const source = readFileSync(file, "utf8");
		if (hasUseClientDirective(source)) continue;
		const apis = findClientApiUsage(source);
		if (apis.length > 0) {
			violations.push({
				file: relative(resolvedDir, file).split("\\").join("/"),
				apis,
			});
		}
	}
	return { checked: files.length, violations };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
	const root = fileURLToPath(new URL("../", import.meta.url));
	const distDir = join(root, "packages/ui/dist");
	const result = checkUseClient(distDir);
	if (result.violations.length > 0) {
		console.error('Missing "use client" directive in built modules that use React client APIs:');
		for (const violation of result.violations) {
			console.error(`  packages/ui/dist/${violation.file} (${violation.apis.join(", ")})`);
		}
		process.exitCode = 1;
	} else {
		console.log(`Checked ${result.checked} dist modules; all client hook/context modules carry "use client".`);
	}
}
