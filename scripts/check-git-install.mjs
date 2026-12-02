import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const workspace = process.env.GITHUB_WORKSPACE;
const commit = process.env.GIT_INSTALL_SHA;
if (!workspace || !commit) {
	console.error("Set GITHUB_WORKSPACE and GIT_INSTALL_SHA to check the git install fixture.");
	process.exit(1);
}
const gitDependency = `git+file://${workspace}#${commit}`;

const runIn = (cwd, command, args) => {
	const result = spawnSync(command, args, { cwd, stdio: "inherit", env: process.env });
	if (result.status !== 0) process.exit(result.status ?? 1);
};

const fixture = await mkdtemp(join(tmpdir(), "tensquads-ui-git-install-"));
const run = (command, args) => runIn(fixture, command, args);

try {
	run("npm", ["init", "-y"]);
	run("npm", ["install", gitDependency, "react@19", "react-dom@19"]);
	const packageJsonPath = join(fixture, "node_modules/@tensquads/ui/package.json");
	const packageJson = JSON.parse(await readFile(packageJsonPath, "utf8"));
	const distPath = join(fixture, "node_modules/@tensquads/ui/packages/ui/dist");
	await stat(distPath);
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
	console.log("Git dependency install built dist and resolved every public subpath.");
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
	const pnpmCheck = spawnSync("pnpm", ["--version"], { cwd: pnpmFixture, encoding: "utf8", env: process.env });
	const hasPnpm10 = pnpmCheck.status === 0 && pnpmCheck.stdout.trim().startsWith("10.");
	const pnpmCommand = hasPnpm10 ? "pnpm" : "npx";
	const pnpmArgs = hasPnpm10
		? ["add", gitDependency, "--store-dir", storeDir]
		: ["--yes", "pnpm@10", "add", gitDependency, "--store-dir", storeDir];
	runIn(pnpmFixture, pnpmCommand, pnpmArgs);
	await stat(join(pnpmFixture, "node_modules/@tensquads/ui/packages/ui/dist"));
	console.log("pnpm 10 git dependency install built dist under a node_modules store path.");
} finally {
	await rm(pnpmFixture, { recursive: true, force: true });
}
