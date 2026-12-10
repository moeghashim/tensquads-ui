import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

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
	const module = ts.createSourceFile("module.js", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
	const jsxFunctions = new Set();
	for (const statement of module.statements) {
		if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
		if (!/^react\/jsx(?:-dev)?-runtime$/.test(statement.moduleSpecifier.text)) continue;
		const bindings = statement.importClause?.namedBindings;
		if (!bindings || !ts.isNamedImports(bindings)) continue;
		for (const binding of bindings.elements) {
			if (["jsx", "jsxs", "jsxDEV"].includes((binding.propertyName ?? binding.name).text)) {
				jsxFunctions.add(binding.name.text);
			}
		}
	}
	const found = new Set();
	function findInlineFunction(node) {
		return ts.isArrowFunction(node) || ts.isFunctionExpression(node) || ts.forEachChild(node, findInlineFunction);
	}
	function visit(node) {
		if (ts.isCallExpression(node)) {
			const callee = node.expression;
			const name = ts.isIdentifier(callee)
				? callee.text
				: ts.isPropertyAccessExpression(callee)
					? callee.name.text
					: "";
			if (/^use[A-Z]\w*$/.test(name) || name === "createContext") found.add(name);
			const props = node.arguments[1];
			if (ts.isIdentifier(callee) && jsxFunctions.has(name) && props && ts.isObjectLiteralExpression(props)) {
				for (const prop of props.properties) {
					if (!ts.isPropertyAssignment(prop)) continue;
					const key = prop.name;
					if (
						(ts.isIdentifier(key) || ts.isStringLiteral(key)) &&
						/^on[A-Z]\w*$/.test(key.text) &&
						findInlineFunction(prop.initializer)
					) {
						found.add(key.text);
					}
				}
			}
		}
		ts.forEachChild(node, visit);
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
