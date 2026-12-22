import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import webpack from "webpack";

const DIRECTIVE_RE = /^(?:\s*(?:\/\/[^\n]*\n|\/\*[\s\S]*?\*\/))*\s*["']use client["']\s*(?:;|\r?\n|$)/;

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

export function parseModule(source) {
	const parser = new webpack.javascript.JavascriptParser("module");
	let module;
	parser.hooks.program.tap("check-use-client", (program) => {
		module = program;
		return true;
	});
	parser.parse(source, {});
	return module;
}

export function findClientApiUsage(source) {
	const module = parseModule(source);
	const jsxFunctions = new Set();
	for (const statement of module.body) {
		if (statement.type !== "ImportDeclaration") continue;
		if (!/^react\/jsx(?:-dev)?-runtime$/.test(statement.source.value)) continue;
		for (const binding of statement.specifiers) {
			if (binding.type === "ImportSpecifier" && ["jsx", "jsxs", "jsxDEV"].includes(binding.imported.name)) {
				jsxFunctions.add(binding.local.name);
			}
		}
	}
	const found = new Set();
	function children(node) {
		const values = [];
		// Webpack exposes lazy child nodes through inherited enumerable getters.
		for (const key in node) values.push(node[key]);
		return values.flat().filter((value) => value && typeof value.type === "string");
	}
	function findInlineFunction(node) {
		return (
			node.type === "ArrowFunctionExpression" ||
			node.type === "FunctionExpression" ||
			children(node).some(findInlineFunction)
		);
	}
	function visit(node) {
		if (node.type === "CallExpression") {
			const callee = node.callee;
			const name =
				callee.type === "Identifier"
					? callee.name
					: callee.type === "MemberExpression" && !callee.computed
						? callee.property.name
						: "";
			if (/^use[A-Z]\w*$/.test(name) || name === "createContext") found.add(name);
			const props = node.arguments[1];
			if (callee.type === "Identifier" && jsxFunctions.has(name) && props?.type === "ObjectExpression") {
				for (const prop of props.properties) {
					if (prop.type !== "Property" || prop.computed) continue;
					const key = prop.key.type === "Identifier" ? prop.key.name : prop.key.value;
					if (/^on[A-Z]\w*$/.test(key) && findInlineFunction(prop.value)) found.add(key);
				}
			}
		}
		for (const child of children(node)) visit(child);
	}
	visit(module);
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

// What a server component loads from each entry: it stops at a "use client" module.
function serverGraph(entries) {
	const seen = new Set();
	const queue = [...entries];
	for (const file of queue) {
		if (seen.has(file)) continue;
		seen.add(file);
		const source = readFileSync(file, "utf8");
		if (hasUseClientDirective(source)) continue;
		for (const statement of parseModule(source).body) {
			if (statement.source?.value.startsWith(".")) queue.push(resolve(dirname(file), statement.source.value));
		}
	}
	return [...seen].sort();
}

export function checkUseClient(distDir, entries) {
	const resolvedDir = resolve(distDir);
	if (!existsSync(resolvedDir)) {
		throw new Error(`Build output directory not found: ${resolvedDir}. Run "pnpm run build" first.`);
	}
	const built = walkJsFiles(resolvedDir);
	if (built.length === 0) {
		throw new Error(
			`No built .js modules found in ${resolvedDir}. Run "pnpm run build" first so check:use-client has built output to inspect.`,
		);
	}
	const name = (file) => relative(resolvedDir, file).split("\\").join("/");
	const files = entries ? serverGraph(entries.map((entry) => resolve(entry))) : built;
	const violations = [];
	for (const file of files) {
		const source = readFileSync(file, "utf8");
		if (hasUseClientDirective(source)) continue;
		const apis = findClientApiUsage(source);
		if (apis.length > 0) violations.push({ file: name(file), apis });
	}
	// Outside react-server a directive only makes other bundlers warn.
	const stray = entries
		? built.filter(
				(file) => !name(file).startsWith("react-server/") && hasUseClientDirective(readFileSync(file, "utf8")),
			)
		: [];
	return { checked: files.length, violations, ...(entries && { stray: stray.map(name) }) };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
	const root = fileURLToPath(new URL("../", import.meta.url));
	const distDir = join(root, "packages/ui/dist");
	const srcDir = join(root, "packages/ui/src");
	const { exports } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
	const entries = Object.values(exports)
		.map((target) => target["react-server"] ?? target.import)
		.filter((target) => target?.endsWith(".js"))
		.map((target) => join(root, target));
	const result = checkUseClient(distDir, entries);
	if (result.violations.length > 0) {
		console.error(formatUseClientFailure(result.violations, srcDir));
		process.exitCode = 1;
	}
	if (result.stray.length > 0) {
		console.error(`"use client" belongs only under packages/ui/dist/react-server:\n  ${result.stray.join("\n  ")}`);
		process.exitCode = 1;
	}
	if (!process.exitCode) {
		console.log(
			`Checked ${result.checked} modules that a server component loads; client APIs stay behind "use client".`,
		);
	}
}
