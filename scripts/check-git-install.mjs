import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));

const workspace = process.env.GITHUB_WORKSPACE;
const commit = process.env.GIT_INSTALL_SHA;
if (!workspace || !commit) {
	console.error("Set GITHUB_WORKSPACE and GIT_INSTALL_SHA to check the git install fixture.");
	process.exit(1);
}
const gitDependency = `git+file://${workspace}#${commit}`;

const previewOnlyPackages = [
	"wrangler",
	"vite",
	"@tanstack/react-start",
	"@tanstack/react-router",
	"@cloudflare/vite-plugin",
	"@vitejs/plugin-react",
];

const runIn = (cwd, command, args) => {
	const result = spawnSync(command, args, { cwd, stdio: "inherit", env: process.env });
	if (result.status !== 0) process.exit(result.status ?? 1);
};

async function assertNoPreviewPackages(fixtureDir, label) {
	const nodeModulesDir = join(fixtureDir, "node_modules");
	for (const pkg of previewOnlyPackages) {
		const exists = await stat(join(nodeModulesDir, pkg)).then(
			() => true,
			() => false,
		);
		if (exists) {
			throw new Error(`${label} installed preview-only package "${pkg}" into consumer node_modules.`);
		}
	}
	const pnpmStoreDir = join(nodeModulesDir, ".pnpm");
	const pnpmEntries = await readdir(pnpmStoreDir).catch(() => []);
	for (const pkg of previewOnlyPackages) {
		const prefix = `${pkg.replace("/", "+")}@`;
		if (pnpmEntries.some((entry) => entry.startsWith(prefix))) {
			throw new Error(`${label} installed preview-only package "${pkg}" into consumer .pnpm store.`);
		}
	}
}

async function verifyCopyPortraitsBin(fixtureDir, label) {
	const binPath = join(fixtureDir, "node_modules/.bin/tensquads-ui");
	const shippedDir = join(fixtureDir, "node_modules/@tensquads/ui/packages/ui/dist/squadmates/portraits");
	const shipped = (await readdir(shippedDir)).filter((name) => name.endsWith(".webp")).sort();
	if (shipped.length === 0) {
		throw new Error(`${label} shipped no portrait .webp files in ${shippedDir}.`);
	}
	const targetDir = join(fixtureDir, "public/squadmates/portraits");
	runIn(fixtureDir, binPath, ["copy-portraits", targetDir]);
	const copied = (await readdir(targetDir)).filter((name) => name.endsWith(".webp")).sort();
	if (copied.length !== shipped.length || copied.some((name, index) => name !== shipped[index])) {
		throw new Error(
			`${label} tensquads-ui copy-portraits copied ${copied.length} files, expected ${shipped.length}.`,
		);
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

async function verifyLayerCssBundle(fixtureDir, label) {
	const consumerCss = join(fixtureDir, "consumer-layer.css");
	const consumerEntry = join(fixtureDir, "consumer-layer.mjs");
	await writeFile(consumerCss, '@import "@tensquads/ui/layer.css";\n');
	await writeFile(consumerEntry, 'import "./consumer-layer.css";\n');
	const previewRequire = createRequire(join(root, "apps/preview/package.json"));
	const viteEntry = previewRequire.resolve("vite");
	const { build: viteBuild } = await import(pathToFileURL(viteEntry).href);
	const outDir = join(fixtureDir, "dist-layer");
	await viteBuild({
		root: fixtureDir,
		base: "./",
		logLevel: "silent",
		build: {
			outDir,
			emptyOutDir: true,
			rollupOptions: {
				input: consumerEntry,
				output: { format: "es", entryFileNames: "consumer-layer.mjs" },
			},
		},
	});
	const cssFiles = (await listFiles(outDir)).filter((f) => f.endsWith(".css"));
	if (cssFiles.length === 0) {
		throw new Error(`${label} emitted no CSS files when bundling @tensquads/ui/layer.css.`);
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

const fixture = await mkdtemp(join(tmpdir(), "tensquads-ui-git-install-"));
const run = (command, args) => runIn(fixture, command, args);

try {
	run("npm", ["init", "-y"]);
	run("npm", ["install", gitDependency, "react@19", "react-dom@19"]);
	const packageJsonPath = join(fixture, "node_modules/@tensquads/ui/package.json");
	const packageJson = JSON.parse(await readFile(packageJsonPath, "utf8"));
	const distPath = join(fixture, "node_modules/@tensquads/ui/packages/ui/dist");
	await stat(distPath);
	await assertNoPreviewPackages(fixture, "npm");
	const sdkList = spawnSync("npm", ["ls", "@anthropic-ai/sdk", "--all", "--json", "--long"], {
		cwd: fixture,
		encoding: "utf8",
		env: process.env,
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
	for (const [subpath, target] of Object.entries(packageJson.exports)) {
		if (subpath === "./squadmates/portraits/*") {
			run(process.execPath, [
				"--input-type=module",
				"-e",
				'import { statSync } from "node:fs"; import { fileURLToPath } from "node:url"; const file = fileURLToPath(import.meta.resolve("@tensquads/ui/squadmates/portraits/petra-bust-64.webp")); const info = statSync(file); if (!info.isFile() || info.size === 0) throw new Error("Empty portrait file: " + file);',
			]);
			continue;
		}
		const moduleSpecifier = subpath === "." ? "@tensquads/ui" : `@tensquads/ui/${subpath.slice(2)}`;
		const entry = typeof target === "string" ? target : (target.import ?? target.default);
		const path = join(fixture, "node_modules/@tensquads/ui", entry);
		await stat(path);
		if (!entry.endsWith(".css")) {
			if (subpath === "./openui/server/anthropic") continue;
			run(process.execPath, ["--input-type=module", "-e", `await import(${JSON.stringify(moduleSpecifier)});`]);
		}
	}
	run("npm", ["install", "@anthropic-ai/sdk@1.10.0"]);
	run(process.execPath, ["--input-type=module", "-e", 'await import("@tensquads/ui/openui/server/anthropic");']);
	await verifyCopyPortraitsBin(fixture, "npm");
	await verifyLayerCssBundle(fixture, "npm git-install");
	console.log("Git dependency install built dist, omitted preview-only packages, and resolved every public subpath.");
} finally {
	await rm(fixture, { recursive: true, force: true });
}

const pnpmFixture = await mkdtemp(join(tmpdir(), "tensquads-ui-pnpm-git-install-"));

try {
	await writeFile(
		join(pnpmFixture, "package.json"),
		JSON.stringify(
			{
				name: "tensquads-ui-pnpm-fixture",
				private: true,
				dependencies: {
					react: "^19",
					"react-dom": "^19",
				},
			},
			null,
			2,
		),
	);
	await writeFile(
		join(pnpmFixture, "pnpm-workspace.yaml"),
		`onlyBuiltDependencies:\n  - ${JSON.stringify(`@tensquads/ui@${gitDependency}`)}\n`,
	);
	const storeParent = join(pnpmFixture, "store-root/node_modules/.bin");
	await mkdir(storeParent, { recursive: true });
	const storeDir = join(storeParent, "store");
	runIn(pnpmFixture, "npx", ["--yes", "pnpm@10.34.9", "add", gitDependency, "--store-dir", storeDir]);
	await stat(join(pnpmFixture, "node_modules/@tensquads/ui/packages/ui/dist"));
	await assertNoPreviewPackages(pnpmFixture, "pnpm");
	await verifyCopyPortraitsBin(pnpmFixture, "pnpm");
	await verifyLayerCssBundle(pnpmFixture, "pnpm git-install");
	console.log(
		"pnpm 10.34.9 git dependency install built dist under a node_modules store path with no preview packages.",
	);
} finally {
	await rm(pnpmFixture, { recursive: true, force: true });
}
