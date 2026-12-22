/**
 * Installs the Ubuntu packages that `playwright install --with-deps chromium` installs, for the CI e2e jobs.
 *
 * A directory that holds a complete set of `.deb` files (a cache hit) is installed with `dpkg`, with no
 * `apt-get update` and no download. Otherwise (a miss) apt downloads the packages and installs them, and
 * the files stay in the directory for the cache. Each attempt to download has a time limit, and the next
 * attempt uses the next Ubuntu mirror. apt checks the signatures as it always does.
 *
 * Usage: node scripts/ci-browser-packages.mjs [deb-dir]
 * Environment (for tests): APT_DIR, APT_ATTEMPT_SECONDS.
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
	chmodSync,
	existsSync,
	mkdirSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { homedir, tmpdir } from "node:os";
import { delimiter, join, resolve } from "node:path";

const dir = resolve(process.argv[2] ?? join(homedir(), ".cache/tensquads-debs"));
const manifestPath = join(dir, "manifest.json");
const aptDir = process.env.APT_DIR ?? "/etc/apt";
const attemptSeconds = Number(process.env.APT_ATTEMPT_SECONDS ?? 90);
const work = mkdtempSync(join(tmpdir(), "browser-packages-"));

const ubuntuUri = /^https?:\/\/([a-z0-9-]+\.)*(archive|security|ports)\.ubuntu\.com(\/|$)/;
const defaultMirrors =
	process.arch === "arm64"
		? ["http://ports.ubuntu.com/ubuntu-ports/"]
		: [
				"http://azure.archive.ubuntu.com/ubuntu/",
				"http://archive.ubuntu.com/ubuntu/",
				"http://security.ubuntu.com/ubuntu/",
			];

function run(command, args, options = {}) {
	const started = Date.now();
	const result = spawnSync(command, args, { stdio: "inherit", ...options });
	if (result.error) console.log(`${command}: ${result.error.message}`);
	return { status: result.status ?? 1, seconds: (Date.now() - started) / 1000 };
}

function asRoot(args, options) {
	return process.getuid?.() === 0 ? run(args[0], args.slice(1), options) : run("sudo", args, options);
}

const sha256 = (path) => createHash("sha256").update(readFileSync(path)).digest("hex");
const debFiles = () =>
	readdirSync(dir)
		.filter((file) => file.endsWith(".deb"))
		.sort();

/** The cached set, or the reason why it is not complete. */
function cachedSet() {
	if (!existsSync(manifestPath)) return { reason: "no cached set" };
	try {
		const { packages, files } = JSON.parse(readFileSync(manifestPath, "utf8"));
		const names = Object.keys(files).sort();
		if (!packages.length) return { reason: "the list of packages is empty" };
		if (JSON.stringify(names) !== JSON.stringify(debFiles())) return { reason: "files are missing or extra" };
		const changed = names.find((name) => sha256(join(dir, name)) !== files[name]);
		if (changed) return { reason: `${changed} changed` };
		return { packages, files: names };
	} catch (error) {
		return { reason: `the manifest cannot be read (${error.message})` };
	}
}

function installed(packages) {
	// biome-ignore lint/suspicious/noTemplateCurlyInString: a dpkg-query format, not a template.
	const result = spawnSync("dpkg-query", ["-W", "-f=${db:Status-Status}\\n", ...packages], { encoding: "utf8" });
	const states = (result.stdout ?? "").split("\n").filter(Boolean);
	return result.status === 0 && states.length === packages.length && states.every((state) => state === "installed");
}

const noninteractive = ["env", "DEBIAN_FRONTEND=noninteractive"];

function installCached({ packages, files }) {
	if (files.length) {
		const paths = files.map((file) => join(dir, file));
		// apt deconfigures a package for a moment when an upgrade needs it (`Breaks`). dpkg alone needs the flag.
		const flags = ["--auto-deconfigure", "--force-confdef", "--force-confold"];
		const dpkg = ["dpkg", ...flags, "--install", ...paths];
		if (asRoot([...noninteractive, ...dpkg]).status !== 0) return false;
	}
	return installed(packages);
}

/** The package list of the pinned Playwright: its dry run asks `apt-get` about exactly these packages. */
function playwrightPackages() {
	const bin = join(work, "bin");
	const log = join(work, "apt-get-arguments");
	mkdirSync(bin);
	writeFileSync(join(bin, "apt-get"), `#!/bin/sh\nprintf '%s\\n' "$@" > '${log}'\n`, { mode: 0o755 });
	const env = { ...process.env, PATH: `${bin}${delimiter}${process.env.PATH}` };
	const { status } = run("pnpm", ["exec", "playwright", "install-deps", "--dry-run", "chromium"], { env });
	const args = existsSync(log) ? readFileSync(log, "utf8").split("\n").filter(Boolean) : [];
	const packages = args.slice(args.indexOf("--no-install-recommends") + 1);
	const valid =
		args.includes("--no-install-recommends") && packages.every((name) => /^[a-z0-9][a-z0-9+.-]*$/.test(name));
	if (status !== 0 || !valid || !packages.length) throw new Error("Cannot read the package list from Playwright.");
	return packages;
}

/** The active apt source files of this machine. */
function sourceFiles() {
	const parts = join(aptDir, "sources.list.d");
	const files = existsSync(parts)
		? readdirSync(parts)
				.filter((file) => /\.(list|sources)$/.test(file))
				.map((file) => ({ name: `sources.list.d/${file}`, path: join(parts, file) }))
		: [];
	const main = join(aptDir, "sources.list");
	if (existsSync(main)) files.push({ name: "sources.list", path: main });
	return files.map((file) => ({ ...file, text: readFileSync(file.path, "utf8") }));
}

/** An Ubuntu archive address, or a mirror list that apt reads from a file. */
const sourceUri = /(?:mirror\+file:|https?:\/\/(?:[a-z0-9-]+\.)*(?:archive|security|ports)\.ubuntu\.com)[^\s\]]*/g;

/** The mirrors of this machine first, then the Ubuntu defaults. */
function mirrors(sources) {
	const found = [];
	const active = sources.flatMap(({ text }) => text.split("\n").filter((line) => !line.trim().startsWith("#")));
	for (const uri of active.flatMap((line) => line.match(sourceUri) ?? [])) {
		if (!uri.startsWith("mirror+file:")) {
			found.push(uri);
			continue;
		}
		const list = uri.slice("mirror+file:".length).replace(/^\/etc\/apt(?=\/)/, aptDir);
		if (existsSync(list))
			found.push(
				...readFileSync(list, "utf8")
					.split("\n")
					.map((line) => line.split(/\s/)[0]),
			);
	}
	const all = [...found, ...defaultMirrors].filter((uri) => ubuntuUri.test(uri));
	return [...new Set(all.map((uri) => `${uri.replace(/\/+$/, "")}/`))];
}

/** A copy of the apt sources that names one mirror. The files of the machine do not change. */
function aptOptions(sources, mirror, attempt) {
	const root = join(work, `attempt-${attempt}`);
	mkdirSync(join(root, "sources.list.d"), { recursive: true });
	writeFileSync(join(root, "sources.list"), "");
	for (const { name, text } of sources) writeFileSync(join(root, name), text.replace(sourceUri, mirror));
	return [
		`Dir::Etc::sourcelist=${join(root, "sources.list")}`,
		`Dir::Etc::sourceparts=${join(root, "sources.list.d")}`,
		`Dir::Cache::Archives=${dir}`,
		// Without this, `apt-get update` succeeds with old indexes when a mirror does not answer.
		"APT::Update::Error-Mode=any",
		"APT::Keep-Downloaded-Packages=true",
		"Acquire::Languages=none",
		"DPkg::Lock::Timeout=60",
	].flatMap((option) => ["-o", option]);
}

function emptyDirectory() {
	if (existsSync(dir)) asRoot(["rm", "-rf", dir]);
	mkdirSync(join(dir, "partial"), { recursive: true });
}

/** Leaves only files that the runner user can read, for the cache step. */
function release() {
	asRoot(["rm", "-rf", join(dir, "partial"), join(dir, "lock")]);
	asRoot(["chown", "-R", `${process.getuid?.()}:${process.getgid?.()}`, dir]);
	chmodSync(dir, 0o755);
}

function installFromApt(systemChanged) {
	const packages = playwrightPackages();
	const sources = sourceFiles();
	const list = mirrors(sources);
	const attempts = Math.max(3, list.length);
	// A failed install leaves some packages behind, so a later download is not the complete set.
	let partlyInstalled = systemChanged;
	for (let attempt = 1; attempt <= attempts; attempt++) {
		const mirror = list[(attempt - 1) % list.length];
		console.log(`Attempt ${attempt}/${attempts} with ${mirror}, limit ${attemptSeconds} s.`);
		emptyDirectory();
		const options = aptOptions(sources, mirror, attempt);
		const install = ["install", "-y", "--no-install-recommends", "--fix-broken"];
		let left = attemptSeconds;
		let downloaded = true;
		for (const command of [["update"], [...install, "--download-only", ...packages]]) {
			const limit = ["timeout", "--kill-after=10", `${Math.max(1, Math.ceil(left))}`];
			const { status, seconds } = asRoot([...limit, ...noninteractive, "apt-get", ...options, ...command]);
			left -= seconds;
			if (status !== 0) {
				console.log(status === 124 ? `The time limit of attempt ${attempt} passed.` : `apt-get exited ${status}.`);
				downloaded = false;
				break;
			}
		}
		if (!downloaded) continue;
		asRoot(["rm", "-rf", join(dir, "partial"), join(dir, "lock")]);
		const files = Object.fromEntries(debFiles().map((file) => [file, sha256(join(dir, file))]));
		mkdirSync(join(dir, "partial"));
		// The files are here, so this needs no network and has no time limit that could cut dpkg.
		const done = asRoot([...noninteractive, "apt-get", ...options, ...install, "--no-download", ...packages]);
		if (done.status !== 0 || !installed(packages)) {
			console.log(`The downloaded files of attempt ${attempt} did not install.`);
			partlyInstalled = true;
			continue;
		}
		if (partlyInstalled) {
			console.log("This run does not save its files, because they may not be complete.");
			asRoot(["rm", "-rf", dir]);
			return;
		}
		release();
		writeFileSync(manifestPath, JSON.stringify({ packages, files }, null, "\t"));
		console.log(`Installed ${packages.length} packages and kept ${Object.keys(files).length} files in ${dir}.`);
		return;
	}
	asRoot(["rm", "-rf", dir]);
	throw new Error(`The browser packages did not install in ${attempts} attempts.`);
}

try {
	const cached = cachedSet();
	const started = Date.now();
	if (cached.files && installCached(cached)) {
		const seconds = ((Date.now() - started) / 1000).toFixed(1);
		console.log(`Cache hit: installed ${cached.files.length} cached files with dpkg in ${seconds} s.`);
	} else {
		console.log(`Cache miss: ${cached.reason ?? "the cached files did not install"}.`);
		installFromApt(Boolean(cached.files));
	}
} catch (error) {
	console.error(error.message);
	process.exitCode = 1;
} finally {
	rmSync(work, { recursive: true, force: true });
}
