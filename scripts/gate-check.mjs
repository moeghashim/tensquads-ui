import { execFile, execFileSync, spawnSync } from "node:child_process";
import { hash } from "node:crypto";
import {
	cpSync,
	lstatSync,
	mkdirSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	realpathSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, matchesGlob, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const checkedScript = "check:all";

function receiptPath(cwd, temp) {
	const root = realpathSync(cwd);
	const dir = join(realpathSync(temp), `tensquads-gate-${process.getuid()}`);
	if (dir === root || dir.startsWith(root + sep)) throw new Error("Receipt directory inside checkout");
	mkdirSync(dir, { recursive: true, mode: 0o700 });
	const stat = lstatSync(dir);
	if (!stat.isDirectory() || stat.uid !== process.getuid() || (stat.mode & 0o077) !== 0) {
		throw new Error("Expected a private receipt directory");
	}
	return join(dir, hash("sha256", root));
}

const outputDirectories = [
	"**/node_modules",
	"**/dist",
	"test-results",
	"playwright-report",
	".wrangler",
	"playwright/.cache",
	".worktrees",
	".review",
];
const outputExclusions = outputDirectories.map((path) => `:(exclude,glob)${path}/**`);

function hasAttributes(path) {
	return path === ".gitattributes" || path.endsWith("/.gitattributes");
}

function directoryNames(cwd, listing) {
	const names = [];
	function visit(path) {
		names.push(path);
		for (const entry of readdirSync(join(cwd, path), { withFileTypes: true })) {
			const child = path + entry.name;
			if (entry.isDirectory() && !outputDirectories.some((pattern) => matchesGlob(child, pattern)))
				visit(child + "/");
		}
	}
	for (const path of listing.split("\0")) {
		if (path.endsWith("/")) visit(path);
	}
	return names.sort();
}

// Seed a disposable index with Git's stat cache. Include staged, unstaged and
// non-ignored untracked changes without disturbing the caller's staged work.
function snapshot(cwd, file) {
	const dir = mkdtempSync(join(dirname(file), "snapshot-"));
	try {
		const gitPath = (name) =>
			execFileSync("git", ["rev-parse", "--path-format=absolute", "--git-path", name], {
				cwd,
				encoding: "utf8",
			}).trimEnd();
		const copy = join(dir, "index");
		cpSync(gitPath("index"), copy, { preserveTimestamps: true });
		const objects = join(dir, "objects");
		mkdirSync(objects);
		const options = {
			cwd,
			encoding: "utf8",
			env: {
				...process.env,
				GIT_INDEX_FILE: copy,
				GIT_OBJECT_DIRECTORY: objects,
				GIT_ALTERNATE_OBJECT_DIRECTORIES: gitPath("objects"),
			},
		};
		const git = (...args) => execFileSync("git", args, options);
		const config = git("config", "--null", "--list").split("\0");
		if (
			config.some((entry) => {
				const [key, value] = entry.split("\n");
				if (key === "core.autocrlf") return !["false", "no", "off", "0"].includes(value?.toLowerCase());
				return key === "core.eol" || key === "core.attributesfile";
			})
		)
			return undefined;
		if (lstatSync(gitPath("info/attributes"), { throwIfNoEntry: false })?.size) return undefined;

		// Git can silently skip changes to assume-unchanged or sparse entries.
		const entries = git("ls-files", "-v", "-z");
		if (entries.split("\0").some((entry) => entry && !entry.startsWith("H "))) {
			throw new Error("Cannot verify every index entry");
		}
		if (entries.split("\0").some((entry) => hasAttributes(entry.slice(2)))) return undefined;
		const others = ["--others", "--exclude-standard", "-z"];
		if (git("ls-files", ...others, "--", ":(glob)**/.gitattributes")) return undefined;
		const ignored = [];
		for (const path of git("ls-files", ...others, "--ignored", "--", ...outputExclusions).split("\0")) {
			if (!path) continue;
			const file = join(cwd, path);
			if (hasAttributes(path) || !lstatSync(file).isFile()) return undefined;
			ignored.push([path, hash("sha256", readFileSync(file))]);
		}
		git("add", "-A");
		const directories = git("ls-files", ...others, "--directory", "--", ...outputExclusions);
		const tree = git("write-tree").trim();
		const lock = hash("sha256", readFileSync(join(cwd, "pnpm-lock.yaml")));
		return hash("sha256", JSON.stringify([tree, lock, directoryNames(cwd, directories), ignored]));
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}

function optional(operation) {
	try {
		return operation();
	} catch (error) {
		if (error.code !== "ENOENT") console.warn("[gate] Receipt unavailable:", error.message);
		return undefined;
	}
}

async function pnpmVersion() {
	const { stdout } = await promisify(execFile)("pnpm", ["--version"]);
	return stdout.trim();
}

function run(script) {
	return spawnSync("pnpm", ["run", script], { stdio: "inherit" }).status ?? 1;
}

export async function gateCheck(
	step,
	{ cwd = process.cwd(), temp = tmpdir(), version = pnpmVersion, execute = run } = {},
) {
	if (step !== "test" && step !== "lint") throw new Error("Expected test or lint");
	const file = optional(() => receiptPath(cwd, temp));
	if (!file) return execute(step === "test" ? checkedScript : "check");

	// Overlap the version lookup with check:all. Never attest a tree that changed during the checks.
	const tool = version().catch(() => undefined);
	const before = optional(() => snapshot(cwd, file));
	const key = async () => {
		const pnpm = await tool;
		return before && pnpm && JSON.stringify([before, process.version, pnpm, "pnpm run", checkedScript]);
	};

	if (step === "test") {
		optional(() => rmSync(file, { force: true }));
		const status = execute(checkedScript);
		const receipt = await key();
		if (status === 0 && receipt && before === optional(() => snapshot(cwd, file))) {
			optional(() => writeFileSync(file, receipt, { flag: "wx", mode: 0o600 }));
		}
		return status;
	}

	const receipt = optional(() => {
		if (!lstatSync(file).isFile()) return undefined;
		return readFileSync(file, "utf8");
	});
	const hit = receipt && receipt === (await key());
	console.log(hit ? "[gate] Matching check:all receipt" : "[gate] Full lint checks required");
	return execute(hit ? "check:next" : "check");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	process.exitCode = await gateCheck(process.argv[2]);
}
