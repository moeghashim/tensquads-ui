import { execFileSync, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { createServer } from "node:net";
import { cpus } from "node:os";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { selectE2E } from "./e2e-select.mjs";
import { computeMedian, loadDurations } from "./e2e-shards.mjs";

const DEFAULT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SELECT_SCRIPT = resolve(DEFAULT_ROOT, "scripts/e2e-select.mjs");
const BASE_BRANCH_RE = /^(?:origin\/)?(?:main|v\d+\.\d+-.+)$/;
const MILESTONE_BRANCH_RE = /^(?:origin\/)?v\d+\.\d+-.+$/;
const FILTER_ENV_KEYS = ["SMOKE_ROUTES", "E2E_ROUTES", "OPENUI_COMPONENTS"];
const VALID_MODES = new Set(["none", "selected", "full"]);

// PLAN.md D80: the full browser suite runs in CI. For a full plan the gate runs a part of it.
export const BUDGET_SECONDS = 120;
export const FIXED_SMOKE_ROUTES = ["/", "/components/Button", "/templates/dashboard"];
export const SMOKE_RUNNER_SPEC = "e2e/locale-theme-smoke-1.spec.ts";
const SMOKE_SLICE_RE = /^e2e\/locale-theme-smoke-\d+\.spec\.ts$/;
const SPEC_RE = /^e2e\/.+\.spec\.ts$/;
// e2e/durations.json holds CI worker seconds. A full run on the Mac with five workers took 2145 s of
// test time against 1277 s in that file, so one CI second is about 1.7 Mac seconds.
export const MAC_SECONDS_PER_CI_SECOND = 1.7;
// The same run: 1033 s for 149 smoke routes, so about 7 Mac worker seconds for one route.
export const MAC_SECONDS_PER_SMOKE_ROUTE = 7;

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

function compareStrings(a, b) {
	if (a < b) return -1;
	if (a > b) return 1;
	return 0;
}

// Playwright's default: half of the logical CPU cores.
export function defaultWorkers(cpuCount = cpus().length) {
	return Math.max(1, Math.floor(cpuCount / 2));
}

export function predictSeconds({ specs, smokeRoutes, nativeSlices = [] }, durations, workers) {
	const fallback = computeMedian(Object.values(durations ?? {}));
	let total = smokeRoutes.length * MAC_SECONDS_PER_SMOKE_ROUTE;
	for (const spec of [...specs.filter((file) => file !== SMOKE_RUNNER_SPEC), ...nativeSlices]) {
		total += (durations?.[spec] ?? fallback) * MAC_SECONDS_PER_CI_SECOND;
	}
	return Math.round(total / workers);
}

/** Smoke routes of the changed components and templates. */
export function changedSmokeRoutes(changedFiles) {
	const routes = new Set();
	for (const file of changedFiles) {
		const component = /^packages\/ui\/src\/react\/([A-Z][^/]*)\//.exec(file)?.[1];
		if (component) {
			routes.add(`/components/${component === "OwnerMessage" ? "OwnerMessageView" : component}`);
			continue;
		}
		const template = /^templates\/([^/]+)\//.exec(file)?.[1];
		if (template === "workflows") routes.add("/workflows");
		else if (template === "workflow-builder") {
			routes.add("/nodes");
			routes.add("/nodes/support");
			routes.add("/nodes/orders");
			routes.add("/nodes/onboarding");
		} else if (template) routes.add(`/templates/${template}`);
	}
	return [...routes].sort(compareStrings);
}

/**
 * The part of a full plan that the gate runs, in the shape of a selected plan.
 * `select` is the selector for a list of files. With no changed files it gives the fixed set.
 */
export function planFullGate({
	changedFiles = [],
	select,
	durations = {},
	workers = defaultWorkers(),
	specExists = () => true,
}) {
	const kept = [];
	const unmapped = [];
	for (const file of changedFiles) {
		const own = select([file]);
		if (own.mode === "selected") kept.push(file);
		else if (own.mode === "full") unmapped.push(file);
	}

	const combined = kept.length > 0 ? select(kept) : null;
	const selected = combined?.mode === "selected" ? combined : null;

	const changedSpecs = changedFiles.filter((file) => SPEC_RE.test(file) && specExists(file));
	// A route filter suppresses every native slice, including the usual routes of slice one.
	const nativeSlices = changedSpecs.filter((file) => SMOKE_SLICE_RE.test(file));
	const runnableChangedSpecs = changedSpecs.filter((file) => !SMOKE_SLICE_RE.test(file));
	const specs = new Set([...(selected?.specs ?? []), ...runnableChangedSpecs, SMOKE_RUNNER_SPEC]);
	const changedRoutes = changedSmokeRoutes(changedFiles);
	const smokeRoutes = new Set([...FIXED_SMOKE_ROUTES, ...changedRoutes, ...(selected?.smokeRoutes ?? [])]);

	// The selector also discovers the shared workflow helpers as a component directory.
	smokeRoutes.delete("/components/workflow");

	// Drop order: routes that other files reach, then routes of changed components and templates,
	// then specs that did not change (longest first). Changed specs and the fixed set stay.
	const fixed = new Set(FIXED_SMOKE_ROUTES);
	const changed = new Set(changedRoutes);
	const droppable = [...smokeRoutes].filter((route) => !fixed.has(route)).sort(compareStrings);
	const routeOrder = [
		...droppable.filter((route) => !changed.has(route)).reverse(),
		...droppable.filter((route) => changed.has(route)).reverse(),
	];
	const protectedSpecs = new Set([...runnableChangedSpecs, SMOKE_RUNNER_SPEC]);
	const specOrder = [...specs]
		.filter((spec) => !protectedSpecs.has(spec))
		.sort((a, b) => (durations[b] ?? 0) - (durations[a] ?? 0) || compareStrings(a, b));

	const predict = () =>
		predictSeconds({ specs: [...specs], smokeRoutes: [...smokeRoutes], nativeSlices }, durations, workers);
	const droppedRoutes = [];
	const droppedSpecs = [];
	for (const route of routeOrder) {
		if (predict() <= BUDGET_SECONDS) break;
		smokeRoutes.delete(route);
		droppedRoutes.push(route);
	}
	for (const spec of specOrder) {
		if (predict() <= BUDGET_SECONDS) break;
		specs.delete(spec);
		droppedSpecs.push(spec);
	}

	const filters = runnableChangedSpecs.length ? null : selected;
	return {
		mode: "selected",
		specs: [...specs].sort(compareStrings),
		smokeRoutes: [...smokeRoutes].sort(compareStrings),
		crawlRoutes: filters?.crawlRoutes ?? [],
		openuiComponents: filters?.openuiComponents ?? [],
		nativeSlices,
		predictedSeconds: predict(),
		leftForCI: {
			unmappedFiles: unmapped,
			mappedFiles: selected ? [] : kept,
			smokeRoutes: droppedRoutes.sort(compareStrings),
			specs: droppedSpecs.sort(compareStrings),
		},
	};
}

export function buildPlaywrightInvocation(plan, baseEnv = process.env) {
	const env = { ...baseEnv };
	for (const key of FILTER_ENV_KEYS) {
		delete env[key];
	}

	if (plan.mode === "none") {
		return { mode: "none", run: false, command: null, args: [], specs: [], env, envOverrides: {} };
	}

	if (plan.mode !== "selected" || plan.specs.length === 0) {
		throw new Error(`The gate runs no plan in mode "${plan.mode}" with ${plan.specs.length} specs.`);
	}

	const envOverrides = {};
	if (plan.smokeRoutes?.length > 0) envOverrides.SMOKE_ROUTES = JSON.stringify(plan.smokeRoutes);
	if (plan.crawlRoutes?.length > 0) envOverrides.E2E_ROUTES = JSON.stringify(plan.crawlRoutes);
	if (plan.openuiComponents?.length > 0) envOverrides.OPENUI_COMPONENTS = JSON.stringify(plan.openuiComponents);
	Object.assign(env, envOverrides);

	return {
		mode: "selected",
		run: true,
		command: "pnpm",
		args: ["exec", "playwright", "test", ...plan.specs],
		specs: [...plan.specs],
		env,
		envOverrides,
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

function changedFilesSince(baseSha, cwd, git) {
	return git(["-c", "core.quotepath=false", "diff", "--name-only", baseSha, "HEAD"], cwd)
		.split(/\r?\n/)
		.map((line) => line.trim())
		.filter(Boolean);
}

function gateDurations(cwd, log) {
	let durations;
	try {
		durations = loadDurations(resolve(cwd, "e2e/durations.json")).durations;
	} catch {
		durations = {};
	}
	const weights = Object.values(durations);
	if (
		!Array.isArray(durations) &&
		weights.length > 0 &&
		weights.every((weight) => Number.isFinite(weight) && weight >= 0)
	) {
		return durations;
	}
	log("[e2e:gate] e2e/durations.json missing or invalid, using default weights");
	return {};
}

export async function runGateE2E({
	dryRun = false,
	cwd = DEFAULT_ROOT,
	baseEnv = process.env,
	git = defaultGit,
	runSelector = defaultRunSelector,
	select,
	workers = defaultWorkers(),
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
		log("[e2e:gate] base: none found (running the fixed set)");
	}

	let plan = base ? readPlan({ baseSha: base.mergeBase, cwd, runSelector }) : null;
	if (base && !plan) {
		log("[e2e:gate] plan: unavailable (running the fixed set)");
	}

	// A selected plan with no specs cannot run, so the gate treats it as a full plan.
	const isFull = !plan || plan.mode === "full" || (plan.mode === "selected" && plan.specs.length === 0);
	let reduced = null;
	if (isFull) {
		const durations = gateDurations(cwd, log);
		const options = {
			select:
				select ??
				((changedFiles) =>
					selectE2E({ rootDir: cwd, changedFiles, eventName: "pull_request", durations: { durations } })),
			durations,
			workers,
			specExists: (spec) => existsSync(resolve(cwd, spec)),
		};
		if (plan) {
			try {
				reduced = planFullGate({ ...options, changedFiles: changedFilesSince(base.mergeBase, cwd, git) });
			} catch (error) {
				log(
					`[e2e:gate] changed files: unavailable (running the fixed set): ${error instanceof Error ? error.message : error}`,
				);
			}
		}
		reduced ??= planFullGate(options);
		log("[e2e:gate] plan: full. The full browser suite runs in CI. The gate runs a part of it.");
		plan = reduced;
	}

	const invocation = buildPlaywrightInvocation(plan, baseEnv);
	log(`[e2e:gate] mode: ${reduced ? "full (reduced)" : invocation.mode}`);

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

	log(`[e2e:gate] specs (${invocation.specs.length}):`);
	for (const spec of invocation.specs) {
		log(`  - ${spec}`);
	}

	const native = reduced?.nativeSlices.length
		? buildPlaywrightInvocation({ mode: "selected", specs: reduced.nativeSlices }, baseEnv)
		: null;
	if (native) {
		log(`[e2e:gate] changed smoke slices without route filters: ${native.specs.join(", ")}`);
		// Preserve the first run's reports and attachments.
		native.args.push("--reporter=line", "--output=test-results/native-slices");
	}
	if (reduced) {
		log(`[e2e:gate] predicted browser test time: ${reduced.predictedSeconds}s (limit ${BUDGET_SECONDS}s)`);
		log("[e2e:gate] CI still has to run the full suite, which includes:");
		for (const [label, items] of [
			["changed files the gate cannot map", reduced.leftForCI.unmappedFiles],
			["changed files whose plan together is the full suite", reduced.leftForCI.mappedFiles],
			["smoke routes dropped for time", reduced.leftForCI.smokeRoutes],
			["specs not run here", reduced.leftForCI.specs],
		]) {
			if (items.length > 0) log(`  ${label} (${items.length}): ${items.join(", ")}`);
		}
		log("  every other spec and route that is not in this list");
		if (reduced.predictedSeconds > BUDGET_SECONDS) {
			log("[e2e:gate] plan rejected: the changed specs and the fixed set exceed the time limit");
			return 1;
		}
	}

	if (dryRun) {
		log(`[e2e:gate] dry-run: ${invocation.command} ${invocation.args.join(" ")}`);
		if (native) log(`[e2e:gate] dry-run: ${native.command} ${native.args.join(" ")}`);
		return 0;
	}

	// Gate runs that share a port would test each other's preview build.
	const port = invocation.env.PREVIEW_PORT || String(await choosePort());
	log(`[e2e:gate] port: ${port}`);

	const status = await runCommand(invocation.command, invocation.args, {
		cwd,
		env: { ...invocation.env, PREVIEW_PORT: port },
	});
	if (status !== 0 || !native) return status;
	return runCommand(native.command, native.args, {
		cwd,
		env: { ...native.env, PREVIEW_PORT: port, PREVIEW_PREBUILT: "1" },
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
