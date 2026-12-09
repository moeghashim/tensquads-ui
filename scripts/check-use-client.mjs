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

export function resolveSourceFile(distRelPath, srcDir) {
	const stem = distRelPath.replace(/\.(?:m?js)$/, "");
	for (const ext of [".tsx", ".ts", ".jsx", ".js", ".mjs"]) {
		const candidate = join(srcDir, `${stem}${ext}`);
		if (existsSync(candidate)) {
			return `packages/ui/src/${stem}${ext}`;
		}
	}
	return null;
}

export function formatUseClientFailure(violations, srcDir) {
	const lines = ['Missing "use client" directive in built modules that use React client APIs:'];
	for (const violation of violations) {
		const sourceFile = resolveSourceFile(violation.file, srcDir);
		const fixTarget = sourceFile ?? `the source file for packages/ui/dist/${violation.file}`;
		const sourceLabel = sourceFile ? ` -> ${sourceFile}` : "";
		lines.push(
			`  packages/ui/dist/${violation.file} (${violation.apis.join(", ")})${sourceLabel}: add "use client"; as the first line of ${fixTarget}`,
		);
	}
	return lines.join("\n");
}

export function checkUseClient(distDir) {
	const resolvedDir = resolve(distDir);
	if (!existsSync(resolvedDir)) {
		throw new Error(`Build output directory not found: ${resolvedDir}. Run "pnpm run build" first.`);
	}
	const files = walkJsFiles(resolvedDir);
	if (files.length === 0) {
		throw new Error(
			`No built .js modules found in ${resolvedDir}. Run "pnpm run build" first so check:use-client has built output to inspect.`,
		);
	}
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
	const srcDir = join(root, "packages/ui/src");
	const result = checkUseClient(distDir);
	if (result.violations.length > 0) {
		console.error(formatUseClientFailure(result.violations, srcDir));
		process.exitCode = 1;
	} else {
		console.log(`Checked ${result.checked} dist modules; all client hook/context modules carry "use client".`);
	}
}
