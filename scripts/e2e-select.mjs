import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { computeMedian, discoverSpecFiles, loadDurations } from "./e2e-shards.mjs";

const DEFAULT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SMOKE_SLICE_RE = /^e2e\/locale-theme-smoke-\d+\.spec\.ts$/;
const SMOKE_RUNNER_SPEC = "e2e/locale-theme-smoke-1.spec.ts";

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
	"packages/ui/src/react/index.ts",
	"apps/preview/src/routes/__root.tsx",
	"apps/preview/src/routes/components.$name.tsx",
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
	return dirName === "OwnerMessage" ? "OwnerMessageView" : dirName;
}

function discoverComponents(rootDir) {
	const reactDir = resolve(rootDir, "packages/ui/src/react");
	const dirToName = new Map();
	const nameToDir = new Map();
	const openUIComponents = new Set();

	if (!existsSync(reactDir)) {
		return { dirToName, nameToDir, openUIComponents };
	}

	for (const entry of readdirSync(reactDir, { withFileTypes: true })) {
		if (!entry.isDirectory()) continue;
		const dirName = entry.name;
		const name = componentNameFromDir(dirName);
		dirToName.set(dirName, name);
		nameToDir.set(name, dirName);
		const openuiPath = join(reactDir, dirName, `${dirName}.openui.ts`);
		if (existsSync(openuiPath)) {
			openUIComponents.add(name);
		}
	}

	return { dirToName, nameToDir, openUIComponents };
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

	// Templates
	const templatesDir = resolve(rootDir, "templates");
	const templateSlugs = existsSync(templatesDir)
		? readdirSync(templatesDir, { withFileTypes: true })
				.filter((e) => e.isDirectory())
				.map((e) => e.name)
				.sort(compareStrings)
		: [];
	dynamicRoutes.set(
		"templates.$name.tsx",
		templateSlugs.map((slug) => `/templates/${slug}`),
	);

	// Nodes workflows
	const demoWorkflowsPath = resolve(rootDir, "apps/preview/src/components/nodes/demo-workflows.ts");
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

function parseReactBarrelExports(rootDir) {
	const barrelPath = resolve(rootDir, "packages/ui/src/react/index.ts");
	const symbolToFile = new Map();
	if (!existsSync(barrelPath)) return symbolToFile;
	const source = readFileSync(barrelPath, "utf8");
	const exportRe = /export\s+(type\s+)?\{([\s\S]*?)\}\s+from\s+["']([^"']+)["']/g;
	for (const match of source.matchAll(exportRe)) {
		const isTypeOnly = Boolean(match[1]);
		if (isTypeOnly) continue;
		const specifiers = match[2];
		const target = resolveImportTarget(rootDir, "packages/ui/src/react/index.ts", match[3]);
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

function extractImports(rootDir, file, reactBarrelExports) {
	const fullPath = resolve(rootDir, file);
	if (!existsSync(fullPath)) return { targets: [], wildcardReact: false };
	const source = readFileSync(fullPath, "utf8");
	const targets = new Set();
	let wildcardReact = false;

	if (file.endsWith(".css")) {
		for (const match of source.matchAll(/@import\s+(?:url\()?["']([^"']+)["']\)?/g)) {
			const resolved = resolveImportTarget(rootDir, file, match[1]);
			if (resolved) targets.add(resolved);
		}
		return { targets: [...targets], wildcardReact };
	}

	// Named/default/namespace imports & re-exports
	const stmtRe = /\b(?:import|export)\s+([\s\S]*?)\s+from\s+["']([^"']+)["']/g;
	for (const match of source.matchAll(stmtRe)) {
		const clause = match[1].trim();
		const spec = match[2];
		if (/^type\s/.test(clause) && !clause.includes(",")) continue;
		if (spec === "@tensquads/ui/react") {
			if (/\*\s+as\s+/.test(clause)) {
				wildcardReact = true;
			} else {
				const brace = /\{([\s\S]*?)\}/.exec(clause);
				if (brace) {
					for (const part of brace[1].split(",")) {
						const cleaned = part.trim();
						if (!cleaned || cleaned.startsWith("type ")) continue;
						const importedName = cleaned.split(/\s+as\s+/)[0].trim();
						const target = reactBarrelExports.get(importedName);
						if (target) targets.add(target);
					}
				}
			}
		} else if (spec.startsWith(".")) {
			const resolved = resolveImportTarget(rootDir, file, spec);
			if (resolved) targets.add(resolved);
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

	// Playwright spec referencing e2e/fixtures/<dir>
	if (file.startsWith("e2e/") && file.endsWith(".spec.ts")) {
		for (const match of source.matchAll(/["']\.\/fixtures\/([^"'/]+)["']/g)) {
			const fixtureFiles = walkFiles(rootDir, `e2e/fixtures/${match[1]}`, (f) => /\.(ts|tsx|css)$/.test(f));
			for (const fixtureFile of fixtureFiles) targets.add(fixtureFile);
		}
	}

	return { targets: [...targets], wildcardReact };
}

function buildImportGraph(rootDir) {
	const reactBarrelExports = parseReactBarrelExports(rootDir);
	const sourceFiles = [
		...walkFiles(rootDir, "packages/ui/src/react", (f) => /\.(ts|tsx|css)$/.test(f) && !isUnitTestFile(f)),
		...walkFiles(rootDir, "apps/preview/src", (f) => /\.(ts|tsx|css)$/.test(f) && !isUnitTestFile(f)),
		...walkFiles(rootDir, "templates", (f) => /\.(ts|tsx|css)$/.test(f) && !isUnitTestFile(f)),
		...walkFiles(rootDir, "e2e", (f) => /\.(ts|tsx|css)$/.test(f)),
	];

	const forward = new Map();
	const reverse = new Map();
	const wildcardImporters = new Set();

	for (const file of sourceFiles) {
		const { targets, wildcardReact } = extractImports(rootDir, file, reactBarrelExports);
		forward.set(file, new Set(targets));
		if (wildcardReact) wildcardImporters.add(file);
		for (const target of targets) {
			let list = reverse.get(target);
			if (!list) {
				list = new Set();
				reverse.set(target, list);
			}
			list.add(file);
		}
	}

	return { forward, reverse, wildcardImporters };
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

export function selectE2E({
	rootDir = DEFAULT_ROOT,
	changedFiles = [],
	maxDurationRatio = 0.5,
	eventName = null,
} = {}) {
	const allSpecs = discoverSpecFiles(rootDir);
	const { durations } = loadDurations(resolve(rootDir, "e2e/durations.json"));
	const { durationFor, totalSeconds, totalSmokeSeconds } = estimateSpecDurations(allSpecs, durations);
	const round2 = (n) => Math.round(n * 100) / 100;

	if (eventName && eventName !== "pull_request") {
		return {
			mode: "full",
			specs: allSpecs,
			smokeRoutes: [],
			reasons: [`Event is ${eventName}; running full suite.`],
			predictedSeconds: round2(totalSeconds),
			totalSeconds: round2(totalSeconds),
		};
	}

	const normalizedFiles = [...new Set(changedFiles.map(normalizePath).filter(Boolean))].sort(compareStrings);
	if (normalizedFiles.length === 0) {
		return {
			mode: "none",
			specs: [],
			smokeRoutes: [],
			reasons: ["No changed files."],
			predictedSeconds: 0,
			totalSeconds: round2(totalSeconds),
		};
	}

	// Step 1: Check for shared core files -> full immediately.
	const fullReasons = [];
	for (const file of normalizedFiles) {
		if (isSharedCoreFile(file)) {
			fullReasons.push(`Shared core file changed: ${file}`);
		}
	}
	if (fullReasons.length > 0) {
		return {
			mode: "full",
			specs: allSpecs,
			smokeRoutes: [],
			reasons: fullReasons,
			predictedSeconds: round2(totalSeconds),
			totalSeconds: round2(totalSeconds),
		};
	}

	// Step 2: Filter out files e2e cannot observe.
	const relevantFiles = normalizedFiles.filter((file) => !isNoneFile(file));
	if (relevantFiles.length === 0) {
		return {
			mode: "none",
			specs: [],
			smokeRoutes: [],
			reasons: [
				`Only non-e2e files changed (${normalizedFiles.length} file${normalizedFiles.length === 1 ? "" : "s"}).`,
			],
			predictedSeconds: 0,
			totalSeconds: round2(totalSeconds),
		};
	}

	const { nameToDir, openUIComponents } = discoverComponents(rootDir);
	const knownComponentNames = new Set(nameToDir.keys());
	const { dynamicRoutes, allSmokeRoutes } = discoverRouteCatalog(rootDir, nameToDir);
	const { forward, reverse } = buildImportGraph(rootDir);

	const selectedSpecs = new Set();
	const affectedComponents = new Set();
	const affectedRoutes = new Set();
	const reasons = [];
	let docsChanged = false;
	let openUIRelevant = false;

	const BARRIER_FILES = new Set([
		"packages/ui/src/react/index.ts",
		"packages/ui/src/openui/registry.ts",
		"apps/preview/src/routes/components.$name.tsx",
		"apps/preview/src/routes/templates.$name.tsx",
		"apps/preview/src/routeTree.gen.ts",
		"apps/preview/src/router.tsx",
	]);

	function traceReverseImporters(startFiles) {
		const visited = new Set();
		const queue = [...startFiles];
		while (queue.length > 0) {
			const current = queue.shift();
			if (visited.has(current)) continue;
			visited.add(current);

			// If reverse propagation hits a shared core preview file (e.g. site-shell.tsx, __root.tsx) -> full!
			if (isSharedCoreFile(current) && !BARRIER_FILES.has(current)) {
				return { hitSharedCore: current, visited };
			}

			const comp = componentFromFile(current);
			if (comp) {
				affectedComponents.add(comp);
				affectedRoutes.add(`/components/${comp}`);
				if (openUIComponents.has(comp)) {
					openUIRelevant = true;
				}
			}

			const slug = templateSlugFromFile(current);
			if (slug) {
				affectedRoutes.add(`/templates/${slug}`);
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
						if (!visited.has(importer)) queue.push(importer);
					}
				}
			}
		}
		return { hitSharedCore: null, visited };
	}

	for (const file of relevantFiles) {
		// Case 1: Changed e2e spec file
		if (file.startsWith("e2e/") && file.endsWith(".spec.ts")) {
			if (allSpecs.includes(file)) {
				selectedSpecs.add(file);
				reasons.push(`Changed spec file: ${file}`);
			} else {
				// Deleted or unknown spec -> safe fallback to full
				return {
					mode: "full",
					specs: allSpecs,
					smokeRoutes: [],
					reasons: [`Unrecognized or removed spec file: ${file}`],
					predictedSeconds: round2(totalSeconds),
					totalSeconds: round2(totalSeconds),
				};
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
			if (file.endsWith(".openui.ts") || /\.fixture\.(en|ar)\.txt$/.test(file)) {
				openUIRelevant = true;
				reasons.push(`Component OpenUI/fixture changed: ${file} -> /components/${comp}`);
				continue;
			}
			if (/\.(ts|tsx|css)$/.test(file)) {
				if (openUIComponents.has(comp)) openUIRelevant = true;
				const { hitSharedCore } = traceReverseImporters([file]);
				if (hitSharedCore) {
					return {
						mode: "full",
						specs: allSpecs,
						smokeRoutes: [],
						reasons: [`${file} is imported by shared core file ${hitSharedCore}`],
						predictedSeconds: round2(totalSeconds),
						totalSeconds: round2(totalSeconds),
					};
				}
				reasons.push(`Component changed: ${file} -> ${comp}`);
				continue;
			}
			return {
				mode: "full",
				specs: allSpecs,
				smokeRoutes: [],
				reasons: [`Unmapped file in component directory: ${file}`],
				predictedSeconds: round2(totalSeconds),
				totalSeconds: round2(totalSeconds),
			};
		}

		// Case 4: Template files under templates/<slug>/**
		const slug = templateSlugFromFile(file);
		if (slug) {
			affectedRoutes.add(`/templates/${slug}`);
			if (file.endsWith("README.md")) {
				docsChanged = true;
				reasons.push(`Template docs changed: ${file} -> /templates/${slug}`);
				continue;
			}
			if (/\.(ts|tsx|css)$/.test(file)) {
				const { hitSharedCore } = traceReverseImporters([file]);
				if (hitSharedCore) {
					return {
						mode: "full",
						specs: allSpecs,
						smokeRoutes: [],
						reasons: [`${file} is imported by shared core file ${hitSharedCore}`],
						predictedSeconds: round2(totalSeconds),
						totalSeconds: round2(totalSeconds),
					};
				}
				reasons.push(`Template changed: ${file} -> /templates/${slug}`);
				continue;
			}
			return {
				mode: "full",
				specs: allSpecs,
				smokeRoutes: [],
				reasons: [`Unmapped template file: ${file}`],
				predictedSeconds: round2(totalSeconds),
				totalSeconds: round2(totalSeconds),
			};
		}

		// Case 5: Preview routes / components / styles under apps/preview/src/**
		if (file.startsWith("apps/preview/src/") && /\.(ts|tsx|css)$/.test(file)) {
			// Direct route file (like templates.$name.tsx, chat.tsx, nodes.index.tsx)
			const directRoutes = routesFromPreviewRouteFile(file, dynamicRoutes);
			if (directRoutes) {
				for (const r of directRoutes) affectedRoutes.add(r);
				reasons.push(`Preview route changed: ${file}`);
				continue;
			}

			// Preview helper/component/style: trace reverse importers
			const { hitSharedCore, visited } = traceReverseImporters([file]);
			if (hitSharedCore) {
				return {
					mode: "full",
					specs: allSpecs,
					smokeRoutes: [],
					reasons: [`${file} is imported by shared core file ${hitSharedCore}`],
					predictedSeconds: round2(totalSeconds),
					totalSeconds: round2(totalSeconds),
				};
			}

			// If only imported by components.$name.tsx, map via its forward component imports
			if (visited.has("apps/preview/src/routes/components.$name.tsx")) {
				const forwardTargets = forward.get(file) ?? new Set();
				let mappedAny = false;
				for (const target of forwardTargets) {
					const targetComp = componentFromFile(target);
					if (targetComp) {
						affectedComponents.add(targetComp);
						affectedRoutes.add(`/components/${targetComp}`);
						mappedAny = true;
					}
				}
				if (!mappedAny) {
					return {
						mode: "full",
						specs: allSpecs,
						smokeRoutes: [],
						reasons: [`Preview helper ${file} is used by components.$name.tsx but maps to no specific component`],
						predictedSeconds: round2(totalSeconds),
						totalSeconds: round2(totalSeconds),
					};
				}
			}

			// If only imported by templates.$name.tsx, map to all template routes
			if (visited.has("apps/preview/src/routes/templates.$name.tsx")) {
				for (const r of dynamicRoutes.get("templates.$name.tsx") ?? []) {
					affectedRoutes.add(r);
				}
			}

			const reachedAnyRouteOrSpec =
				affectedRoutes.size > 0 ||
				selectedSpecs.size > 0 ||
				visited.has("apps/preview/src/routes/components.$name.tsx") ||
				visited.has("apps/preview/src/routes/templates.$name.tsx");

			if (!reachedAnyRouteOrSpec) {
				return {
					mode: "full",
					specs: allSpecs,
					smokeRoutes: [],
					reasons: [`Unmapped preview file: ${file}`],
					predictedSeconds: round2(totalSeconds),
					totalSeconds: round2(totalSeconds),
				};
			}
			reasons.push(`Preview module changed: ${file}`);
			continue;
		}

		// Anything else cannot be mapped safely -> full!
		return {
			mode: "full",
			specs: allSpecs,
			smokeRoutes: [],
			reasons: [`Unmapped file: ${file}`],
			predictedSeconds: round2(totalSeconds),
			totalSeconds: round2(totalSeconds),
		};
	}

	// Step 3: Match affected routes & components to e2e specs.
	if (openUIRelevant && allSpecs.includes("e2e/openui/fixtures.spec.ts")) {
		selectedSpecs.add("e2e/openui/fixtures.spec.ts");
	}
	if ((docsChanged || affectedComponents.size > 0) && allSpecs.includes("e2e/component-docs.spec.ts")) {
		if (affectedComponents.size > 0) {
			selectedSpecs.add("e2e/component-docs.spec.ts");
		}
	}
	if (docsChanged && allSpecs.includes("e2e/agent-docs.spec.ts")) {
		selectedSpecs.add("e2e/agent-docs.spec.ts");
	}

	if (affectedRoutes.size > 0) {
		for (const spec of allSpecs) {
			if (SMOKE_SLICE_RE.test(spec)) continue;
			if (
				spec === "e2e/component-docs.spec.ts" ||
				spec === "e2e/openui/fixtures.spec.ts" ||
				spec === "e2e/page-width.spec.ts" ||
				spec === "e2e/agent-docs.spec.ts"
			) {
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

	// Step 4: Determine affected smoke routes.
	const smokeRoutes = [...affectedRoutes].filter((r) => allSmokeRoutes.has(r)).sort(compareStrings);
	if (smokeRoutes.length > 0 && allSpecs.includes(SMOKE_RUNNER_SPEC)) {
		selectedSpecs.add(SMOKE_RUNNER_SPEC);
	}

	// Step 5: Safety check — if nothing was selected for relevant files, fall back to full.
	if (selectedSpecs.size === 0) {
		return {
			mode: "full",
			specs: allSpecs,
			smokeRoutes: [],
			reasons: ["No e2e specs could be mapped to changed files; falling back to full suite."],
			predictedSeconds: round2(totalSeconds),
			totalSeconds: round2(totalSeconds),
		};
	}

	// Step 6: Estimate predicted duration and enforce 50% cap.
	const sortedSpecs = [...selectedSpecs].sort(compareStrings);
	let predictedSeconds = 0;
	for (const spec of sortedSpecs) {
		if (spec === SMOKE_RUNNER_SPEC && smokeRoutes.length > 0 && allSmokeRoutes.size > 0) {
			const proportional = (smokeRoutes.length / allSmokeRoutes.size) * totalSmokeSeconds;
			predictedSeconds += Math.max(5, Math.min(totalSmokeSeconds, proportional));
		} else {
			predictedSeconds += durationFor(spec);
		}
	}

	if (totalSeconds > 0 && predictedSeconds > totalSeconds * maxDurationRatio) {
		return {
			mode: "full",
			specs: allSpecs,
			smokeRoutes: [],
			reasons: [
				`Selected specs (${round2(predictedSeconds)}s) exceed ${Math.round(maxDurationRatio * 100)}% of full suite (${round2(totalSeconds)}s); running full suite.`,
			],
			predictedSeconds: round2(totalSeconds),
			totalSeconds: round2(totalSeconds),
		};
	}

	return {
		mode: "selected",
		specs: sortedSpecs,
		smokeRoutes,
		reasons,
		predictedSeconds: round2(predictedSeconds),
		totalSeconds: round2(totalSeconds),
	};
}

function parseArgs(argv) {
	let rootDir = DEFAULT_ROOT;
	let baseSha = null;
	let headRef = "HEAD";
	let eventName = null;
	let githubOutput = null;
	let readStdin = false;
	const files = [];

	for (let i = 0; i < argv.length; i += 1) {
		const arg = argv[i];
		if (arg === "--root") {
			rootDir = resolve(argv[++i]);
		} else if (arg === "--base") {
			baseSha = argv[++i];
		} else if (arg === "--head") {
			headRef = argv[++i];
		} else if (arg === "--event") {
			eventName = argv[++i];
		} else if (arg === "--file") {
			files.push(argv[++i]);
		} else if (arg === "--files-json") {
			const parsed = JSON.parse(argv[++i]);
			if (!Array.isArray(parsed)) throw new Error("--files-json must be a JSON array.");
			files.push(...parsed);
		} else if (arg === "--stdin") {
			readStdin = true;
		} else if (arg === "--github-output") {
			githubOutput = argv[++i];
		} else {
			throw new Error(`Unknown argument: ${arg}`);
		}
	}

	return { rootDir, baseSha, headRef, eventName, githubOutput, readStdin, files };
}

function getGitChangedFiles(rootDir, baseSha, headRef) {
	const stdout = execFileSync("git", ["-c", "core.quotepath=false", "diff", "--name-only", baseSha, headRef], {
		cwd: rootDir,
		encoding: "utf8",
	});
	return stdout
		.split(/\r?\n/)
		.map((line) => line.trim())
		.filter(Boolean);
}

function main() {
	const { rootDir, baseSha, headRef, eventName, githubOutput, readStdin, files } = parseArgs(process.argv.slice(2));
	let changedFiles = [...files];

	if (readStdin) {
		const stdin = readFileSync(0, "utf8");
		changedFiles.push(
			...stdin
				.split(/\r?\n/)
				.map((line) => line.trim())
				.filter(Boolean),
		);
	}

	if (baseSha && (!eventName || eventName === "pull_request")) {
		changedFiles = getGitChangedFiles(rootDir, baseSha, headRef);
	}

	const plan = selectE2E({ rootDir, changedFiles, eventName });

	if (githubOutput) {
		const lines = [
			`mode=${plan.mode}`,
			`specs=${JSON.stringify(plan.specs)}`,
			`smoke_routes=${JSON.stringify(plan.smokeRoutes)}`,
			`reasons=${JSON.stringify(plan.reasons)}`,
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
