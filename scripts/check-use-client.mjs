import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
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

export function findClientApiUsage(source) {
	const parser = new webpack.javascript.JavascriptParser("module");
	let module;
	parser.hooks.program.tap("check-use-client", (program) => {
		module = program;
		return true;
	});
	parser.parse(source, {});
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
		console.log(`Checked ${result.checked} dist modules; all client hook/context/event modules carry "use client".`);
	}
}
