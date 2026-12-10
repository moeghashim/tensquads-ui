import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { computeMedian, discoverSpecFiles, loadDurations } from "./e2e-shards.mjs";

const DEFAULT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SMOKE_SLICE_RE = /^e2e\/locale-theme-smoke-\d+\.spec\.ts$/;
const SMOKE_RUNNER_SPEC = "e2e/locale-theme-smoke-1.spec.ts";
const OPENUI_FIXTURES_SPEC = "e2e/openui/fixtures.spec.ts";
const CRAWL_SPECS = new Set([
	"e2e/agent-docs.spec.ts",
	"e2e/markdown-headings.spec.ts",
	"e2e/component-docs.spec.ts",
	"e2e/page-width.spec.ts",
	"e2e/preview.spec.ts",
	"e2e/templates.spec.ts",
]);
const COMPONENTS_ROUTE_FILE = "apps/preview/src/routes/components.$name.tsx";
const TEMPLATES_ROUTE_FILE = "apps/preview/src/routes/templates.$name.tsx";
const CATALOG_PREVIEW_FILE = "apps/preview/src/components/catalog-preview.tsx";
const REACT_BARREL_FILE = "packages/ui/src/react/index.ts";
const COMPONENT_FIXTURE_RE = /^packages\/ui\/src\/react\/([^/]+)\/[^/]+\.fixture\.[^/]+\.txt$/;
const COMPONENT_OPENUI_RE = /^packages\/ui\/src\/react\/([^/]+)\/[^/]+\.openui(?:\.schema)?\.ts$/;
const MAX_SHARDS = 4;
const TARGET_SHARD_SECONDS = 45;

function compareStrings(a, b) {
	if (a < b) return -1;
	if (a > b) return 1;
	return 0;
}

function normalizePath(filePath) {
	return filePath.trim().split("\\").join("/").replace(/^\.\//, "");
}

function walkFiles(rootDir, relDir, predicate) {
	const start = resolve(rootDir, relDir);
	if (!existsSync(start)) return [];
	const out = [];

	function visit(dir) {
		for (const entry of readdirSync(dir, { withFileTypes: true })) {
			if (entry.name === "node_modules" || entry.name === "dist" || entry.name === ".git") continue;
			const full = join(dir, entry.name);
			if (entry.isDirectory()) {
				visit(full);
			} else if (entry.isFile()) {
				const rel = relative(rootDir, full).split("\\").join("/");
				if (predicate(rel)) out.push(rel);
			}
		}
	}

	visit(start);
	out.sort(compareStrings);
	return out;
}

function isUnitTestFile(file) {
	return /\.(test|spec)\.(ts|tsx|js|mjs|cjs)$/.test(file) && !file.startsWith("e2e/");
}

function isNoneFile(file) {
	if (isUnitTestFile(file)) return true;
	if (
		file === "README.md" ||
		file === "PLAN.md" ||
		file === "AGENTS.md" ||
		file === "CLAUDE.md" ||
		file === "apps/preview/PRODUCT.md" ||
		file === ".no-mistakes.yaml" ||
		file === ".gitignore" ||
		file === "biome.json" ||
		file === "vitest.config.ts" ||
		file === "apps/preview/vitest.config.ts"
	) {
		return true;
	}
	if (
		file.startsWith("dev/") ||
		file.startsWith(".agents/") ||
		file.startsWith(".claude/") ||
		file.startsWith("apps/preview/.impeccable/")
	) {
		return true;
	}
	return false;
}

const SHARED_CORE_EXACT = new Set([
	"package.json",
	"pnpm-lock.yaml",
	"pnpm-workspace.yaml",
	"playwright.config.ts",
	"tsconfig.json",
	"tsconfig.build.json",
	"mise.toml",
	"e2e/durations.json",
	"apps/preview/package.json",
	"apps/preview/tsconfig.json",
	"apps/preview/vite.config.ts",
	"apps/preview/wrangler.jsonc",
	REACT_BARREL_FILE,
	"apps/preview/src/routes/__root.tsx",
	COMPONENTS_ROUTE_FILE,
	TEMPLATES_ROUTE_FILE,
	"apps/preview/src/router.tsx",
	"apps/preview/src/routeTree.gen.ts",
	"apps/preview/src/client.tsx",
	"apps/preview/src/ssr.tsx",
	"apps/preview/src/state.ts",
	"apps/preview/src/markdown-path.ts",
	"apps/preview/src/catalog.ts",
	"apps/preview/src/catalog-groups.ts",
	"apps/preview/src/credits.ts",
	"apps/preview/src/styles.css",
	"apps/preview/src/styles/design-system.css",
	"apps/preview/src/components/site-shell.tsx",
	"apps/preview/src/components/site-theme.ts",
	"apps/preview/src/components/site-page-commands.ts",
	"apps/preview/src/components/copy-code-button.tsx",
	"apps/preview/src/components/use-markdown-href.ts",
]);

const SHARED_CORE_PREFIXES = [
	".github/workflows/",
	"e2e/helpers/",
	"e2e/fixtures/",
	"design/",
	"packages/ui/src/tokens/",
	"packages/ui/src/styles/",
	"packages/ui/src/fonts/",
	"packages/ui/src/icons/",
	"packages/ui/src/openui/",
	"packages/ui/src/schemas/",
	"packages/ui/src/squadmates/",
	"apps/preview/scripts/",
	"apps/preview/src/copy/",
	"apps/preview/src/components/docs/",
	"apps/preview/src/fixtures/",
];

function isSharedCoreFile(file) {
	if (SHARED_CORE_EXACT.has(file)) return true;
	for (const prefix of SHARED_CORE_PREFIXES) {
		if (file.startsWith(prefix)) return true;
	}
	if (/^scripts\/e2e-.*\.mjs$/.test(file)) return true;
	if (/^scripts\/(build|sync-design)/.test(file)) return true;
	if (/^packages\/ui\/src\/fonts/.test(file)) return true;
	if (/^packages\/ui\/src\/[^/]+$/.test(file)) return true;
	if (/^apps\/preview\/src\/entry-/.test(file)) return true;
	if (SMOKE_SLICE_RE.test(file)) return true;
	return false;
}

function componentNameFromDir(dirName) {
	if (dirName === "internal") return null;
	return dirName === "OwnerMessage" ? "OwnerMessageView" : dirName;
}

function discoverComponents(rootDir) {
	const reactDir = resolve(rootDir, "packages/ui/src/react");
	const dirToName = new Map();
	const nameToDir = new Map();
	const openUIComponents = new Set();
	const openUINameToComponent = new Map();
	const componentToOpenUIName = new Map();

	if (!existsSync(reactDir)) {
		return { dirToName, nameToDir, openUIComponents, openUINameToComponent, componentToOpenUIName };
	}

	for (const entry of readdirSync(reactDir, { withFileTypes: true })) {
		if (!entry.isDirectory()) continue;
		const dirName = entry.name;
		const name = componentNameFromDir(dirName);
		if (!name) continue;
		dirToName.set(dirName, name);
		nameToDir.set(name, dirName);
		const openuiPath = join(reactDir, dirName, `${dirName}.openui.ts`);
		if (existsSync(openuiPath)) {
			const src = readFileSync(openuiPath, "utf8");
			const nameMatch = /defineComponent\(\s*\{[\s\S]*?\bname:\s*["']([^"']+)["']/.exec(src);
			const openUIName = nameMatch ? nameMatch[1] : name;
			openUIComponents.add(openUIName);
			openUINameToComponent.set(openUIName, name);
			componentToOpenUIName.set(name, openUIName);
		}
	}

	return { dirToName, nameToDir, openUIComponents, openUINameToComponent, componentToOpenUIName };
}

function parseConstStringArray(source, constName) {
	const re = new RegExp(`export\\s+const\\s+${constName}\\s*=\\s*\\[([\\s\\S]*?)\\]`);
	const match = re.exec(source);
	if (!match) return [];
	return Array.from(match[1].matchAll(/["']([^"']+)["']/g), (m) => m[1]);
}

function discoverRouteCatalog(rootDir, nameToDir) {
	const routesDir = resolve(rootDir, "apps/preview/src/routes");
	const staticRoutes = [];
	const dynamicRoutes = new Map();

	if (existsSync(routesDir)) {
		for (const file of readdirSync(routesDir).sort(compareStrings)) {
			if (!file.endsWith(".tsx") || file === "__root.tsx" || file.startsWith("-")) continue;
			if (!file.includes("$")) {
				const stem = file.replace(/\.tsx$/, "");
				const route = stem === "index" ? "/" : `/${stem.replace(/\.index$/, "").replaceAll(".", "/")}`;
				staticRoutes.push(route);
			}
		}
	}

	// Components
	const componentRoutes = [...nameToDir.keys()].sort(compareStrings).map((name) => `/components/${name}`);
	dynamicRoutes.set("components.$name.tsx", componentRoutes);

	// Templates served at /templates/$name (defined in template-catalog.ts; /nodes and /workflows have their own routes)
	const templateCatalogPath = resolve(rootDir, "apps/preview/src/template-catalog.ts");
	let templateSlugs = [];
	if (existsSync(templateCatalogPath)) {
		const catalogSource = readFileSync(templateCatalogPath, "utf8");
		const start = catalogSource.indexOf("export const templates = {");
		const end = start >= 0 ? catalogSource.indexOf("export const templateNames", start) : -1;
		if (start >= 0 && end > start) {
			templateSlugs = Array.from(
				catalogSource.slice(start, end).matchAll(/^\t(?:"([a-z0-9-]+)"|([a-z0-9-]+)):\s*\{/gm),
				(m) => m[1] ?? m[2],
			).sort(compareStrings);
		}
	}
	dynamicRoutes.set(
		"templates.$name.tsx",
		templateSlugs.map((slug) => `/templates/${slug}`),
	);

	// Nodes workflows
	const demoWorkflowsPath = resolve(rootDir, "templates/workflow-builder/demo-workflows.ts");
	const workflowIds = existsSync(demoWorkflowsPath)
		? parseConstStringArray(readFileSync(demoWorkflowsPath, "utf8"), "workflowIds")
		: [];
	dynamicRoutes.set(
		"nodes.$id.tsx",
		workflowIds.map((id) => `/nodes/${id}`),
	);

	// Foundations & reference
	const referencePath = resolve(rootDir, "apps/preview/src/reference.ts");
	let foundationNames = [];
	let pageDesignIds = [];
	if (existsSync(referencePath)) {
		const refSource = readFileSync(referencePath, "utf8");
		foundationNames = parseConstStringArray(refSource, "foundationNames");
		const pageBlock = /export\s+const\s+pageDesigns\s*=\s*\[([\s\S]*?)\]\s*as\s*const/.exec(refSource);
		if (pageBlock) {
			pageDesignIds = Array.from(pageBlock[1].matchAll(/\bid:\s*["']([^"']+)["']/g), (m) => m[1]);
		}
	}
	dynamicRoutes.set(
		"foundations.$name.tsx",
		foundationNames.map((name) => `/foundations/${name}`),
	);
	dynamicRoutes.set(
		"reference.pages.$id.tsx",
		pageDesignIds.map((id) => `/reference/pages/${id}`),
	);

	const canvasPath = resolve(rootDir, "design/screens/canvas.json");
	const exclusionsPath = resolve(rootDir, "apps/preview/src/reference-exclusions.ts");
	let archivedScreenFile = null;
	if (existsSync(exclusionsPath)) {
		const exSource = readFileSync(exclusionsPath, "utf8");
		const m = /screenFile:\s*["']([^"']+)["']/.exec(exSource);
		if (m) archivedScreenFile = m[1];
	}
	const screenIds = [];
	if (existsSync(canvasPath)) {
		const canvas = JSON.parse(readFileSync(canvasPath, "utf8"));
		for (const file of canvas.order ?? []) {
			if (file === archivedScreenFile) continue;
			const id = file
				.replace(".dc.html", "")
				.replace(/([a-z])([A-Z])/g, "$1-$2")
				.toLowerCase();
			screenIds.push(id);
		}
	}
	dynamicRoutes.set(
		"reference.screens.$id.tsx",
		screenIds.map((id) => `/reference/screens/${id}`),
	);

	const allSmokeRoutes = new Set(staticRoutes);
	for (const routes of dynamicRoutes.values()) {
		for (const route of routes) allSmokeRoutes.add(route);
	}

	return { staticRoutes, dynamicRoutes, allSmokeRoutes, templateSlugs };
}

function resolveImportTarget(rootDir, fromFile, rawSpecifier) {
	const specifier = rawSpecifier.split("?")[0];
	if (!specifier.startsWith(".")) return null;
	const base = resolve(rootDir, dirname(fromFile), specifier);
	const stripped = base.replace(/\.(js|jsx|mjs|cjs)$/, "");
	const candidates = [
		base,
		`${base}.ts`,
		`${base}.tsx`,
		`${base}.css`,
		`${stripped}.ts`,
		`${stripped}.tsx`,
		join(base, "index.ts"),
		join(base, "index.tsx"),
	];
	for (const candidate of candidates) {
		if (existsSync(candidate)) {
			const rel = relative(rootDir, candidate).split("\\").join("/");
			if (!rel.startsWith("..")) return rel;
		}
	}
	return null;
}

function resolveGlobTargets(rootDir, fromFile, rawPattern) {
	const pattern = rawPattern.split("?")[0];
	if (!pattern.startsWith(".")) return [];
	// Only expand preview-local fixture globs (avoid expanding all component fixtures into components.$name.tsx)
	const resolvedPattern = relative(rootDir, resolve(rootDir, dirname(fromFile), pattern))
		.split("\\")
		.join("/");
	if (!resolvedPattern.startsWith("apps/preview/src/fixtures/")) return [];
	const dir = dirname(resolvedPattern);
	const fileGlob = resolvedPattern.slice(dir.length + 1);
	const escaped = fileGlob.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]+");
	const re = new RegExp(`^${escaped}$`);
	return walkFiles(rootDir, dir, (rel) => re.test(rel.slice(dir.length + 1)));
}

function parseReactBarrelExports(rootDir) {
	const barrelPath = resolve(rootDir, REACT_BARREL_FILE);
	const symbolToFile = new Map();
	if (!existsSync(barrelPath)) return symbolToFile;
	const source = readFileSync(barrelPath, "utf8");
	const exportRe = /export\s+(type\s+)?\{([\s\S]*?)\}\s+from\s+["']([^"']+)["']/g;
	for (const match of source.matchAll(exportRe)) {
		const isTypeOnly = Boolean(match[1]);
		if (isTypeOnly) continue;
		const specifiers = match[2];
		const target = resolveImportTarget(rootDir, REACT_BARREL_FILE, match[3]);
		if (!target) continue;
		for (const part of specifiers.split(",")) {
			const cleaned = part.trim();
			if (!cleaned || cleaned.startsWith("type ")) continue;
			const asMatch = /^(\w+)\s+as\s+(\w+)$/.exec(cleaned);
			const exportedName = asMatch ? asMatch[2] : cleaned;
			if (/^\w+$/.test(exportedName)) {
				symbolToFile.set(exportedName, target);
			}
		}
	}
	return symbolToFile;
}

function parseClauseLocalNames(clause) {
	const names = [];
	const brace = /\{([\s\S]*?)\}/.exec(clause);
	if (brace) {
		for (const part of brace[1].split(",")) {
			const cleaned = part.trim();
			if (!cleaned || cleaned.startsWith("type ")) continue;
			const asMatch = /^(\w+)\s+as\s+(\w+)$/.exec(cleaned);
			names.push(asMatch ? asMatch[2] : cleaned);
		}
	}
	const withoutBraces = clause.replace(/\{[\s\S]*?\}/, "").trim();
	for (const token of withoutBraces.split(",")) {
		const t = token.trim();
		if (!t || t.startsWith("type ")) continue;
		const nsMatch = /^\*\s+as\s+(\w+)$/.exec(t);
		if (nsMatch) {
			names.push(nsMatch[1]);
		} else if (/^\w+$/.test(t)) {
			names.push(t);
		}
	}
	return names;
}

function extractImports(rootDir, file, reactBarrelExports) {
	const fullPath = resolve(rootDir, file);
	if (!existsSync(fullPath)) return { targets: [], targetSymbols: new Map() };
	const source = readFileSync(fullPath, "utf8");
	const targets = new Set();
	const targetSymbols = new Map();

	const addTargetSymbol = (target, sym) => {
		targets.add(target);
		if (!sym) return;
		let set = targetSymbols.get(target);
		if (!set) {
			set = new Set();
			targetSymbols.set(target, set);
		}
		set.add(sym);
	};

	if (file.endsWith(".css")) {
		for (const match of source.matchAll(/@import\s+(?:url\()?["']([^"']+)["']\)?/g)) {
			const resolved = resolveImportTarget(rootDir, file, match[1]);
			if (resolved) targets.add(resolved);
		}
		return { targets: [...targets], targetSymbols };
	}

	// Named/default/namespace imports & re-exports
	const stmtRe = /\b(?:import|export)\s+([\s\S]*?)\s+from\s+["']([^"']+)["']/g;
	for (const match of source.matchAll(stmtRe)) {
		const clause = match[1].trim();
		const spec = match[2];
		if (/^type\s/.test(clause) && !clause.includes(",")) continue;
		if (spec === "@tensquads/ui/react") {
			const brace = /\{([\s\S]*?)\}/.exec(clause);
			if (brace) {
				for (const part of brace[1].split(",")) {
					const cleaned = part.trim();
					if (!cleaned || cleaned.startsWith("type ")) continue;
					const asMatch = /^(\w+)\s+as\s+(\w+)$/.exec(cleaned);
					const importedName = asMatch ? asMatch[1] : cleaned;
					const localName = asMatch ? asMatch[2] : cleaned;
					const target = reactBarrelExports.get(importedName);
					if (target) addTargetSymbol(target, localName);
				}
			} else {
				// Namespace or default import from barrel -> conservative barrel target
				targets.add(REACT_BARREL_FILE);
			}
		} else if (spec.startsWith(".")) {
			const resolved = resolveImportTarget(rootDir, file, spec);
			if (resolved) {
				targets.add(resolved);
				for (const localName of parseClauseLocalNames(clause)) {
					addTargetSymbol(resolved, localName);
				}
			}
		}
	}

	// Side-effect imports: import "./foo.css"
	for (const match of source.matchAll(/\bimport\s+["']([^"']+)["']/g)) {
		const resolved = resolveImportTarget(rootDir, file, match[1]);
		if (resolved) targets.add(resolved);
	}

	// Dynamic imports: import("./foo")
	for (const match of source.matchAll(/\bimport\(\s*["']([^"']+)["']\s*\)/g)) {
		const resolved = resolveImportTarget(rootDir, file, match[1]);
		if (resolved) targets.add(resolved);
	}

	// import.meta.glob("../fixtures/...")
	for (const match of source.matchAll(/import\.meta\.glob(?:<[^>]*>)?\(\s*["']([^"']+)["']/g)) {
		for (const globTarget of resolveGlobTargets(rootDir, file, match[1])) {
			targets.add(globTarget);
		}
	}

	// Playwright spec referencing e2e/fixtures/<dir>
	if (file.startsWith("e2e/") && file.endsWith(".spec.ts")) {
		for (const match of source.matchAll(/["']\.\/fixtures\/([^"'/]+)["']/g)) {
			const fixtureFiles = walkFiles(rootDir, `e2e/fixtures/${match[1]}`, (f) => /\.(ts|tsx|css)$/.test(f));
			for (const fixtureFile of fixtureFiles) targets.add(fixtureFile);
		}
	}

	return { targets: [...targets], targetSymbols };
}

function buildImportGraph(rootDir) {
	const reactBarrelExports = parseReactBarrelExports(rootDir);
	const sourceFiles = [
		...walkFiles(rootDir, "packages/ui/src/react", (f) => /\.(ts|tsx|css)$/.test(f) && !isUnitTestFile(f)),
		...walkFiles(rootDir, "apps/preview/src", (f) => /\.(ts|tsx|css)$/.test(f) && !isUnitTestFile(f)),
		...walkFiles(rootDir, "templates", (f) => /\.(ts|tsx|css)$/.test(f) && !isUnitTestFile(f)),
		...walkFiles(rootDir, "e2e", (f) => /\.(ts|tsx|css)$/.test(f)),
	];

	const reverse = new Map();
	const fileTargetSymbols = new Map();

	for (const file of sourceFiles) {
		const { targets, targetSymbols } = extractImports(rootDir, file, reactBarrelExports);
		fileTargetSymbols.set(file, targetSymbols);
		for (const target of targets) {
			let list = reverse.get(target);
			if (!list) {
				list = new Set();
				reverse.set(target, list);
			}
			list.add(file);
		}
	}

	return { reverse, fileTargetSymbols, reactBarrelExports };
}

function extractTopLevelFunctions(source) {
	const functions = new Map();
	const lines = source.split("\n");
	let i = 0;
	while (i < lines.length) {
		const match = /^(?:export\s+)?function\s+(\w+)\s*\(/.exec(lines[i]);
		if (!match) {
			i += 1;
			continue;
		}
		const fnName = match[1];
		const start = i;
		let depth = 0;
		let seenOpen = false;
		while (i < lines.length) {
			const line = lines[i];
			for (let c = 0; c < line.length; c += 1) {
				const ch = line[c];
				if (ch === "{") {
					depth += 1;
					seenOpen = true;
				} else if (ch === "}") {
					depth -= 1;
				}
			}
			i += 1;
			if (seenOpen && depth <= 0) break;
		}
		functions.set(fnName, lines.slice(start, i).join("\n"));
	}
	return functions;
}

function collectIdentifiers(code) {
	const ids = new Set();
	for (const m of code.matchAll(/\b([A-Za-z_$][A-Za-z0-9_$]*)\b/g)) {
		ids.add(m[1]);
	}
	return ids;
}

function extractConditionComponentNames(cond, knownComponentNames) {
	const names = [];
	for (const m of cond.matchAll(/["']([A-Z][A-Za-z0-9]+)["']/g)) {
		if (knownComponentNames.has(m[1])) {
			names.push(m[1]);
		}
	}
	return names;
}

function analyzeComponentsDispatcher(rootDir, knownComponentNames, fileTargetSymbols) {
	const fullPath = resolve(rootDir, COMPONENTS_ROUTE_FILE);
	const symbolToComponents = new Map(); // symbol -> Set<componentName> | "ALL"
	if (!existsSync(fullPath)) return { symbolToComponents };

	const source = readFileSync(fullPath, "utf8");
	const targetSymbols = fileTargetSymbols.get(COMPONENTS_ROUTE_FILE) ?? new Map();
	const allImportedSymbols = new Set();
	for (const syms of targetSymbols.values()) {
		for (const s of syms) allImportedSymbols.add(s);
	}

	const functions = extractTopLevelFunctions(source);

	// For each local helper function, compute transitive set of imported symbols it references
	const fnUsedSymbols = new Map();
	for (const [fnName, body] of functions) {
		const ids = collectIdentifiers(body);
		const directImported = new Set();
		const directHelpers = new Set();
		for (const id of ids) {
			if (allImportedSymbols.has(id)) directImported.add(id);
			if (id !== fnName && functions.has(id)) directHelpers.add(id);
		}
		fnUsedSymbols.set(fnName, { directImported, directHelpers });
	}

	function resolveHelperSymbols(fnName, seen = new Set()) {
		if (seen.has(fnName)) return new Set();
		seen.add(fnName);
		const info = fnUsedSymbols.get(fnName);
		if (!info) return new Set();
		const result = new Set(info.directImported);
		for (const child of info.directHelpers) {
			for (const sym of resolveHelperSymbols(child, seen)) {
				result.add(sym);
			}
		}
		return result;
	}

	const addMapping = (sym, compNames) => {
		if (symbolToComponents.get(sym) === "ALL") return;
		if (compNames === "ALL") {
			symbolToComponents.set(sym, "ALL");
			return;
		}
		let set = symbolToComponents.get(sym);
		if (!set) {
			set = new Set();
			symbolToComponents.set(sym, set);
		}
		for (const c of compNames) set.add(c);
	};

	// Parse ComponentExample() branches: each top-level `if (...)` inside ComponentExample
	const exampleBody = functions.get("ComponentExample") ?? "";
	if (exampleBody) {
		const lines = exampleBody.split("\n");
		let i = 1; // skip signature line
		let braceDepth = 1;
		while (i < lines.length) {
			const line = lines[i];
			const ifMatch = /^\tif\s*\((.+)\)/.exec(line);
			if (braceDepth === 1 && ifMatch) {
				const cond = ifMatch[1];
				const branchComponents = extractConditionComponentNames(cond, knownComponentNames);
				const branchLines = [line];
				let localDepth = 0;
				let sawBrace = false;
				for (const ch of line) {
					if (ch === "{") {
						localDepth += 1;
						sawBrace = true;
					} else if (ch === "}") {
						localDepth -= 1;
					}
				}
				i += 1;
				if (sawBrace && localDepth > 0) {
					while (i < lines.length && localDepth > 0) {
						const bl = lines[i];
						branchLines.push(bl);
						for (const ch of bl) {
							if (ch === "{") localDepth += 1;
							else if (ch === "}") localDepth -= 1;
						}
						i += 1;
					}
				} else if (!sawBrace && !line.trim().endsWith(";")) {
					// Multi-line single-statement `if (...) \n return ...;`
					while (i < lines.length) {
						const bl = lines[i];
						branchLines.push(bl);
						i += 1;
						if (bl.trim().endsWith(";")) break;
					}
				}
				const branchText = branchLines.join("\n");
				const ids = collectIdentifiers(branchText);
				const targetComps = branchComponents.length > 0 ? branchComponents : "ALL";
				for (const id of ids) {
					if (allImportedSymbols.has(id)) {
						addMapping(id, targetComps);
					}
					if (functions.has(id) && id !== "ComponentExample") {
						for (const sym of resolveHelperSymbols(id)) {
							addMapping(sym, targetComps);
						}
					}
				}
				continue;
			}
			for (const ch of line) {
				if (ch === "{") braceDepth += 1;
				else if (ch === "}") braceDepth -= 1;
			}
			i += 1;
		}
	}

	// Check ComponentPage() for symbols used outside `name ===` guards (like MarkdownDocument, CopyCodeButton)
	const pageBody = functions.get("ComponentPage") ?? "";
	if (pageBody) {
		const pageIds = collectIdentifiers(pageBody);
		for (const id of pageIds) {
			if (id === "ComponentExample") continue;
			if (id === "ChatActionExample") {
				for (const sym of resolveHelperSymbols("ChatActionExample")) {
					addMapping(sym, ["Chat", "ChatReply"]);
				}
				continue;
			}
			if (allImportedSymbols.has(id)) {
				addMapping(id, "ALL");
			}
		}
	}

	return { symbolToComponents };
}

function narrowExportedSymbolsUsingTarget(rootDir, helperFile, importedSymbolsFromChild) {
	const fullPath = resolve(rootDir, helperFile);
	if (!existsSync(fullPath) || !importedSymbolsFromChild || importedSymbolsFromChild.size === 0) {
		return null;
	}
	const source = readFileSync(fullPath, "utf8");
	const functions = extractTopLevelFunctions(source);
	const exportedFns = new Set();
	for (const m of source.matchAll(/^export\s+function\s+(\w+)\s*\(/gm)) {
		exportedFns.add(m[1]);
	}
	if (exportedFns.size <= 1) return null;

	// Build local helper call graph inside helperFile
	const fnRefsChild = new Map();
	const fnCalls = new Map();
	for (const [fnName, body] of functions) {
		const ids = collectIdentifiers(body);
		let usesChild = false;
		const calls = new Set();
		for (const id of ids) {
			if (importedSymbolsFromChild.has(id)) usesChild = true;
			if (id !== fnName && functions.has(id)) calls.add(id);
		}
		fnRefsChild.set(fnName, usesChild);
		fnCalls.set(fnName, calls);
	}

	const reachesChild = (fnName, seen = new Set()) => {
		if (seen.has(fnName)) return false;
		seen.add(fnName);
		if (fnRefsChild.get(fnName)) return true;
		for (const callee of fnCalls.get(fnName) ?? []) {
			if (reachesChild(callee, seen)) return true;
		}
		return false;
	};

	const matchingExports = new Set();
	for (const expFn of exportedFns) {
		if (reachesChild(expFn)) matchingExports.add(expFn);
	}

	return matchingExports.size > 0 ? matchingExports : null;
}

function parseCatalogPreviewFixtureIndependentCases(rootDir) {
	const fullPath = resolve(rootDir, CATALOG_PREVIEW_FILE);
	const cases = new Set();
	if (!existsSync(fullPath)) return cases;
	const source = readFileSync(fullPath, "utf8");
	for (const match of source.matchAll(
		/case\s+["']([A-Z][A-Za-z0-9]+)["']\s*:([\s\S]*?)(?=\bcase\s+["']|\bdefault\s*:|$)/g,
	)) {
		if (!collectIdentifiers(match[2]).has("fixture")) cases.add(match[1]);
	}
	return cases;
}

function buildOpenUIStreamIndex(rootDir, openUIComponents) {
	const fixtureHostsByOpenUI = new Map(); // openUIName -> Set<hostComponentName>
	const previewFilesByOpenUI = new Map(); // openUIName -> Set<previewFile>

	const addToMap = (map, key, value) => {
		let set = map.get(key);
		if (!set) {
			set = new Set();
			map.set(key, set);
		}
		set.add(value);
	};

	const extractOpenUICalls = (text) => {
		const found = new Set();
		for (const match of text.matchAll(/\b([A-Z][A-Za-z0-9]*)\s*\(/g)) {
			if (openUIComponents.has(match[1])) {
				found.add(match[1]);
			}
		}
		return found;
	};

	// 1. Component fixtures: packages/ui/src/react/<Dir>/<Dir>.fixture.*.txt
	const componentFixtures = walkFiles(rootDir, "packages/ui/src/react", (f) => COMPONENT_FIXTURE_RE.test(f));
	for (const file of componentFixtures) {
		const match = COMPONENT_FIXTURE_RE.exec(file);
		if (!match) continue;
		const hostComp = componentNameFromDir(match[1]);
		if (!hostComp) continue;
		const text = readFileSync(resolve(rootDir, file), "utf8");
		for (const called of extractOpenUICalls(text)) {
			addToMap(fixtureHostsByOpenUI, called, hostComp);
		}
	}

	// 2. Preview fixtures & source files containing OpenUI streams
	const previewFixtures = walkFiles(rootDir, "apps/preview/src/fixtures", (f) => /\.(txt|json)$/.test(f));
	for (const file of previewFixtures) {
		const text = readFileSync(resolve(rootDir, file), "utf8");
		if (!text.includes("root =") && !text.includes("```openui")) continue;
		for (const called of extractOpenUICalls(text)) {
			addToMap(previewFilesByOpenUI, called, file);
		}
	}

	const streamSources = ["apps/preview/src", "templates"].flatMap((dir) =>
		walkFiles(rootDir, dir, (f) => /\.(ts|tsx)$/.test(f) && !isUnitTestFile(f)),
	);
	for (const file of streamSources) {
		const text = readFileSync(resolve(rootDir, file), "utf8");
		if (!text.includes("```openui") && !/root\s*=/.test(text)) continue;
		for (const called of extractOpenUICalls(text)) {
			addToMap(previewFilesByOpenUI, called, file);
		}
	}

	return { fixtureHostsByOpenUI, previewFilesByOpenUI };
}

function componentFromFile(file) {
	const match = /^packages\/ui\/src\/react\/([^/]+)\//.exec(file);
	if (!match) return null;
	return componentNameFromDir(match[1]);
}

function templateSlugFromFile(file) {
	const match = /^templates\/([^/]+)\//.exec(file);
	return match ? match[1] : null;
}

function templateRoutes(slug, dynamicRoutes) {
	if (slug === "workflow-builder") return ["/nodes", ...(dynamicRoutes.get("nodes.$id.tsx") ?? [])];
	if (slug === "workflows") return ["/workflows"];
	return [`/templates/${slug}`];
}

function routesFromPreviewRouteFile(file, dynamicRoutes) {
	const match = /^apps\/preview\/src\/routes\/([^/]+)\.tsx$/.exec(file);
	if (!match) return null;
	const baseName = `${match[1]}.tsx`;
	if (baseName === "__root.tsx" || baseName.startsWith("-")) return null;
	if (dynamicRoutes.has(baseName)) {
		return dynamicRoutes.get(baseName);
	}
	const stem = match[1];
	const route = stem === "index" ? "/" : `/${stem.replace(/\.index$/, "").replaceAll(".", "/")}`;
	return [route];
}

function parseSpecRoutes(rootDir, specFile, knownComponentNames) {
	const fullPath = resolve(rootDir, specFile);
	if (!existsSync(fullPath)) return { routes: new Set(), prefixes: new Set() };
	const source = readFileSync(fullPath, "utf8");
	const routes = new Set();
	const prefixes = new Set();

	// Static route literals
	const literalRe = /["'`](\/(?:[a-zA-Z0-9._/-]*))["'`]/g;
	for (const match of source.matchAll(literalRe)) {
		let route = match[1];
		if (route.endsWith(".md")) route = route.slice(0, -3);
		if (route === "/index") route = "/";
		if (
			route === "/" ||
			/^\/(components|foundations|templates|nodes|reference|dashboards|chat|get-started|workflows)(\/|$)/.test(route)
		) {
			if (route.length > 1 && route.endsWith("/")) {
				prefixes.add(route);
			} else {
				routes.add(route);
			}
		}
	}

	// openPreview(page, state) with no 3rd route argument visits "/"
	if (/openPreview\(\s*page\s*,\s*[^,)]+\s*\)/.test(source)) {
		routes.add("/");
	}

	// Template literals like `/components/${name}`
	if (/\/components\/\$\{/.test(source)) {
		for (const match of source.matchAll(/["']([A-Z][A-Za-z0-9]+)["']/g)) {
			if (knownComponentNames.has(match[1])) {
				routes.add(`/components/${match[1]}`);
			}
		}
	}
	if (/\/foundations\/\$\{/.test(source)) {
		prefixes.add("/foundations/");
	}
	if (/\/templates\/\$\{/.test(source)) {
		prefixes.add("/templates/");
	}
	if (/\/nodes\/\$\{/.test(source)) {
		prefixes.add("/nodes/");
	}
	if (/\/reference\/pages\/\$\{/.test(source)) {
		prefixes.add("/reference/pages/");
	}
	if (/\/reference\/screens\/\$\{/.test(source)) {
		prefixes.add("/reference/screens/");
	}

	return { routes, prefixes };
}

function estimateSpecDurations(allSpecs, durations) {
	const fallback = computeMedian(Object.values(durations ?? {}));
	const durationFor = (file) => {
		const value = durations?.[file];
		return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : fallback;
	};
	let totalSeconds = 0;
	let totalSmokeSeconds = 0;
	for (const spec of allSpecs) {
		const d = durationFor(spec);
		totalSeconds += d;
		if (SMOKE_SLICE_RE.test(spec)) {
			totalSmokeSeconds += d;
		}
	}
	return { durationFor, totalSeconds, totalSmokeSeconds };
}

function fullResult(allSpecs, reasons, totalSeconds, round2) {
	return {
		mode: "full",
		specs: allSpecs,
		smokeRoutes: [],
		crawlRoutes: [],
		openuiComponents: [],
		shards: [1, 2, 3, 4],
		shardCount: MAX_SHARDS,
		reasons,
		predictedSeconds: round2(totalSeconds),
		totalSeconds: round2(totalSeconds),
	};
}

function noneResult(reasons, totalSeconds, round2) {
	return {
		mode: "none",
		specs: [],
		smokeRoutes: [],
		crawlRoutes: [],
		openuiComponents: [],
		shards: [],
		shardCount: 0,
		reasons,
		predictedSeconds: 0,
		totalSeconds: round2(totalSeconds),
	};
}

export function selectE2E({
	rootDir = DEFAULT_ROOT,
	changedFiles = [],
	maxDurationRatio = 0.5,
	eventName = null,
	durations: durationsInput = null,
} = {}) {
	const allSpecs = discoverSpecFiles(rootDir);
	const { durations } = durationsInput ?? loadDurations(resolve(rootDir, "e2e/durations.json"));
	const { durationFor, totalSeconds, totalSmokeSeconds } = estimateSpecDurations(allSpecs, durations);
	const round2 = (n) => Math.round(n * 100) / 100;

	if (eventName && eventName !== "pull_request") {
		return fullResult(allSpecs, [`Event is ${eventName}; running full suite.`], totalSeconds, round2);
	}

	const normalizedFiles = [...new Set(changedFiles.map(normalizePath).filter(Boolean))].sort(compareStrings);
	if (normalizedFiles.length === 0) {
		return noneResult(["No changed files."], totalSeconds, round2);
	}

	// Step 1: Check for shared core files -> full immediately.
	const fullReasons = [];
	for (const file of normalizedFiles) {
		if (isSharedCoreFile(file)) {
			fullReasons.push(`Shared core file changed: ${file}`);
		}
	}
	if (fullReasons.length > 0) {
		return fullResult(allSpecs, fullReasons, totalSeconds, round2);
	}

	// Step 2: Filter out files e2e cannot observe.
	const relevantFiles = normalizedFiles.filter((file) => !isNoneFile(file));
	if (relevantFiles.length === 0) {
		return noneResult(
			[`Only non-e2e files changed (${normalizedFiles.length} file${normalizedFiles.length === 1 ? "" : "s"}).`],
			totalSeconds,
			round2,
		);
	}

	const { nameToDir, openUIComponents, openUINameToComponent, componentToOpenUIName } = discoverComponents(rootDir);
	const knownComponentNames = new Set(nameToDir.keys());
	const { dynamicRoutes, allSmokeRoutes } = discoverRouteCatalog(rootDir, nameToDir);
	const { reverse, fileTargetSymbols } = buildImportGraph(rootDir);
	const { symbolToComponents } = analyzeComponentsDispatcher(rootDir, knownComponentNames, fileTargetSymbols);
	const catalogPreviewFixtureIndependentCases = parseCatalogPreviewFixtureIndependentCases(rootDir);
	const { fixtureHostsByOpenUI, previewFilesByOpenUI } = buildOpenUIStreamIndex(rootDir, openUIComponents);

	const selectedSpecs = new Set();
	const affectedComponents = new Set();
	const affectedOpenUIComponents = new Set();
	const affectedRoutes = new Set();
	const reasons = [];
	let docsChanged = false;

	const BARRIER_FILES = new Set([
		REACT_BARREL_FILE,
		COMPONENTS_ROUTE_FILE,
		TEMPLATES_ROUTE_FILE,
		"apps/preview/src/routeTree.gen.ts",
		"apps/preview/src/router.tsx",
	]);

	function handleComponentsDispatcherEdge(prevFile, narrowedExports) {
		const importedFromPrev = fileTargetSymbols.get(COMPONENTS_ROUTE_FILE)?.get(prevFile);
		const allCompRoutes = dynamicRoutes.get("components.$name.tsx") ?? [];
		if (!importedFromPrev || importedFromPrev.size === 0) {
			for (const r of allCompRoutes) affectedRoutes.add(r);
			return;
		}
		const symbolsToCheck =
			narrowedExports && narrowedExports.size > 0
				? [...importedFromPrev].filter((s) => narrowedExports.has(s))
				: [...importedFromPrev];
		const effectiveSymbols = symbolsToCheck.length > 0 ? symbolsToCheck : [...importedFromPrev];

		for (const sym of effectiveSymbols) {
			const mapped = symbolToComponents.get(sym);
			if (!mapped || mapped === "ALL") {
				for (const r of allCompRoutes) affectedRoutes.add(r);
				return;
			}
			for (const compName of mapped) {
				affectedComponents.add(compName);
				affectedRoutes.add(`/components/${compName}`);
			}
		}
	}

	function handleTemplatesDispatcherEdge() {
		for (const r of dynamicRoutes.get("templates.$name.tsx") ?? []) {
			affectedRoutes.add(r);
		}
	}

	function traceReverseImporters(startFiles) {
		const visited = new Set();
		const queue = startFiles.map((file) => ({ file, prevFile: null, narrowedExports: null }));
		const startSet = new Set(startFiles);
		let reachedDispatcherRoute = false;

		while (queue.length > 0) {
			const { file: current, prevFile, narrowedExports } = queue.shift();

			if (current === COMPONENTS_ROUTE_FILE && prevFile) {
				handleComponentsDispatcherEdge(prevFile, narrowedExports);
				reachedDispatcherRoute = true;
				continue;
			}
			if (current === TEMPLATES_ROUTE_FILE && prevFile) {
				handleTemplatesDispatcherEdge();
				reachedDispatcherRoute = true;
				continue;
			}

			if (visited.has(current)) continue;
			visited.add(current);

			// If reverse propagation hits a shared core preview file (e.g. site-shell.tsx, __root.tsx) -> full!
			if (isSharedCoreFile(current) && !BARRIER_FILES.has(current) && !startSet.has(current)) {
				return { hitSharedCore: current, visited, reachedDispatcherRoute };
			}

			const comp = componentFromFile(current);
			if (comp) {
				affectedComponents.add(comp);
				affectedRoutes.add(`/components/${comp}`);
				const openUIName = componentToOpenUIName.get(comp);
				if (openUIName) {
					affectedOpenUIComponents.add(openUIName);
				}
			}

			const slug = templateSlugFromFile(current);
			if (slug) {
				for (const route of templateRoutes(slug, dynamicRoutes)) affectedRoutes.add(route);
			}

			if (current.startsWith("e2e/") && current.endsWith(".spec.ts") && !SMOKE_SLICE_RE.test(current)) {
				selectedSpecs.add(current);
			}

			if (!BARRIER_FILES.has(current)) {
				const routes = routesFromPreviewRouteFile(current, dynamicRoutes);
				if (routes) {
					for (const r of routes) affectedRoutes.add(r);
				}
				const importers = reverse.get(current);
				if (importers) {
					for (const importer of importers) {
						if (importer === COMPONENTS_ROUTE_FILE) {
							let nextNarrowed = null;
							if (prevFile && !startSet.has(current)) {
								const symsFromPrev = fileTargetSymbols.get(current)?.get(prevFile);
								nextNarrowed = narrowExportedSymbolsUsingTarget(rootDir, current, symsFromPrev);
							}
							queue.push({ file: importer, prevFile: current, narrowedExports: nextNarrowed });
						} else if (importer === TEMPLATES_ROUTE_FILE) {
							queue.push({ file: importer, prevFile: current, narrowedExports: null });
						} else if (!visited.has(importer)) {
							queue.push({ file: importer, prevFile: current, narrowedExports: null });
						}
					}
				}
			}
		}
		return { hitSharedCore: null, visited, reachedDispatcherRoute };
	}

	for (const file of relevantFiles) {
		// Case 1: Changed e2e spec file
		if (file.startsWith("e2e/") && file.endsWith(".spec.ts")) {
			if (allSpecs.includes(file)) {
				selectedSpecs.add(file);
				reasons.push(`Changed spec file: ${file}`);
			} else {
				return fullResult(allSpecs, [`Unrecognized or removed spec file: ${file}`], totalSeconds, round2);
			}
			continue;
		}

		// Case 2: DESIGN.md
		if (file === "DESIGN.md") {
			affectedRoutes.add("/foundations/guide");
			docsChanged = true;
			reasons.push("DESIGN.md changed -> /foundations/guide and agent docs");
			continue;
		}

		// Case 3: Component directory under packages/ui/src/react/<Dir>/**
		const comp = componentFromFile(file);
		if (comp) {
			affectedComponents.add(comp);
			affectedRoutes.add(`/components/${comp}`);
			if (file.endsWith(".md")) {
				docsChanged = true;
				reasons.push(`Component docs changed: ${file} -> /components/${comp}`);
				continue;
			}
			if (COMPONENT_FIXTURE_RE.test(file)) {
				const openUIName = componentToOpenUIName.get(comp) ?? comp;
				if (openUIComponents.has(openUIName)) {
					affectedOpenUIComponents.add(openUIName);
				}
				reasons.push(`Component fixture changed: ${file} -> ${comp}`);
				continue;
			}
			if (COMPONENT_OPENUI_RE.test(file)) {
				const openUIName = componentToOpenUIName.get(comp) ?? comp;
				if (openUIComponents.has(openUIName)) {
					affectedOpenUIComponents.add(openUIName);
				}
				const { hitSharedCore } = traceReverseImporters([file]);
				if (hitSharedCore) {
					return fullResult(
						allSpecs,
						[`${file} is imported by shared core file ${hitSharedCore}`],
						totalSeconds,
						round2,
					);
				}
				reasons.push(`Component OpenUI definition changed: ${file} -> ${comp}`);
				continue;
			}
			if (/\.(ts|tsx|css)$/.test(file)) {
				const openUIName = componentToOpenUIName.get(comp);
				if (openUIName) affectedOpenUIComponents.add(openUIName);
				const { hitSharedCore } = traceReverseImporters([file]);
				if (hitSharedCore) {
					return fullResult(
						allSpecs,
						[`${file} is imported by shared core file ${hitSharedCore}`],
						totalSeconds,
						round2,
					);
				}
				reasons.push(`Component changed: ${file} -> ${comp}`);
				continue;
			}
			return fullResult(allSpecs, [`Unmapped file in component directory: ${file}`], totalSeconds, round2);
		}

		// Case 3b: Internal shared React helpers under packages/ui/src/react/internal/**
		if (file.startsWith("packages/ui/src/react/internal/") && /\.(ts|tsx|css)$/.test(file)) {
			const { hitSharedCore } = traceReverseImporters([file]);
			if (hitSharedCore) {
				return fullResult(
					allSpecs,
					[`${file} is imported by shared core file ${hitSharedCore}`],
					totalSeconds,
					round2,
				);
			}
			reasons.push(`Internal UI helper changed: ${file}`);
			continue;
		}

		// Case 4: Template files under templates/<slug>/**
		const slug = templateSlugFromFile(file);
		if (slug) {
			for (const route of templateRoutes(slug, dynamicRoutes)) affectedRoutes.add(route);
			if (file.endsWith("README.md")) {
				docsChanged = true;
				reasons.push(`Template docs changed: ${file} -> ${templateRoutes(slug, dynamicRoutes).join(", ")}`);
				continue;
			}
			if (/\.(ts|tsx|css)$/.test(file)) {
				const { hitSharedCore } = traceReverseImporters([file]);
				if (hitSharedCore) {
					return fullResult(
						allSpecs,
						[`${file} is imported by shared core file ${hitSharedCore}`],
						totalSeconds,
						round2,
					);
				}
				reasons.push(`Template changed: ${file} -> ${templateRoutes(slug, dynamicRoutes).join(", ")}`);
				continue;
			}
			return fullResult(allSpecs, [`Unmapped template file: ${file}`], totalSeconds, round2);
		}

		// Case 5: Preview routes / components / styles under apps/preview/src/**
		if (file.startsWith("apps/preview/src/") && /\.(ts|tsx|css)$/.test(file)) {
			const directRoutes = routesFromPreviewRouteFile(file, dynamicRoutes);
			if (directRoutes) {
				for (const r of directRoutes) affectedRoutes.add(r);
				reasons.push(`Preview route changed: ${file}`);
				continue;
			}

			const { hitSharedCore, visited, reachedDispatcherRoute } = traceReverseImporters([file]);
			if (hitSharedCore) {
				return fullResult(
					allSpecs,
					[`${file} is imported by shared core file ${hitSharedCore}`],
					totalSeconds,
					round2,
				);
			}

			const reachedAnyRouteOrSpec =
				reachedDispatcherRoute ||
				[...visited].some(
					(importer) =>
						(routesFromPreviewRouteFile(importer, dynamicRoutes)?.length ?? 0) > 0 || allSpecs.includes(importer),
				);

			if (!reachedAnyRouteOrSpec) {
				return fullResult(allSpecs, [`Unmapped preview file: ${file}`], totalSeconds, round2);
			}
			reasons.push(`Preview module changed: ${file}`);
			continue;
		}

		// Anything else cannot be mapped safely -> full!
		return fullResult(allSpecs, [`Unmapped file: ${file}`], totalSeconds, round2);
	}

	// Step 2b: Propagate affected OpenUI components to nested fixtures, preview streams, and CatalogPreview default renderer.
	const openUIQueue = [...affectedOpenUIComponents];
	const processedOpenUI = new Set();
	while (openUIQueue.length > 0) {
		const openUIName = openUIQueue.shift();
		if (processedOpenUI.has(openUIName)) continue;
		processedOpenUI.add(openUIName);

		const compName = openUINameToComponent.get(openUIName) ?? openUIName;
		affectedComponents.add(compName);
		affectedRoutes.add(`/components/${compName}`);

		// Nested component fixtures that call this OpenUI component (e.g. Form.fixture calls Field() / Switch())
		for (const hostComp of fixtureHostsByOpenUI.get(openUIName) ?? []) {
			affectedComponents.add(hostComp);
			affectedRoutes.add(`/components/${hostComp}`);
			const hostOpenUI = componentToOpenUIName.get(hostComp);
			if (hostOpenUI && !processedOpenUI.has(hostOpenUI)) {
				affectedOpenUIComponents.add(hostOpenUI);
				openUIQueue.push(hostOpenUI);
			}
		}

		// Preview fixtures / streams that call this OpenUI component (e.g. home-demo -> /, chat-demo -> /chat)
		const previewConsumers = [...(previewFilesByOpenUI.get(openUIName) ?? [])];
		if (!catalogPreviewFixtureIndependentCases.has(compName)) {
			previewConsumers.push(CATALOG_PREVIEW_FILE);
		}
		if (previewConsumers.length > 0) {
			const { hitSharedCore } = traceReverseImporters(previewConsumers);
			if (hitSharedCore) {
				return fullResult(
					allSpecs,
					[`OpenUI component ${openUIName} is consumed by shared core file ${hitSharedCore}`],
					totalSeconds,
					round2,
				);
			}
		}
	}

	// Step 3: Match affected routes & components to e2e specs.
	const sortedOpenUIComponents = [...affectedOpenUIComponents].sort(compareStrings);
	if (sortedOpenUIComponents.length > 0 && allSpecs.includes(OPENUI_FIXTURES_SPEC)) {
		selectedSpecs.add(OPENUI_FIXTURES_SPEC);
	}
	if ((docsChanged || affectedComponents.size > 0) && allSpecs.includes("e2e/component-docs.spec.ts")) {
		if (affectedComponents.size > 0) {
			selectedSpecs.add("e2e/component-docs.spec.ts");
		}
	}
	if (docsChanged || affectedRoutes.size > 0) {
		for (const spec of ["e2e/agent-docs.spec.ts", "e2e/markdown-headings.spec.ts"]) {
			if (allSpecs.includes(spec)) selectedSpecs.add(spec);
		}
	}

	if (affectedRoutes.size > 0) {
		if (allSpecs.includes("e2e/page-width.spec.ts")) selectedSpecs.add("e2e/page-width.spec.ts");
		for (const spec of allSpecs) {
			if (SMOKE_SLICE_RE.test(spec)) continue;
			if (spec === "e2e/component-docs.spec.ts" || spec === OPENUI_FIXTURES_SPEC) {
				continue;
			}
			const { routes, prefixes } = parseSpecRoutes(rootDir, spec, knownComponentNames);
			let matched = false;
			for (const route of affectedRoutes) {
				if (routes.has(route)) {
					matched = true;
					break;
				}
				for (const prefix of prefixes) {
					if (route.startsWith(prefix)) {
						matched = true;
						break;
					}
				}
				if (matched) break;
			}
			if (matched) selectedSpecs.add(spec);
		}
	}

	// Step 4: Determine affected smoke routes and crawl routes.
	const smokeRoutes = [...affectedRoutes].filter((r) => allSmokeRoutes.has(r)).sort(compareStrings);
	if (smokeRoutes.length > 0 && allSpecs.includes(SMOKE_RUNNER_SPEC)) {
		selectedSpecs.add(SMOKE_RUNNER_SPEC);
	}
	const crawlSpecChanged = relevantFiles.some((file) => CRAWL_SPECS.has(file));
	const crawlRoutes = crawlSpecChanged ? [] : [...affectedRoutes].sort(compareStrings);

	// Step 5: Safety check — if nothing was selected for relevant files, fall back to full.
	if (selectedSpecs.size === 0) {
		return fullResult(
			allSpecs,
			["No e2e specs could be mapped to changed files; falling back to full suite."],
			totalSeconds,
			round2,
		);
	}

	// Step 6: Estimate predicted duration and enforce 50% cap.
	const sortedSpecs = [...selectedSpecs].sort(compareStrings);
	let predictedSeconds = 0;
	for (const spec of sortedSpecs) {
		if (spec === SMOKE_RUNNER_SPEC && smokeRoutes.length > 0 && allSmokeRoutes.size > 0) {
			const proportional = (smokeRoutes.length / allSmokeRoutes.size) * totalSmokeSeconds;
			predictedSeconds += Math.max(5, Math.min(totalSmokeSeconds, proportional));
		} else if (spec === OPENUI_FIXTURES_SPEC && sortedOpenUIComponents.length > 0 && openUIComponents.size > 0) {
			const fullFixturesSeconds = durationFor(OPENUI_FIXTURES_SPEC);
			const proportional = (sortedOpenUIComponents.length / openUIComponents.size) * fullFixturesSeconds;
			predictedSeconds += Math.max(2, Math.min(fullFixturesSeconds, proportional));
		} else {
			predictedSeconds += durationFor(spec);
		}
	}

	if (totalSeconds > 0 && predictedSeconds > totalSeconds * maxDurationRatio) {
		return fullResult(
			allSpecs,
			[
				`Selected specs (${round2(predictedSeconds)}s) exceed ${Math.round(maxDurationRatio * 100)}% of full suite (${round2(totalSeconds)}s); running full suite.`,
			],
			totalSeconds,
			round2,
		);
	}

	const shardCount = Math.min(
		MAX_SHARDS,
		sortedSpecs.length,
		Math.max(1, Math.ceil(predictedSeconds / TARGET_SHARD_SECONDS)),
	);
	const shards = Array.from({ length: shardCount }, (_, index) => index + 1);

	return {
		mode: "selected",
		specs: sortedSpecs,
		smokeRoutes,
		crawlRoutes,
		openuiComponents: sortedOpenUIComponents,
		shards,
		shardCount,
		reasons,
		predictedSeconds: round2(predictedSeconds),
		totalSeconds: round2(totalSeconds),
	};
}

function parseArgs(argv) {
	let baseSha = null;
	let eventName = null;
	let githubOutput = null;
	let durationsPath = null;
	let hasBase = false;
	let hasFilesJson = false;
	const files = [];

	for (let i = 0; i < argv.length; i += 1) {
		const arg = argv[i];
		if (arg === "--base") {
			hasBase = true;
			baseSha = argv[++i];
		} else if (arg === "--event") {
			eventName = argv[++i];
		} else if (arg === "--files-json") {
			hasFilesJson = true;
			const parsed = JSON.parse(argv[++i]);
			if (!Array.isArray(parsed)) throw new Error("--files-json must be a JSON array.");
			files.push(...parsed);
		} else if (arg === "--github-output") {
			githubOutput = argv[++i];
		} else if (arg === "--durations") {
			const next = argv[i + 1];
			if (next === undefined || next === "" || next.startsWith("--")) {
				throw new Error("Missing value for --durations.");
			}
			durationsPath = resolve(argv[++i]);
		} else {
			throw new Error(`Unknown argument: ${arg}`);
		}
	}

	if (hasBase && hasFilesJson) {
		throw new Error("Use --base or --files-json, not both.");
	}

	return { baseSha, eventName, githubOutput, durationsPath, files };
}

function getGitChangedFiles(baseSha) {
	const stdout = execFileSync("git", ["-c", "core.quotepath=false", "diff", "--name-only", baseSha, "HEAD"], {
		cwd: DEFAULT_ROOT,
		encoding: "utf8",
	});
	return stdout
		.split(/\r?\n/)
		.map((line) => line.trim())
		.filter(Boolean);
}

function main() {
	const { baseSha, eventName, githubOutput, durationsPath, files } = parseArgs(process.argv.slice(2));
	let changedFiles = [...files];

	if (baseSha && (!eventName || eventName === "pull_request")) {
		changedFiles = getGitChangedFiles(baseSha);
	}

	if (durationsPath && !existsSync(durationsPath)) {
		throw new Error(`Durations file not found: ${durationsPath}`);
	}
	const durations = durationsPath ? loadDurations(durationsPath) : undefined;
	const plan = selectE2E({ changedFiles, eventName, durations });

	if (githubOutput) {
		const lines = [
			`mode=${plan.mode}`,
			`specs=${JSON.stringify(plan.specs)}`,
			`smoke_routes=${JSON.stringify(plan.smokeRoutes)}`,
			`openui_components=${JSON.stringify(plan.openuiComponents)}`,
			`shards=${JSON.stringify(plan.shards)}`,
			`shard_count=${plan.shardCount}`,
			`reasons=${JSON.stringify(plan.reasons)}`,
			`crawl_routes=${JSON.stringify(plan.crawlRoutes)}`,
		];
		appendFileSync(githubOutput, `${lines.join("\n")}\n`, "utf8");
	}

	console.log(JSON.stringify(plan, null, 2));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	try {
		main();
	} catch (error) {
		console.error(error instanceof Error ? error.message : String(error));
		process.exit(1);
	}
}
