import { execFileSync, spawnSync } from "node:child_process";
import { mkdtemp, readdir, readFile, realpath, rm, stat, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const fixture = await mkdtemp(join(tmpdir(), "tensquads-ui-pack-"));

function collectImageUrls(node, urls) {
	if (!node || typeof node !== "object") return;
	if (Array.isArray(node)) {
		for (const item of node) collectImageUrls(item, urls);
		return;
	}
	if (node.type === "img" && node.props) {
		if (typeof node.props.src === "string") urls.add(node.props.src);
		if (typeof node.props.srcSet === "string") {
			for (const candidate of node.props.srcSet.split(",")) {
				const url = candidate.trim().split(/\s+/)[0];
				if (url) urls.add(url);
			}
		}
	}
	if (node.props?.children) collectImageUrls(node.props.children, urls);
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

async function proveBundlers(fixtureDir) {
	const consumerEntry = join(fixtureDir, "consumer.mjs");
	await writeFile(
		consumerEntry,
		`import { Squadmate, SQUADMATES } from "@tensquads/ui/squadmates";
export function renderAll() {
	return SQUADMATES.flatMap((mate) => {
		const slug = mate.name.toLowerCase();
		return [
			Squadmate({ agent: slug, state: "idle", size: 32 }),
			Squadmate({ agent: slug, state: "done", size: 64 }),
		];
	});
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
				external: ["react", "react/jsx-runtime"],
				output: {
					format: "es",
					entryFileNames: "consumer.mjs",
				},
			},
		},
	});
	await verifyBundledUrls("Vite", join(viteOut, "consumer.mjs"), viteOut);

	// 2. webpack 5 consumer build (Node API from root devDependency)
	const rootRequire = createRequire(join(root, "package.json"));
	const webpack = rootRequire("webpack");
	const webpackOut = join(fixtureDir, "dist-webpack");
	await new Promise((resolvePromise, rejectPromise) => {
		const compiler = webpack({
			mode: "production",
			context: fixtureDir,
			entry: consumerEntry,
			experiments: { outputModule: true },
			output: {
				path: webpackOut,
				filename: "consumer.mjs",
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
}

try {
	const output = execFileSync("npm", ["pack", "--json", "--pack-destination", fixture], {
		cwd: root,
		encoding: "utf8",
	});
	const [{ filename, files }] = JSON.parse(output);
	const testFilePattern = /(?:^|\/)(?:__tests__|tests?)(?:\/|$)|(?:\.test|\.spec|test-setup)\.[cm]?[jt]sx?$/i;
	const testFiles = files.map(({ path }) => path).filter((path) => testFilePattern.test(path));
	if (testFiles.length > 0) {
		throw new Error(`Package tarball includes test files: ${testFiles.join(", ")}`);
	}
	const tarball = join(fixture, filename);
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
			const cssPath = join(installedPackage, target);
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
		if (path === "./openui/server/anthropic") continue;
		imports.push(`import(${JSON.stringify(`@tensquads/ui${path.slice(1)}`)})`);
	}
	execFileSync("node", ["--input-type=module", "-e", `await Promise.all([${imports.join(",")}]);`], {
		cwd: fixture,
		stdio: "inherit",
	});
	execFileSync("npm", ["install", "--ignore-scripts", "@anthropic-ai/sdk@1.10.0"], {
		cwd: fixture,
		stdio: "inherit",
	});
	execFileSync("node", ["--input-type=module", "-e", 'await import("@tensquads/ui/openui/server/anthropic");'], {
		cwd: fixture,
		stdio: "inherit",
	});
	await proveBundlers(fixture);
} finally {
	await rm(fixture, { recursive: true, force: true });
}
