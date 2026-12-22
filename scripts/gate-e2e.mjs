import { execFileSync, spawnSync } from "node:child_process";
import { createServer } from "node:net";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SELECT_SCRIPT = resolve(DEFAULT_ROOT, "scripts/e2e-select.mjs");
const BASE_BRANCH_RE = /^(?:origin\/)?(?:main|v\d+\.\d+-.+)$/;
const MILESTONE_BRANCH_RE = /^(?:origin\/)?v\d+\.\d+-.+$/;
const FILTER_ENV_KEYS = ["SMOKE_ROUTES", "E2E_ROUTES", "OPENUI_COMPONENTS"];
const VALID_MODES = new Set(["none", "selected", "full"]);

function defaultGit(args, cwd) {
	return execFileSync("git", args, {
		cwd,
		encoding: "utf8",
		stdio: ["ignore", "pipe", "pipe"],
	}).trim();
}

export function isCandidateBaseBranch(refName) {
	return BASE_BRANCH_RE.test(refName);
}

function compareCandidates(a, b) {
	if (a.distance !== b.distance) return a.distance - b.distance;
	if (a.isMilestone !== b.isMilestone) return a.isMilestone ? -1 : 1;
	if (a.isRemote !== b.isRemote) return a.isRemote ? 1 : -1;
	if (a.ref > b.ref) return -1;
	if (a.ref < b.ref) return 1;
	return 0;
}

export function chooseBase({ cwd = DEFAULT_ROOT, git = defaultGit } = {}) {
	let currentBranch = null;
	try {
		const branch = git(["symbolic-ref", "--short", "HEAD"], cwd);
		if (branch) currentBranch = branch;
	} catch {
		currentBranch = null;
	}

	let refsOutput = "";
	try {
		refsOutput = git(["for-each-ref", "--format=%(refname:short)", "refs/heads", "refs/remotes/origin"], cwd);
	} catch {
		return null;
	}

	const refs = [
		...new Set(
			refsOutput
				.split(/\r?\n/)
				.map((line) => line.trim())
				.filter(Boolean),
		),
	];

	const candidates = [];
	for (const ref of refs) {
		if (!isCandidateBaseBranch(ref)) continue;
		if (currentBranch && (ref === currentBranch || ref === `origin/${currentBranch}`)) continue;

		let mergeBase;
		let countRaw;
		try {
			mergeBase = git(["merge-base", ref, "HEAD"], cwd);
			if (!mergeBase) continue;
			countRaw = git(["rev-list", "--count", `${mergeBase}..HEAD`], cwd);
		} catch {
			continue;
		}

		const distance = Number.parseInt(countRaw, 10);
		if (!Number.isFinite(distance) || distance < 0) continue;

		candidates.push({
			ref,
			mergeBase,
			distance,
			isMilestone: MILESTONE_BRANCH_RE.test(ref),
			isRemote: ref.startsWith("origin/"),
		});
	}

	if (candidates.length === 0) return null;
	candidates.sort(compareCandidates);
	return candidates[0];
}

function defaultRunSelector(args, cwd) {
	return execFileSync(process.execPath, [SELECT_SCRIPT, ...args], {
		cwd,
		encoding: "utf8",
		maxBuffer: 10 * 1024 * 1024,
		stdio: ["ignore", "pipe", "pipe"],
	});
}

function isValidPlan(value) {
	if (!value || typeof value !== "object") return false;
	if (!VALID_MODES.has(value.mode)) return false;
	if (!Array.isArray(value.specs) || !value.specs.every((item) => typeof item === "string")) return false;
	return true;
}

export function readPlan({ baseSha, cwd = DEFAULT_ROOT, runSelector = defaultRunSelector } = {}) {
	if (!baseSha) return null;
	let stdout;
	try {
		stdout = runSelector(["--event", "pull_request", "--base", baseSha], cwd);
	} catch {
		return null;
	}

	try {
		const parsed = JSON.parse(stdout);
		if (!isValidPlan(parsed)) return null;
		return parsed;
	} catch {
		return null;
	}
}

export function buildPlaywrightInvocation(plan, baseEnv = process.env) {
	const env = { ...baseEnv };
	for (const key of FILTER_ENV_KEYS) {
		delete env[key];
	}

	if (!plan) {
		return {
			mode: "full",
			run: true,
			command: "pnpm",
			args: ["exec", "playwright", "test"],
			specs: [],
			env,
			envOverrides: {},
			fallbackReason: "no base or plan available",
		};
	}

	if (plan.mode === "none") {
		return {
			mode: "none",
			run: false,
			command: null,
			args: [],
			specs: [],
			env,
			envOverrides: {},
			fallbackReason: null,
		};
	}

	if (plan.mode === "selected" && plan.specs.length > 0) {
		const envOverrides = {};
		if (Array.isArray(plan.smokeRoutes) && plan.smokeRoutes.length > 0) {
			envOverrides.SMOKE_ROUTES = JSON.stringify(plan.smokeRoutes);
		}
		if (Array.isArray(plan.crawlRoutes) && plan.crawlRoutes.length > 0) {
			envOverrides.E2E_ROUTES = JSON.stringify(plan.crawlRoutes);
		}
		if (Array.isArray(plan.openuiComponents) && plan.openuiComponents.length > 0) {
			envOverrides.OPENUI_COMPONENTS = JSON.stringify(plan.openuiComponents);
		}
		Object.assign(env, envOverrides);

		return {
			mode: "selected",
			run: true,
			command: "pnpm",
			args: ["exec", "playwright", "test", ...plan.specs],
			specs: [...plan.specs],
			env,
			envOverrides,
			fallbackReason: null,
		};
	}

	return {
		mode: "full",
		run: true,
		command: "pnpm",
		args: ["exec", "playwright", "test"],
		specs: Array.isArray(plan.specs) ? [...plan.specs] : [],
		env,
		envOverrides: {},
		fallbackReason: plan.mode === "selected" ? "selected plan had no specs" : null,
	};
}

export function parseArgs(argv) {
	let dryRun = false;
	for (const arg of argv) {
		if (arg === "--dry-run") {
			dryRun = true;
		} else {
			throw new Error(`Unknown argument: ${arg}`);
		}
	}
	return { dryRun };
}

function defaultRunCommand(command, args, { cwd, env }) {
	const result = spawnSync(command, args, {
		cwd,
		env,
		stdio: "inherit",
	});
	if (typeof result.status === "number") return result.status;
	return 1;
}

export function chooseFreePort() {
	return new Promise((resolvePort, reject) => {
		const server = createServer();
		server.once("error", reject);
		server.listen(0, "127.0.0.1", () => {
			const { port } = server.address();
			server.close((error) => (error ? reject(error) : resolvePort(port)));
		});
	});
}

export async function runGateE2E({
	dryRun = false,
	cwd = DEFAULT_ROOT,
	baseEnv = process.env,
	git = defaultGit,
	runSelector = defaultRunSelector,
	runCommand = defaultRunCommand,
	choosePort = chooseFreePort,
	log = console.log,
} = {}) {
	const base = chooseBase({ cwd, git });
	if (base) {
		log(
			`[e2e:gate] base: ${base.ref} (${base.mergeBase}, ${base.distance} commit${base.distance === 1 ? "" : "s"} from HEAD)`,
		);
	} else {
		log("[e2e:gate] base: none found (falling back to full suite)");
	}

	const plan = base ? readPlan({ baseSha: base.mergeBase, cwd, runSelector }) : null;
	if (base && !plan) {
		log("[e2e:gate] plan: unavailable (falling back to full suite)");
	}

	const invocation = buildPlaywrightInvocation(plan, baseEnv);
	log(`[e2e:gate] mode: ${invocation.mode}`);

	const envEntries = Object.entries(invocation.envOverrides);
	if (envEntries.length > 0) {
		log(`[e2e:gate] env: ${envEntries.map(([k, v]) => `${k}=${v}`).join(" ")}`);
	} else {
		log("[e2e:gate] env: (none)");
	}

	if (invocation.mode === "none") {
		log("[e2e:gate] specs (0): none");
		log(
			dryRun ? "[e2e:gate] dry-run: skipping Playwright (mode=none)" : "[e2e:gate] skipping Playwright (mode=none)",
		);
		return 0;
	}

	if (invocation.mode === "selected") {
		log(`[e2e:gate] specs (${invocation.specs.length}):`);
		for (const spec of invocation.specs) {
			log(`  - ${spec}`);
		}
	} else if (invocation.specs.length > 0) {
		log(`[e2e:gate] specs (full suite, ${invocation.specs.length} planned):`);
		for (const spec of invocation.specs) {
			log(`  - ${spec}`);
		}
	} else {
		log("[e2e:gate] specs: full suite");
	}

	if (dryRun) {
		log(`[e2e:gate] dry-run: ${invocation.command} ${invocation.args.join(" ")}`);
		return 0;
	}

	// Gate runs that share a port would test each other's preview build.
	const port = invocation.env.PREVIEW_PORT || String(await choosePort());
	log(`[e2e:gate] port: ${port}`);

	return runCommand(invocation.command, invocation.args, {
		cwd,
		env: { ...invocation.env, PREVIEW_PORT: port },
	});
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	try {
		const { dryRun } = parseArgs(process.argv.slice(2));
		const exitCode = await runGateE2E({ dryRun });
		process.exit(exitCode);
	} catch (error) {
		console.error(error instanceof Error ? error.message : String(error));
		process.exit(1);
	}
}
