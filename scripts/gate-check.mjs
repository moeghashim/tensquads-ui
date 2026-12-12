import { execFile, execFileSync, spawnSync } from "node:child_process";
import { createHash, hash } from "node:crypto";
import {
	lstatSync,
	mkdirSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	readlinkSync,
	realpathSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve, sep } from "node:path";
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

function snapshot(cwd, file) {
	const dir = mkdtempSync(join(dirname(file), "snapshot-"));
	try {
		const settings = join(dir, "settings");
		mkdirSync(settings);
		const env = {
			PATH: process.env.PATH,
			HOME: settings,
			XDG_CONFIG_HOME: settings,
			GIT_CONFIG_NOSYSTEM: "1",
			GIT_ATTR_NOSYSTEM: "1",
			GIT_CONFIG_GLOBAL: "/dev/null",
		};
		const options = { cwd, encoding: "utf8", env };
		const git = (...args) => execFileSync("git", args, options);
		const gitPath = (name) => git("rev-parse", "--path-format=absolute", "--git-path", name).trimEnd();
		const config = git("config", "--null", "--list").split("\0");
		if (
			config.some((entry) => {
				const [key, value] = entry.split("\n");
				if (key === "core.autocrlf") return !["false", "no", "off", "0"].includes(value?.toLowerCase());
				return key === "core.eol" || key === "core.attributesfile" || key === "core.excludesfile";
			})
		)
			return undefined;
		if (lstatSync(gitPath("info/attributes"), { throwIfNoEntry: false })?.size) return undefined;

		const exclude = gitPath("info/exclude");
		if (
			lstatSync(exclude, { throwIfNoEntry: false }) &&
			readFileSync(exclude, "utf8")
				.split("\n")
				.some((line) => line.trim() && !line.startsWith("#"))
		)
			return undefined;

		if (
			git(
				"ls-files",
				"--others",
				"--ignored",
				"--exclude-standard",
				"--directory",
				"-z",
				"--",
				"design",
				":(glob)templates/*/**",
			) ||
			git("ls-files", "--others", "--ignored", "--exclude-standard", "-z", "--", "packages/ui/src")
				.split("\0")
				.some((path) => /\.(?:css|js|jsx|mjs|cjs|ts|tsx|mts|cts)$/.test(path))
		) {
			return undefined;
		}
		// Git can silently skip changes to assume-unchanged or sparse entries.
		const entries = git("ls-files", "-v", "--cached", "--others", "--exclude-standard", "-z");
		const directories = new Map();
		function directoryEntries(parent) {
			if (!directories.has(parent)) {
				const entries = readdirSync(parent, { withFileTypes: true });
				directories.set(parent, new Map(entries.map((entry) => [entry.name, entry])));
			}
			return directories.get(parent);
		}
		const indexEntries = [];
		const algorithm = git("rev-parse", "--show-object-format").trim();
		for (const entry of entries.split("\0")) {
			if (!entry) continue;
			if (!entry.startsWith("H ") && !entry.startsWith("? ")) return undefined;
			const path = entry.slice(2);
			if (path.includes("\uFFFD")) return undefined;
			const filePath = join(cwd, path);
			const stat = lstatSync(filePath, { throwIfNoEntry: false });
			if (!stat) continue;
			if (path === ".gitattributes" || path.endsWith("/.gitattributes")) return undefined;
			if (!stat.isFile() && !stat.isSymbolicLink()) return undefined;
			let diskPath = cwd;
			for (const component of path.split("/")) {
				if (!directories.has(diskPath) && lstatSync(join(diskPath, ".gitattributes"), { throwIfNoEntry: false }))
					return undefined;
				if (!directoryEntries(diskPath).has(component)) return undefined;
				diskPath = join(diskPath, component);
			}
			const symlink = stat.isSymbolicLink();
			const bytes = symlink ? readlinkSync(filePath, { encoding: "buffer" }) : readFileSync(filePath);
			const mode = symlink ? "120000" : stat.mode & 0o100 ? "100755" : "100644";
			const blob = createHash(algorithm).update(`blob ${bytes.length}\0`).update(bytes).digest("hex");
			indexEntries.push(`${mode} ${blob}\t${path}\0`);
		}
		const objects = join(dir, "objects");
		mkdirSync(objects);
		env.GIT_ALTERNATE_OBJECT_DIRECTORIES = gitPath("objects");
		env.GIT_OBJECT_DIRECTORY = objects;
		env.GIT_INDEX_FILE = join(dir, "index");
		execFileSync("git", ["update-index", "-z", "--index-info"], { ...options, input: indexEntries.join("") });
		const tree = git("write-tree", "--missing-ok").trim();
		const lock = hash("sha256", readFileSync(join(cwd, "pnpm-lock.yaml")));
		const templates = Array.from(directoryEntries(join(cwd, "templates")).values())
			.filter((entry) => entry.isDirectory())
			.map((entry) => entry.name)
			.sort();
		return hash("sha256", JSON.stringify([tree, lock, templates]));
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
