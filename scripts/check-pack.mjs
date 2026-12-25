import { execFileSync, spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readdir, readFile, realpath, rm, stat, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { addEveryTemplate } from "./add-templates.mjs";
import { parseModule } from "./check-use-client.mjs";
import { checkPackageContent } from "./package-content.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const fixture = await mkdtemp(join(tmpdir(), "tensquads-ui-pack-"));

function collectImageUrls(html, urls) {
	for (const [, attrs] of html.matchAll(/<img\b([^>]*)>/g)) {
		const src = attrs.match(/\bsrc="([^"]+)"/)?.[1];
		if (src) urls.add(src);
		const srcSet = attrs.match(/\bsrcSet="([^"]+)"|\bsrcset="([^"]+)"/i);
		const rawSet = srcSet?.[1] ?? srcSet?.[2];
		if (rawSet) {
			for (const candidate of rawSet.split(",")) {
				const url = candidate.trim().split(/\s+/)[0];
				if (url) urls.add(url);
			}
		}
	}
}

async function listFiles(dir) {
	const entries = await readdir(dir, { withFileTypes: true });
	const out = [];
	for (const entry of entries) {
		const full = join(dir, entry.name);
		if (entry.isDirectory()) out.push(...(await listFiles(full)));
		else if (entry.isFile()) out.push(full);
	}
	return out;
}

async function verifyBundledUrls(label, bundlePath, outDir) {
	const mod = await import(pathToFileURL(bundlePath).href);
	const urls = new Set();
	collectImageUrls(mod.renderAll(), urls);
	if (urls.size !== 52) {
		throw new Error(`${label} resolved ${urls.size} portrait URLs, expected 52.`);
	}
	const realOutDir = await realpath(outDir);
	const resolvedFiles = new Set();
	for (const url of urls) {
		let filePath;
		if (url.startsWith("file://")) {
			filePath = fileURLToPath(url);
		} else {
			filePath = resolve(realOutDir, url.replace(/^\//, ""));
		}
		const realFile = await realpath(filePath);
		const rel = relative(realOutDir, realFile);
		if (rel.startsWith("..") || rel === "") {
			throw new Error(`${label} portrait URL escapes output dir: ${url}`);
		}
		const info = await stat(realFile);
		if (!info.isFile() || info.size === 0) {
			throw new Error(`${label} emitted empty portrait file: ${realFile}`);
		}
		resolvedFiles.add(realFile);
	}
	const emittedWebp = (await listFiles(outDir)).filter((f) => f.endsWith(".webp"));
	if (emittedWebp.length !== 52) {
		throw new Error(`${label} emitted ${emittedWebp.length} .webp files, expected 52.`);
	}
	if (resolvedFiles.size !== 52) {
		throw new Error(`${label} resolved ${resolvedFiles.size} unique files, expected 52.`);
	}
}

async function verifyBundledCss(label, outDir) {
	const cssFiles = (await listFiles(outDir)).filter((f) => f.endsWith(".css"));
	if (cssFiles.length === 0) {
		throw new Error(`${label} emitted no CSS files.`);
	}
	const outputCss = (await Promise.all(cssFiles.map((f) => readFile(f, "utf8")))).join("\n");
	if (!outputCss.includes("[data-slot][hidden]")) {
		throw new Error(`${label} output CSS is missing upstream @ui-sdk/core/layer.css selector [data-slot][hidden].`);
	}
	const uiSdkLayer = outputCss.indexOf("ui-sdk");
	const tensquadsLayer = outputCss.indexOf("tensquads");
	if (uiSdkLayer === -1 || tensquadsLayer === -1 || uiSdkLayer > tensquadsLayer) {
		throw new Error(`${label} output CSS does not declare ui-sdk before tensquads.`);
	}
}

async function proveBundlers(fixtureDir) {
	const consumerCss = join(fixtureDir, "consumer.css");
	await writeFile(consumerCss, '@import "@tensquads/ui/layer.css";\n');
	const consumerEntry = join(fixtureDir, "consumer.mjs");
	await writeFile(
		consumerEntry,
		`import "./consumer.css";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Squadmate, SQUADMATES } from "@tensquads/ui/squadmates";
export function renderAll() {
	return renderToStaticMarkup(
		createElement(
			"div",
			null,
			SQUADMATES.flatMap((mate) => {
				const slug = mate.name.toLowerCase();
				return [
					createElement(Squadmate, { key: \`\${slug}-bust\`, agent: slug, state: "idle", size: 32 }),
					createElement(Squadmate, { key: \`\${slug}-full\`, agent: slug, state: "done", size: 64 }),
				];
			}),
		),
	);
}
`,
	);

	// 1. Vite consumer build (resolved from apps/preview's own Vite)
	const previewRequire = createRequire(join(root, "apps/preview/package.json"));
	const viteEntry = previewRequire.resolve("vite");
	const { build: viteBuild } = await import(pathToFileURL(viteEntry).href);
	const viteOut = join(fixtureDir, "dist-vite");
	await viteBuild({
		root: fixtureDir,
		base: "./",
		logLevel: "silent",
		build: {
			outDir: viteOut,
			emptyOutDir: true,
			assetsInlineLimit: 0,
			rollupOptions: {
				input: consumerEntry,
				preserveEntrySignatures: "exports-only",
				external: ["react", "react/jsx-runtime", "react-dom/server"],
				output: {
					format: "es",
					entryFileNames: "consumer.mjs",
					// Node also imports Vite's shared helpers when the consumer has lazy chunks.
					chunkFileNames: "assets/[name]-[hash].mjs",
				},
			},
		},
	});
	await verifyBundledUrls("Vite", join(viteOut, "consumer.mjs"), viteOut);
	await verifyBundledCss("Vite", viteOut);

	// 2. webpack 5 consumer build (Node API from root devDependency)
	const rootRequire = createRequire(join(root, "package.json"));
	const webpack = rootRequire("webpack");
	const webpackOut = join(fixtureDir, "dist-webpack");
	await new Promise((resolvePromise, rejectPromise) => {
		const compiler = webpack({
			mode: "production",
			context: fixtureDir,
			entry: consumerEntry,
			experiments: { outputModule: true, css: true },
			output: {
				path: webpackOut,
				filename: "consumer.mjs",
				cssFilename: "consumer.css",
				module: true,
				library: { type: "module" },
				publicPath: "",
				assetModuleFilename: "assets/[name]-[contenthash][ext]",
				clean: true,
			},
			externalsType: "module",
			externals: {
				react: "react",
				"react/jsx-runtime": "react/jsx-runtime",
				"react-dom/server": "react-dom/server",
			},
		});
		compiler.run((err, stats) => {
			compiler.close((closeErr) => {
				if (err || closeErr) return rejectPromise(err ?? closeErr);
				if (stats?.hasErrors()) {
					return rejectPromise(new Error(`webpack 5 build failed:\n${stats.toString("errors-only")}`));
				}
				resolvePromise();
			});
		});
	});
	await verifyBundledUrls("webpack 5", join(webpackOut, "consumer.mjs"), webpackOut);
	await verifyBundledCss("webpack 5", webpackOut);
}

// MapLibre loads with a dynamic import only: no module of the package imports it in a static way, so no entry
// reaches it, and the entry script of an app that shows a map does not hold it either.
async function proveLazyMap(fixtureDir, bundle) {
	const dist = join(fixtureDir, "node_modules/@tensquads/ui/packages/ui/dist");
	const modules = (await listFiles(dist)).filter((file) => file.endsWith(".js"));
	for (const file of modules) {
		const statics = parseModule(await readFile(file, "utf8")).body.filter((statement) =>
			statement.source?.value.startsWith("maplibre-gl"),
		);
		if (statics.length > 0) throw new Error(`${relative(dist, file)} imports MapLibre in a static way.`);
	}
	const chunks = await bundle(
		"map",
		`import { AreaMap } from "@tensquads/ui/react";
import { createRoot } from "react-dom/client";
const spot = { lat: 24.6935, lng: 46.685, label: "Your spot" };
const places = [
	{ id: "griddle", number: 1, name: "Griddle & Co.", lat: 24.6953, lng: 46.6816 },
	{ id: "stack", number: 2, name: "Stack & Bun", lat: 24.688, lng: 46.676 },
];
createRoot(document.body).render(<AreaMap spot={spot} places={places} />);
`,
	);
	const holdsMap = (chunk) => chunk.moduleIds.some((id) => /\/node_modules\/maplibre-gl\//.test(id));
	if (entryModules(chunks).some(holdsMap)) throw new Error("The entry script of a map screen contains MapLibre.");
	if (!chunks.some(holdsMap)) throw new Error("A map screen has no MapLibre chunk.");
	// The build of the app takes the worker file along, with no step from the app.
	const built = await listFiles(join(fixtureDir, "dist-map"));
	if (!built.some((file) => /maplibre-worker[^/]*\.mjs$/.test(file))) {
		throw new Error("A map screen build has no MapLibre worker file.");
	}
}

// The entry chunk and every chunk that it imports without a delay.
function entryModules(chunks) {
	const byName = new Map(chunks.map((chunk) => [chunk.fileName, chunk]));
	const loaded = new Set(chunks.filter((chunk) => chunk.isEntry).map((chunk) => chunk.fileName));
	for (const name of loaded) for (const next of byName.get(name).imports) if (byName.has(next)) loaded.add(next);
	return chunks.filter((chunk) => loaded.has(chunk.fileName));
}

// A simple screen must not pay for OpenUI or three.js, and tree shaking must keep the OpenUI registry.
async function proveTreeShaking(fixtureDir) {
	const previewRequire = createRequire(join(root, "apps/preview/package.json"));
	const { build } = await import(pathToFileURL(previewRequire.resolve("vite")).href);
	const bundle = async (name, code, external) => {
		const entry = join(fixtureDir, `${name}.jsx`);
		await writeFile(entry, code);
		const { output } = await build({
			root: fixtureDir,
			configFile: false,
			logLevel: "silent",
			build: {
				outDir: join(fixtureDir, `dist-${name}`),
				rollupOptions: {
					input: entry,
					external,
					preserveEntrySignatures: "exports-only",
					output: { entryFileNames: "[name].mjs", chunkFileNames: "[name]-[hash].mjs" },
				},
			},
		});
		return output.filter((item) => item.type === "chunk");
	};

	const screen = await bundle(
		"screen",
		`import { ApprovalCard, BarChart, Button, Card, PageHeader, StatTile, TaskQueue } from "@tensquads/ui/react";
import { createRoot } from "react-dom/client";
createRoot(document.body).render(
	<Card>{[ApprovalCard, BarChart, Button, PageHeader, StatTile, TaskQueue].map((Part) => Part.name)}</Card>,
);
`,
	);
	const entryChunks = entryModules(screen);

	const openui = await bundle(
		"openui",
		`import { createTensquadsLibrary, TensquadsRenderer } from "@tensquads/ui/openui";
import { renderToStaticMarkup } from "react-dom/server";
export const render = () => renderToStaticMarkup(<TensquadsRenderer stream='root = Button("Continue")' />);
export const count = () => Object.keys(createTensquadsLibrary("en").components).length;
`,
		[/^react($|[-/])/],
	);
	for (const [name, dependency, control] of [
		["OpenUI", /\/node_modules\/@openuidev\//, openui],
		["three.js", /\/node_modules\/three\//, screen],
		[
			"MapLibre",
			/\/node_modules\/maplibre-gl\//,
			await bundle("map-control", 'export { Map } from "maplibre-gl";\n'),
		],
	]) {
		const contributes = (chunk) =>
			chunk.moduleIds.some((id) => dependency.test(id) && chunk.modules[id].renderedLength > 0);
		if (entryChunks.some(contributes)) throw new Error(`The entry script of a simple screen contains ${name}.`);
		if (!control.some(contributes)) throw new Error(`The control bundle contains no rendered ${name} modules.`);
	}

	await proveLazyMap(fixtureDir, bundle);

	const installed = join(fixtureDir, "node_modules/@tensquads/ui/packages/ui/dist/react");
	const expected = (await listFiles(installed)).filter((file) => file.endsWith(".openui.js")).length;
	const built = await import(pathToFileURL(join(fixtureDir, "dist-openui/openui.mjs")).href);
	if (built.count() !== expected || !built.render().includes("Continue")) {
		throw new Error(`A bundled OpenUI app has ${built.count()} of ${expected} components or renders no stream.`);
	}
	console.log(`Tree shaking proof passed (${expected} OpenUI components, none in a simple screen).`);
}

// pnpm installs the same file, with no build and no build approval.
async function provePnpm() {
	const app = join(fixture, "pnpm-app");
	await mkdir(app, { recursive: true });
	await writeFile(join(app, "package.json"), '{ "private": true }\n');
	execFileSync("pnpm", ["add", tarball, "react@19.2.3", "react-dom@19.2.3"], { cwd: app, stdio: "inherit" });
	const list = execFileSync(join(app, "node_modules/.bin/tensquads-ui"), ["list"], { cwd: app, encoding: "utf8" });
	if (!list.includes("owner-home")) throw new Error("The pnpm install of the packed file lists no templates.");
	await stat(join(app, "node_modules/@tensquads/ui/packages/ui/dist/react/index.js"));
}

// A Vite app that holds every template, added and wired with what the command prints.
async function proveTemplates() {
	const app = join(fixture, "vite-app");
	await mkdir(join(app, "src"), { recursive: true });
	const json = async (path) => JSON.parse(await readFile(join(root, path), "utf8"));
	const { devDependencies } = await json("package.json");
	const preview = await json("apps/preview/package.json");
	const pinned = (name) => `${name}@${devDependencies[name] ?? preview.devDependencies[name]}`;
	await writeFile(join(app, "package.json"), '{ "private": true, "type": "module" }\n');
	execFileSync(
		"npm",
		[
			"install",
			"--ignore-scripts",
			"--no-audit",
			"--no-fund",
			tarball,
			...["react", "react-dom", "@types/react", "@types/react-dom", "typescript", "vite"].map(pinned),
		],
		{ cwd: app, stdio: "inherit" },
	);

	const docs = (...args) =>
		execFileSync(join(app, "node_modules/.bin/tensquads-ui"), ["docs", ...args], { cwd: app, encoding: "utf8" });
	if (!docs().includes("StatTile") || !docs("StatTile").startsWith("# StatTile")) {
		throw new Error("The packed tensquads-ui docs command does not print its index and pages.");
	}

	const screens = [];
	for (const { name, styles, pages } of addEveryTemplate(app)) {
		for (const [index, page] of pages.entries()) {
			const screen = `${name}-${index}.page`;
			screens.push(screen);
			await writeFile(join(app, "src", `${screen}.tsx`), `${styles.join("\n")}\n${page}\n`);
		}
	}
	await writeFile(
		join(app, "src/main.tsx"),
		`${screens.map((screen, index) => `import Page${index} from "./${screen}";`).join("\n")}
import { createRoot } from "react-dom/client";

const pages = [${screens.map((_, index) => `Page${index}`).join(", ")}];
const Page = pages[Number(location.hash.slice(1))] ?? Page0;
createRoot(document.body).render(<Page />);
`,
	);
	await writeFile(
		join(app, "index.html"),
		'<!doctype html><body><script type="module" src="/src/main.tsx"></script>\n',
	);
	await writeFile(
		join(app, "tsconfig.json"),
		JSON.stringify({
			compilerOptions: {
				target: "ES2022",
				lib: ["ES2022", "DOM", "DOM.Iterable"],
				module: "ESNext",
				moduleResolution: "Bundler",
				jsx: "react-jsx",
				strict: true,
				noEmit: true,
				noUnusedLocals: true,
				noUnusedParameters: true,
				verbatimModuleSyntax: true,
				skipLibCheck: true,
				types: ["vite/client"],
			},
			include: ["src"],
		}),
	);
	execFileSync(join(app, "node_modules/.bin/tsc"), ["-p", "tsconfig.json"], { cwd: app, stdio: "inherit" });
	execFileSync(join(app, "node_modules/.bin/vite"), ["build", "--logLevel", "warn"], { cwd: app, stdio: "inherit" });
	console.log(`Vite consumer proof passed (${screens.length} pages from tensquads-ui add).`);
}

let tarball;

try {
	const output = execFileSync("npm", ["pack", "--json", "--pack-destination", fixture], {
		cwd: root,
		encoding: "utf8",
	});
	const [{ filename, files }] = JSON.parse(output);
	await checkPackageContent(
		root,
		files.map(({ path }) => path),
	);
	tarball = join(fixture, filename);
	await readFile(tarball);
	execFileSync("npm", ["init", "-y"], { cwd: fixture, stdio: "ignore" });
	execFileSync("npm", ["install", "--ignore-scripts", tarball], { cwd: fixture, stdio: "inherit" });

	const packageJson = JSON.parse(await readFile(join(root, "package.json"), "utf8"));
	const installedPackage = join(fixture, "node_modules/@tensquads/ui");
	const sdkList = spawnSync("npm", ["ls", "@anthropic-ai/sdk", "--all", "--json", "--long"], {
		cwd: fixture,
		encoding: "utf8",
	});
	const sdkTree = JSON.parse(sdkList.stdout);
	const assertNoAnthropic = (node) => {
		for (const [name, dependency] of Object.entries(node.dependencies ?? {})) {
			if (name === "@anthropic-ai/sdk") {
				throw new Error("The optional Anthropic peer was installed without an explicit request.");
			}
			assertNoAnthropic(dependency);
		}
	};
	assertNoAnthropic(sdkTree);
	for (const packageName of ["@ui-sdk/core", "@ui-sdk/react"]) {
		await readFile(join(fixture, "node_modules", packageName, "package.json"), "utf8");
		const npmTree = JSON.parse(
			execFileSync("npm", ["ls", packageName, "--all", "--json", "--long"], { cwd: fixture, encoding: "utf8" }),
		);
		const locations = new Set();
		const visit = async (node) => {
			for (const [name, dependency] of Object.entries(node.dependencies ?? {})) {
				if (name === packageName) locations.add(await realpath(dependency.path));
				await visit(dependency);
			}
		};
		await visit(npmTree);
		if (locations.size !== 1)
			throw new Error(`Expected one ${packageName} copy, found ${[...locations].join(", ") || "none"}`);
	}
	const imports = [];
	for (const [path, target] of Object.entries(packageJson.exports)) {
		if (path.endsWith(".css")) {
			const specifier = `@tensquads/ui${path.slice(1)}`;
			const resolved = execFileSync(
				"node",
				[
					"--input-type=module",
					"-e",
					`import { fileURLToPath } from "node:url"; console.log(fileURLToPath(import.meta.resolve(${JSON.stringify(specifier)})));`,
				],
				{ cwd: fixture, encoding: "utf8" },
			).trim();
			const cssPath = join(installedPackage, target);
			if ((await realpath(resolved)) !== (await realpath(cssPath))) {
				throw new Error(`CSS export ${specifier} resolved to unexpected path: ${resolved}`);
			}
			const css = await readFile(cssPath, "utf8");
			for (const [, url] of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
				const fontPath = resolve(cssPath, "..", url);
				const packageRelativePath = relative(installedPackage, fontPath);
				if (packageRelativePath.startsWith("..") || packageRelativePath === "") {
					throw new Error(`CSS URL escapes the installed package: ${url}`);
				}
				await readFile(fontPath);
			}
			continue;
		}
		if (path === "./squadmates/portraits/*") {
			const resolved = execFileSync(
				"node",
				[
					"--input-type=module",
					"-e",
					'import { fileURLToPath } from "node:url"; console.log(fileURLToPath(import.meta.resolve("@tensquads/ui/squadmates/portraits/petra-bust-64.webp")));',
				],
				{ cwd: fixture, encoding: "utf8" },
			).trim();
			const realResolved = await realpath(resolved);
			const realPackage = await realpath(installedPackage);
			const rel = relative(realPackage, realResolved);
			if (rel.startsWith("..") || rel === "") {
				throw new Error(`Portrait export escaped installed package: ${realResolved}`);
			}
			const info = await stat(realResolved);
			if (!info.isFile() || info.size === 0) {
				throw new Error(`Portrait export resolved to an empty file: ${realResolved}`);
			}
			continue;
		}
		if (path === "./openui/server/anthropic") continue;
		imports.push(`import(${JSON.stringify(`@tensquads/ui${path.slice(1)}`)})`);
	}
	execFileSync("node", ["--input-type=module", "-e", `await Promise.all([${imports.join(",")}]);`], {
		cwd: fixture,
		stdio: "inherit",
	});
	execFileSync(
		"node",
		[
			"--input-type=module",
			"-e",
			'const icons = await import("@tensquads/ui/icons"); if (typeof icons.Icon !== "function" || !Array.isArray(icons.ICON_NAMES) || icons.ICON_NAMES.length === 0) throw new Error("Missing @tensquads/ui/icons exports.");',
		],
		{
			cwd: fixture,
			stdio: "inherit",
		},
	);
	execFileSync("npm", ["install", "--ignore-scripts", "@anthropic-ai/sdk@1.10.0"], {
		cwd: fixture,
		stdio: "inherit",
	});
	execFileSync("node", ["--input-type=module", "-e", 'await import("@tensquads/ui/openui/server/anthropic");'], {
		cwd: fixture,
		stdio: "inherit",
	});
	await proveBundlers(fixture);
	await proveTreeShaking(fixture);
	await proveTemplates();
	await provePnpm();
} finally {
	await rm(fixture, { recursive: true, force: true });
}
