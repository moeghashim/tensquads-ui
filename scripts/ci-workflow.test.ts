import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, matchesGlob, resolve } from "node:path";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

interface WorkflowStep {
	env?: Record<string, string>;
	"continue-on-error"?: string;
	with?: Record<string, string>;
	id?: string;
	name?: string;
	uses?: string;
	shell?: string;
	if?: string;
	run?: string;
}

interface WorkflowJob {
	outputs?: Record<string, string>;
	name: string;
	displayName?: string;
	if?: string;
	needs: string[];
	shards: number[] | null;
	shardExpr?: string;
	steps: WorkflowStep[];
}

interface LeafCommand {
	cwd: "." | "apps/preview";
	command: string;
}

function parseInlineArray(raw: string): string[] {
	const trimmed = raw.trim();
	if (!trimmed.startsWith("[") || !trimmed.endsWith("]")) {
		return trimmed ? [trimmed] : [];
	}
	return trimmed
		.slice(1, -1)
		.split(",")
		.map((item) => item.trim().replace(/^["']|["']$/g, ""))
		.filter(Boolean);
}

function parseWorkflowJobs(yamlText: string): Record<string, WorkflowJob> {
	const lines = yamlText.split(/\r?\n/);
	const jobs: Record<string, WorkflowJob> = {};

	let inJobs = false;
	let currentJob: WorkflowJob | null = null;
	let inSteps = false;
	let currentStep: WorkflowStep | null = null;
	let blockScalarIndent: number | null = null;
	let blockScalarLines: string[] = [];
	let mapping: Record<string, string> | undefined;
	let blockKey = "run";

	const flushBlockScalar = () => {
		if (blockScalarIndent !== null && currentStep) {
			const value = blockScalarLines.join("\n").trim();
			if (blockKey === "run") currentStep.run = value;
			else mapping![blockKey] = value;
		}
		blockScalarIndent = null;
		blockKey = "run";
		blockScalarLines = [];
	};

	for (const line of lines) {
		const indent = line.length - line.trimStart().length;
		const trimmed = line.trim();

		if (blockScalarIndent !== null) {
			if (trimmed === "" || indent > blockScalarIndent) {
				blockScalarLines.push(trimmed === "" ? "" : line.slice(blockScalarIndent + 2));
				continue;
			}
			flushBlockScalar();
		}

		if (trimmed === "" || trimmed.startsWith("#")) continue;

		if (indent === 0) {
			inJobs = trimmed === "jobs:";
			currentJob = null;
			inSteps = false;
			currentStep = null;
			continue;
		}

		if (!inJobs) continue;

		if (indent === 2 && trimmed.endsWith(":")) {
			const jobId = trimmed.slice(0, -1);
			currentJob = { name: jobId, needs: [], shards: null, steps: [] };
			jobs[jobId] = currentJob;
			inSteps = false;
			currentStep = null;
			continue;
		}

		if (!currentJob) continue;

		if (indent === 4) {
			mapping = trimmed === "outputs:" ? (currentJob.outputs = {}) : undefined;
			inSteps = trimmed === "steps:";
			currentStep = null;
			if (trimmed.startsWith("name:")) {
				currentJob.displayName = trimmed.slice("name:".length).trim();
			} else if (trimmed.startsWith("needs:")) {
				currentJob.needs = parseInlineArray(trimmed.slice("needs:".length));
			} else if (trimmed.startsWith("if:")) {
				currentJob.if = trimmed.slice("if:".length).trim();
			}
			continue;
		}

		if (inSteps && indent <= 8) {
			mapping = undefined;
			if (currentStep && (trimmed === "with:" || trimmed === "env:")) {
				mapping = {};
				currentStep[trimmed === "with:" ? "with" : "env"] = mapping;
			}
		}
		if (mapping && indent === (inSteps ? 10 : 6)) {
			const split = trimmed.indexOf(":");
			const key = trimmed.slice(0, split);
			const value = trimmed.slice(split + 1).trim();
			if (value === "|") {
				blockScalarIndent = indent;
				blockKey = key;
			} else {
				mapping[key] = value;
			}
			continue;
		}
		if (!inSteps) {
			if (trimmed.startsWith("shard:")) {
				const raw = trimmed.slice("shard:".length).trim();
				if (raw.startsWith("${{")) {
					currentJob.shardExpr = raw;
				} else {
					currentJob.shards = parseInlineArray(raw).map(Number);
				}
			}
			continue;
		}

		const firstField = indent === 6 && trimmed.startsWith("- ");
		if (firstField) {
			currentStep = {};
			currentJob.steps.push(currentStep);
		}
		if (!currentStep || (!firstField && indent !== 8)) continue;

		const field = firstField ? trimmed.slice(2).trim() : trimmed;
		const split = field.indexOf(":");
		const key = field.slice(0, split);
		const value = field.slice(split + 1).trim();
		if (key === "run" && (value === "|" || value === ">")) {
			blockScalarIndent = 8;
		} else if (
			key === "id" ||
			key === "name" ||
			key === "shell" ||
			key === "uses" ||
			key === "run" ||
			key === "if" ||
			key === "continue-on-error"
		) {
			currentStep[key] = value;
		}
	}

	flushBlockScalar();
	return jobs;
}

function readScripts(path: string): Record<string, string> {
	const pkg = JSON.parse(readFileSync(resolve(path), "utf8")) as { scripts?: Record<string, string> };
	return pkg.scripts ?? {};
}

function resolveCommand(
	command: string,
	cwd: "." | "apps/preview",
	rootScripts: Record<string, string>,
	previewScripts: Record<string, string>,
): LeafCommand[] {
	const trimmed = command.trim();
	if (trimmed.includes("&&")) {
		return trimmed
			.split(/\s+&&\s+/)
			.flatMap((part) => resolveCommand(part, cwd, rootScripts, previewScripts));
	}

	const parallelMatch = trimmed.match(/^node (?:\.\.\/\.\.\/)?scripts\/run-parallel\.mjs(?: --logs)?\s+(.+)$/);
	if (parallelMatch) {
		const scripts = cwd === "apps/preview" ? previewScripts : rootScripts;
		const tasks = parallelMatch[1]?.trim().split(/\s+/) ?? [];
		return tasks.flatMap((task) => {
			const target = scripts[task];
			if (!target) throw new Error(`Unknown ${cwd} script referenced by run-parallel: ${task}`);
			return resolveCommand(target, cwd, rootScripts, previewScripts);
		});
	}

	const previewFilterMatch = trimmed.match(/^pnpm --filter @tensquads\/preview run\s+(\S+)$/);
	if (previewFilterMatch) {
		const task = previewFilterMatch[1];
		const target = task ? previewScripts[task] : undefined;
		if (!target) throw new Error(`Unknown preview script: ${task}`);
		return resolveCommand(target, "apps/preview", rootScripts, previewScripts);
	}

	const rootRunMatch = trimmed.match(/^pnpm run\s+(\S+)$/);
	if (rootRunMatch) {
		const task = rootRunMatch[1];
		const target = task ? rootScripts[task] : undefined;
		if (!target) throw new Error(`Unknown root script: ${task}`);
		return resolveCommand(target, ".", rootScripts, previewScripts);
	}

	const execMatch = trimmed.match(/^pnpm exec\s+(.+)$/);
	if (execMatch?.[1]) {
		return [{ cwd, command: execMatch[1].trim() }];
	}

	return [{ cwd, command: trimmed }];
}

function leafKey(leaf: LeafCommand): string {
	return `${leaf.cwd}::${leaf.command}`;
}

function evaluateExpression(expression: string, context: Record<string, unknown>): unknown {
	const normalized = expression
		.trim()
		.replace(/^\$\{\{\s*([\s\S]*?)\s*\}\}$/, "$1")
		.replace(/needs\.([\w-]+)\./g, 'needs["$1"].')
		.replace(/steps\.([\w-]+)\./g, 'steps["$1"].');
	return runInNewContext(normalized, { fromJSON: JSON.parse, ...context });
}

function setupEnv(job: WorkflowJob, mode: string, shard: number) {
	const env = job.steps.find((step) => step.run === "pnpm run ci:e2e-setup")!.env!;
	const steps = { plan: { outputs: { mode } } };
	return {
		PLAN_MODE: env.PLAN_MODE.replace(/\$\{\{(.*?)\}\}/g, (_, expr) => String(evaluateExpression(expr, { steps }))),
		SHARD_INDEX: renderShard(env.SHARD_INDEX, shard),
	};
}

function renderShard(template: string, shard: number): string {
	return template.replace(/\$\{\{(.*?)\}\}/g, (_, expr) => String(evaluateExpression(expr, { matrix: { shard } })));
}

function jsonReportUpload(job: WorkflowJob) {
	return job.steps.find(
		(step) =>
			step.uses?.startsWith("actions/upload-artifact@") &&
			step.with?.path.split(/\s+/).includes("test-results/playwright-report.json"),
	)!.with!;
}

function evaluateCondition(condition: string, context: Record<string, unknown>): boolean {
	return Boolean(evaluateExpression(condition, context));
}

function expandJobCommands(
	job: WorkflowJob,
	rootScripts: Record<string, string>,
	previewScripts: Record<string, string>,
): LeafCommand[] {
	const shardValues = job.shards ?? [null];
	const commands: LeafCommand[] = [];

	for (const shard of shardValues) {
		for (const step of job.steps) {
			if (!step.run) continue;
			if (
				shard !== null &&
				step.if &&
				!evaluateCondition(step.if, {
					matrix: { shard },
					always: () => true,
					steps: {
						evidence: { outputs: {} },
						plan: { outputs: { mode: "full", shard_count: "4" } },
						"shard-files": { outputs: { has_files: "true" } },
					},
				})
			) {
				continue;
			}
			if (step.run.includes("\n")) continue;
			const interpolated = shard === null ? step.run : renderShard(step.run, shard);
			commands.push(...resolveCommand(interpolated, ".", rootScripts, previewScripts));
		}
	}

	return commands;
}

describe("CI workflow coverage", () => {
	it("sets up Chromium and the browser packages only for active shards, including on cache hits", () => {
		const yaml = readFileSync(resolve(".github/workflows/ci.yml"), "utf8");
		const steps = parseWorkflowJobs(yaml).e2e!.steps;
		const identify = steps.find((step) => step.id === "chromium")!;
		const cache = steps.find((step) => step.with?.path === "~/.cache/ms-playwright")!;
		const debs = steps.find((step) => step.with?.path === "~/.cache/tensquads-debs")!;
		const sources = steps.find((step) => step.run === "sudo sh scripts/apt-ubuntu-sources.sh")!;
		const setup = steps.find((step) => step.run === "pnpm run ci:e2e-setup")!;
		expect(sources["continue-on-error"] ?? "false").toBe("false");
		expect(setup["continue-on-error"] ?? "false").toBe("false");
		expect(steps.indexOf(sources)).toBeLessThan(steps.indexOf(setup));
		for (const step of [cache, debs]) {
			expect(steps.indexOf(identify)).toBeLessThan(steps.indexOf(step));
			expect(steps.indexOf(step)).toBeLessThan(steps.indexOf(setup));
			expect(step.with?.["restore-keys"]).toBeUndefined();
			expect(step.with?.key).not.toContain("hashFiles");
			expect(step.with?.key).toContain("steps.chromium.outputs.image");
			expect(step.with?.key).toContain("runner.arch");
		}
		expect(cache.with?.key).toContain("steps.chromium.outputs.tools");
		expect(cache.with?.key).toContain("steps.chromium.outputs.pin");
		expect(debs.with?.key).toContain("steps.chromium.outputs.playwright");
		for (const active of [true, false]) {
			const context = { steps: { "shard-files": { outputs: { has_files: String(active) } } } };
			for (const step of [identify, cache, debs, sources, setup]) {
				expect(evaluateCondition(step.if!, context)).toBe(active);
			}
		}
	});

	it.each([true, false])("reports UI SDK verification after apt filtering (Ubuntu available: %s)", (available) => {
		const steps = parseWorkflowJobs(readFileSync(resolve(".github/workflows/ui-sdk-update.yml"), "utf8")).update!.steps;
		const verify = steps.find((step) => step.id === "verify")!;
		expect(verify["continue-on-error"]).toBe("true");
		const dir = mkdtempSync(resolve(".ci-update-test-"));
		try {
			symlinkSync(resolve("scripts"), join(dir, "scripts"), "dir");
			const vendor = "deb https://packages.microsoft.com/ubuntu noble main\n";
			mkdirSync(join(dir, "sources.list.d"));
			writeFileSync(join(dir, "sources.list.d/vendor.list"), vendor);
			if (available) writeFileSync(join(dir, "sources.list"), "deb http://archive.ubuntu.com/ubuntu noble main\n");
			const result = spawnSync("bash", ["-ec", `
				sudo() { "$@" "$PWD"; }
				pnpm() {
					if [ "$*" = "exec playwright install --with-deps chromium" ]; then
						: > playwright-called
						test ! -f sources.list.d/vendor.list
					fi
				}
				${verify.run}
			`], { cwd: dir, encoding: "utf8" });
			expect(result.status, result.stderr).toBe(available ? 0 : 1);
			expect(existsSync(join(dir, "playwright-called"))).toBe(available);
			if (!available) {
				expect(readFileSync(join(dir, "verify.log"), "utf8")).toContain("No Ubuntu apt source");
			}
			const compose = steps.find((step) => step.name === "Compose PR body")!;
			const push = steps.find((step) => step.name === "Push the update branch")!;
			const fail = steps.find((step) => step.run === "exit 1")!;
			expect(steps.indexOf(verify)).toBeLessThan(steps.indexOf(compose));
			expect(steps.indexOf(compose)).toBeLessThan(steps.indexOf(push));
			expect(steps.indexOf(push)).toBeLessThan(steps.indexOf(fail));
			for (const changed of [true, false]) {
				const context = {
					steps: { diff: { outputs: { changed: String(changed) } }, verify: { outcome: result.status === 0 ? "success" : "failure" } },
				};
				for (const step of [verify, compose, push]) {
					expect(evaluateCondition(step.if!, context)).toBe(changed);
				}
				expect(evaluateCondition(fail.if!, context)).toBe(changed && !available);
			}
		} finally {
			rmSync(dir, { recursive: true, force: true });
		}
	});

	it("names the image, the Chromium pin and the Playwright version for the cache keys", () => {
		const jobs = parseWorkflowJobs(readFileSync(resolve(".github/workflows/ci.yml"), "utf8"));
		const identify = jobs.e2e!.steps.find((step) => step.id === "chromium")!;
		const dir = mkdtempSync(join(tmpdir(), "ci-keys-"));
		try {
			const output = join(dir, "output");
			// The path of Chromium has this shape on Linux only, so a fake `node -e` prints the pin.
			const run = `node() { if [ "$1" = -e ]; then echo pin=fake; else "${process.execPath}" "$@"; fi; }\n${identify.run}`;
			execFileSync("bash", ["-ec", run], {
				env: { ...process.env, ImageOS: "ubuntu24", ImageVersion: "20261129.29.1", GITHUB_OUTPUT: output },
			});
			const version = JSON.parse(readFileSync("package.json", "utf8")).devDependencies;
			expect(readFileSync(output, "utf8")).toContain("image=ubuntu24-20261129.29.1\n");
			expect(readFileSync(output, "utf8")).toContain(`playwright=${version["@playwright/test"]}\n`);
		} finally {
			rmSync(dir, { recursive: true, force: true });
		}
	});

	it("runs the browser packages, the preview build and the full plan at the same time", () => {
		const scripts = readScripts("package.json");
		expect(scripts["ci:e2e-setup"]).toBe(
			"node scripts/run-parallel.mjs --logs ci:browser build:preview ci:full-plan",
		);
		expect(scripts["ci:browser"]).toBe("node scripts/ci-browser-packages.mjs && playwright install chromium");
		expect(scripts["ci:full-plan"]).toBe("sh scripts/ci-full-plan.sh");
		const jobs = parseWorkflowJobs(readFileSync(resolve(".github/workflows/ci.yml"), "utf8"));
		const setup = jobs.e2e!.steps.find((step) => step.run === "pnpm run ci:e2e-setup")!;
		const runner = jobs.e2e!.steps.find((step) => step.name?.startsWith("Run Playwright shard "))!;
		expect(jobs.e2e!.steps.indexOf(setup)).toBeLessThan(jobs.e2e!.steps.indexOf(runner));
		expect(setupEnv(jobs.e2e!, "full", 14)).toEqual({ PLAN_MODE: "full", SHARD_INDEX: "14" });
	});

	it("builds the preview before the static checks overlap the page rendering", () => {
		const scripts = readScripts("package.json");
		// check:pack rebuilds the package and its portraits, which the preview build reads.
		expect(scripts["ci:check"]).toBe(
			"pnpm run build:preview && node scripts/run-parallel.mjs --logs check:static pages:preview",
		);
		expect(scripts["render:preview"]).toBe("pnpm run build:preview && pnpm run pages:preview");
		const jobs = parseWorkflowJobs(readFileSync(resolve(".github/workflows/ci.yml"), "utf8"));
		expect(jobs.check!.steps.flatMap((step) => (step.run ? [step.run] : []))).toEqual([
			"node scripts/ci-evidence.mjs find",
			"pnpm install --frozen-lockfile",
			"pnpm run ci:check",
		]);
	});

	it.each(["selected", "none"])("plans no full shard for a %s plan", (mode) => {
		const { e2e } = parseWorkflowJobs(readFileSync(resolve(".github/workflows/ci.yml"), "utf8"));
		const env = setupEnv(e2e!, mode, 2);
		expect(env).toEqual({ PLAN_MODE: mode, SHARD_INDEX: "2" });
		const output = execFileSync("sh", [resolve("scripts/ci-full-plan.sh")], {
			encoding: "utf8",
			env: { ...process.env, ...env },
		});
		expect(output).toBe("");
	});

	it("starts at most 20 jobs at once, the limit of the account", () => {
		const jobs = parseWorkflowJobs(readFileSync(resolve(".github/workflows/ci.yml"), "utf8"));
		// A job with `needs`, such as verify, starts after the others end.
		const atStart = Object.values(jobs).filter((job) => !job.needs.length);
		expect(atStart.reduce((sum, job) => sum + (job.shards?.length ?? 1), 0)).toBeLessThanOrEqual(20);
	});

	it("uses the Bash interpreter for Playwright shard execution", () => {
		const jobs = parseWorkflowJobs(readFileSync(resolve(".github/workflows/ci.yml"), "utf8"));
		const shardStep = jobs.e2e?.steps.find((step) => step.name?.startsWith("Run Playwright shard "));

		expect(shardStep).toBeDefined();
		expect(shardStep?.shell).toBe("bash");
	});

	it("plans E2E inside each fixed 14-shard e2e job without a separate e2e-plan job", () => {
		const jobs = parseWorkflowJobs(readFileSync(resolve(".github/workflows/ci.yml"), "utf8"));
		expect(jobs["e2e-plan"]).toBeUndefined();

		const e2eJob = jobs.e2e;
		expect(e2eJob).toBeDefined();
		expect([1, 14].map((shard) => renderShard(e2eJob!.displayName!, shard))).toEqual(["e2e (1/14)", "e2e (14/14)"]);
		expect(e2eJob?.needs).toEqual([]);
		expect(e2eJob?.if).toBeUndefined();
		expect(e2eJob?.shards).toEqual(Array.from({ length: 14 }, (_, i) => i + 1));
		expect(e2eJob?.shardExpr).toBeUndefined();

		const planIndex = e2eJob?.steps.findIndex((step) => step.id === "plan") ?? -1;
		const setupNodeIndex = e2eJob?.steps.findIndex((step) => step.uses?.startsWith("actions/setup-node")) ?? -1;
		expect(planIndex).toBeGreaterThan(-1);
		expect(setupNodeIndex).toBeGreaterThan(planIndex);

		const planStep = e2eJob?.steps[planIndex];
		expect(planStep?.name).toBe("Plan E2E for this pull request");

		const uploadSteps =
			e2eJob?.steps.filter((step) => step.uses?.startsWith("actions/upload-artifact")) ?? [];
		expect(uploadSteps).toHaveLength(3);
		for (const step of uploadSteps) {
			expect(step.if).toBeDefined();
			expect(
				evaluateCondition(step.if ?? "", {
					always: () => true,
					failure: () => true,
					steps: { "shard-files": { outputs: { has_files: "false" } } },
				}),
			).toBe(false);
			expect(
				evaluateCondition(step.if ?? "", {
					always: () => true,
					failure: () => true,
					steps: { "shard-files": { outputs: { has_files: "true" } } },
				}),
			).toBe(true);
		}
		const reportStep = uploadSteps.find((step) => step.name === "Upload Playwright report");
		expect(reportStep).toBeDefined();
		expect(
			evaluateCondition(reportStep?.if ?? "", {
				always: () => true,
				failure: () => false,
				steps: { "shard-files": { outputs: { has_files: "true" } } },
			}),
		).toBe(false);
	});

	it("expands only full plans beyond the selector width and verifies all uploaded reports", () => {
		const yaml = readFileSync(resolve(".github/workflows/ci.yml"), "utf8");
		const { e2e, verify } = parseWorkflowJobs(yaml);
		const resolveShard = e2e?.steps.find((step) => step.id === "shard-files");
		const download = verify?.steps.find((step) => step.uses?.startsWith("actions/download-artifact@"));
		const union = verify?.steps.find((step) => step.name === "Verify full Playwright inventory");
		const uploads = e2e!.steps.filter((step) => step.uses?.startsWith("actions/upload-artifact@"));
		const json = jsonReportUpload(e2e!);
		expect(json.path.trim().split(/\s+/).sort()).toEqual([
			"test-results/manifest.json",
			"test-results/playwright-report.json",
		]);
		expect(json["if-no-files-found"]).toBe("error");
		const names = [1, 7, 14].flatMap((shard) =>
			uploads.map((step) => {
				const name = renderShard(step.with!.name, shard);
				expect(name.split("-")).toContain(String(shard));
				expect(matchesGlob(name, download!.with!.pattern)).toBe(step.with === json);
				return name;
			}),
		);
		expect(new Set(names).size).toBe(names.length);
		for (const mode of ["none", "selected", "full"]) {
			const context = { steps: { plan: { outputs: { mode } } }, needs: { e2e: { outputs: { mode } } } };
			expect(evaluateExpression(e2e!.outputs!.mode, context)).toBe(mode);
			for (const step of [download, union]) {
				expect(evaluateCondition(step?.if ?? "false", context)).toBe(mode === "full");
			}
			const dir = mkdtempSync(join(tmpdir(), "ci-width-"));
			try {
				const output = join(dir, "output");
				execFileSync("sh", ["-ec", resolveShard?.run ?? ""], {
					env: {
						...process.env,
						PLAN_MODE: mode,
						SHARD_COUNT: mode === "none" ? "0" : "4",
						SHARD_INDEX: "14",
						GITHUB_OUTPUT: output,
					},
				});
				expect(readFileSync(output, "utf8").trim()).toBe(`has_files=${mode === "full"}`);
			} finally {
				rmSync(dir, { recursive: true, force: true });
			}
		}
	});

	it("verifies the producer checkout and requires all 14 downloaded reports", () => {
		const { e2e, verify } = parseWorkflowJobs(readFileSync(resolve(".github/workflows/ci.yml"), "utf8"));
		const runner = e2e!.steps.find((step) => step.name?.startsWith("Run Playwright shard "))!;
		const resolveCommit = verify!.steps.find((step) => step.id === "producer")!;
		const checkout = verify!.steps.find((step) => step.uses?.startsWith("actions/checkout@"))!.with!;
		const download = verify!.steps.find((step) => step.uses?.startsWith("actions/download-artifact@"))!.with!;
		const union = verify!.steps.find((step) => step.name === "Verify full Playwright inventory")!;
		const fixture = mkdtempSync(resolve(".ci-report-test-"));
		try {
			const producer = join(fixture, checkout.path);
			mkdirSync(join(producer, "scripts"), { recursive: true });
			for (const file of ["e2e-shards.mjs", "e2e-durations.mjs", "ci-full-plan.sh"]) {
				copyFileSync(resolve("scripts", file), join(producer, "scripts", file));
			}
			const report = {
				suites: [
					{
						file: "one.spec.ts",
						specs: [
							{
								id: "one",
								title: "one",
								tests: [{ status: "expected", expectedStatus: "passed", results: [{ status: "passed" }] }],
							},
						],
					},
				],
			};
			const playwright = join(producer, "node_modules/@playwright/test");
			mkdirSync(playwright, { recursive: true });
			writeFileSync(join(playwright, "cli.js"), `console.log(${JSON.stringify(JSON.stringify(report))})`);
			execFileSync("sh", ["scripts/ci-full-plan.sh"], {
				cwd: producer,
				env: {
					...process.env,
					...setupEnv(e2e!, "full", 1),
					GITHUB_STEP_SUMMARY: join(fixture, "summary"),
				},
			});
			const manifest = JSON.parse(readFileSync(join(producer, "manifest.json"), "utf8"));
			const sha = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
			expect(manifest).toMatchObject({ commitSha: sha, shardCount: 14, shardIndex: 1, ids: ["one"] });
			writeFileSync(join(fixture, "pnpm"), '#!/bin/sh\nprintf "%s\\n" "$@" > argv\n', { mode: 0o755 });
			execFileSync("bash", ["-ec", runner.run!], {
				cwd: producer,
				env: {
					...process.env,
					PLAN_MODE: "full",
					PATH: `${fixture}:${process.env.PATH}`,
				},
			});
			const argv = readFileSync(join(producer, "argv"), "utf8").trim().split("\n");
			expect(argv.slice(0, 3)).toEqual(["exec", "playwright", "test"]);
			expect(argv.slice(3)).toEqual(manifest.args);
			const upload = jsonReportUpload(e2e!);
			const dirs = e2e!.shards!.map((shard) => {
				const name = renderShard(upload.name, shard);
				expect(matchesGlob(name, download.pattern)).toBe(true);
				return join(fixture, download.path, name);
			});
			for (const [i, dir] of dirs.entries()) {
				mkdirSync(dir, { recursive: true });
				writeFileSync(
					join(dir, "manifest.json"),
					JSON.stringify({ ...manifest, shardIndex: i + 1, ids: i ? [] : ["one"] }),
				);
				writeFileSync(join(dir, "playwright-report.json"), JSON.stringify(i ? { suites: [] } : report));
			}
			const output = join(fixture, "output");
			const nodeBin = join(fixture, "bin");
			mkdirSync(nodeBin);
			symlinkSync(process.execPath, join(nodeBin, "node"));
			const resolveRevision = () =>
				spawnSync("/bin/sh", ["-ec", resolveCommit.run!], {
					cwd: fixture,
					env: { ...process.env, PATH: nodeBin, GITHUB_OUTPUT: output },
				});
			expect(resolveRevision().status).toBe(0);
			const outputs = Object.fromEntries([readFileSync(output, "utf8").trim().split("=")]);
			expect(evaluateExpression(checkout.ref, { steps: { producer: { outputs } } })).toBe(sha);
			const verifyUnion = () => spawnSync("sh", ["-ec", union.run!], { cwd: fixture, encoding: "utf8" });
			expect(verifyUnion().status).toBe(0);
			writeFileSync(join(dirs[13]!, "manifest.json"), JSON.stringify({ ...manifest, commitSha: "b".repeat(40) }));
			expect(resolveRevision().status).toBeGreaterThan(0);
			rmSync(dirs[13]!, { recursive: true });
			expect(resolveRevision().status).toBeGreaterThan(0);
			const missing = verifyUnion();
			expect(missing.status).toBe(1);
			expect(missing.stderr).toContain("Missing shard reports");
		} finally {
			rmSync(fixture, { recursive: true, force: true });
		}
	});

	it.each([
		{ event: "pull_request", changedFile: "e2e/a.spec.ts", mode: "selected", shardCount: 1 },
		{ event: "pull_request", changedFile: "README.md", mode: "none", shardCount: 0 },
		{ event: "pull_request", changedFile: "package.json", mode: "full", shardCount: 4 },
		{ event: "push", changedFile: "e2e/a.spec.ts", mode: "full", shardCount: 4 },
		{ event: "workflow_dispatch", changedFile: "e2e/a.spec.ts", mode: "full", shardCount: 4 },
	])("plans $mode for $event changing $changedFile on shards 1 and 14", ({ event, changedFile, mode, shardCount }) => {
		const jobs = parseWorkflowJobs(readFileSync(resolve(".github/workflows/ci.yml"), "utf8"));
		const planStep = jobs.e2e?.steps.find((step) => step.id === "plan");
		expect(planStep?.run).toBeDefined();
		const fixture = mkdtempSync(resolve(".ci-plan-test-"));
		try {
			mkdirSync(join(fixture, "scripts"));
			mkdirSync(join(fixture, "e2e"));
			for (const script of ["e2e-select.mjs", "e2e-shards.mjs", "e2e-durations.mjs"]) {
				copyFileSync(resolve("scripts", script), join(fixture, "scripts", script));
			}
			const allSpecs = ["e2e/a.spec.ts", "e2e/b.spec.ts", "e2e/c.spec.ts", "e2e/d.spec.ts"];
			for (const spec of allSpecs) writeFileSync(join(fixture, spec), "export {};\n");
			writeFileSync(join(fixture, "README.md"), "Fixture\n");
			writeFileSync(join(fixture, "package.json"), "{}\n");
			const git = (...args: string[]) =>
				execFileSync("git", ["-c", "user.name=CI Test", "-c", "user.email=ci@example.test", ...args], {
					cwd: fixture,
					encoding: "utf8",
				});
			git("init");
			git("add", ".");
			git("-c", "commit.gpgsign=false", "commit", "-m", "Fixture base");
			const baseSha = git("rev-parse", "HEAD").trim();
			git("remote", "add", "origin", ".");
			writeFileSync(join(fixture, changedFile), `${readFileSync(join(fixture, changedFile), "utf8")}\n`);
			git("add", changedFile);
			git("-c", "commit.gpgsign=false", "commit", "-m", "Fixture change");

			const expectedSpecs = mode === "full" ? allSpecs : mode === "selected" ? ["e2e/a.spec.ts"] : [];
			for (const shard of [1, 14]) {
				const output = join(fixture, `output-${shard}`);
				const summary = join(fixture, `summary-${shard}`);
				execFileSync("sh", ["-e", "-c", planStep?.run ?? ""], {
					cwd: fixture,
					env: {
						...process.env,
						EVENT_NAME: event,
						PR_BASE_SHA: event === "pull_request" ? baseSha : "",
						SHARD_INDEX: String(shard),
						GITHUB_OUTPUT: output,
						GITHUB_STEP_SUMMARY: summary,
					},
				});
				const outputs = Object.fromEntries(
					readFileSync(output, "utf8").trim().split("\n").map((line) => {
						const separator = line.indexOf("=");
						return [line.slice(0, separator), line.slice(separator + 1)];
					}),
				);
				expect(outputs.mode).toBe(mode);
				expect(outputs.shard_count).toBe(String(shardCount));
				expect(JSON.parse(outputs.specs ?? "null")).toEqual(expectedSpecs);
				expect(JSON.parse(outputs.shards ?? "null")).toEqual(
					mode === "full" ? [1, 2, 3, 4] : mode === "selected" ? [1] : [],
				);
				for (const key of ["smoke_routes", "crawl_routes", "openui_components"]) {
					expect(JSON.parse(outputs[key] ?? "null")).toEqual([]);
				}
				if (shard === 1) {
					const markdown = readFileSync(summary, "utf8");
					expect(markdown).toContain(`- **Mode**: \`${mode}\``);
					expect(markdown).toContain(`- **Shard count**: ${mode === "full" ? 14 : shardCount}`);
					for (const spec of expectedSpecs) expect(markdown).toContain(`  - \`${spec}\``);
				} else {
					expect(existsSync(summary)).toBe(false);
				}
			}
		} finally {
			rmSync(fixture, { recursive: true, force: true });
		}
	});

	it("skips Playwright when plan mode is none or shard index exceeds shard_count", () => {
		const jobs = parseWorkflowJobs(readFileSync(resolve(".github/workflows/ci.yml"), "utf8"));
		const resolveStep = jobs.e2e?.steps.find((step) => step.id === "shard-files");
		expect(resolveStep?.run).toBeDefined();

		const tmpDir = mkdtempSync(join(tmpdir(), "ci-workflow-test-"));
		try {
			const noneOutput = join(tmpDir, "none.out");
			execFileSync("sh", ["-e", "-c", resolveStep?.run ?? ""], {
				env: {
					...process.env,
					GITHUB_OUTPUT: noneOutput,
					PLAN_MODE: "none",
					PLAN_SPECS: "[]",
					SHARD_COUNT: "0",
					SHARD_INDEX: "1",
				},
			});
			expect(readFileSync(noneOutput, "utf8").trim()).toBe("has_files=false");

			const overflowOutput = join(tmpDir, "overflow.out");
			execFileSync("sh", ["-e", "-c", resolveStep?.run ?? ""], {
				env: {
					...process.env,
					GITHUB_OUTPUT: overflowOutput,
					PLAN_MODE: "selected",
					PLAN_SPECS: '["e2e/badge.spec.ts"]',
					SHARD_COUNT: "1",
					SHARD_INDEX: "2",
				},
			});
			expect(readFileSync(overflowOutput, "utf8").trim()).toBe("has_files=false");

			const activeOutput = join(tmpDir, "active.out");
			execFileSync("sh", ["-e", "-c", resolveStep?.run ?? ""], {
				env: {
					...process.env,
					GITHUB_OUTPUT: activeOutput,
					PLAN_MODE: "selected",
					PLAN_SPECS: '["e2e/badge.spec.ts"]',
					SHARD_COUNT: "1",
					SHARD_INDEX: "1",
				},
			});
			const activeText = readFileSync(activeOutput, "utf8");
			expect(activeText).toContain("has_files=true");
			expect(activeText).toContain("e2e/badge.spec.ts");
		} finally {
			rmSync(tmpDir, { recursive: true, force: true });
		}
	});

	it("rejects a selected plan with five shards", () => {
		const jobs = parseWorkflowJobs(readFileSync(resolve(".github/workflows/ci.yml"), "utf8"));
		const resolveStep = jobs.e2e?.steps.find((step) => step.id === "shard-files");
		expect(resolveStep?.run).toBeDefined();

		const tmpDir = mkdtempSync(join(tmpdir(), "ci-workflow-test-"));
		try {
			const exceedOutput = join(tmpDir, "exceed.out");
			const result = spawnSync("sh", ["-e", "-c", resolveStep?.run ?? ""], {
				encoding: "utf8",
				env: {
					...process.env,
					GITHUB_OUTPUT: exceedOutput,
					PLAN_MODE: "selected",
					PLAN_SPECS: '["e2e/badge.spec.ts"]',
					SHARD_COUNT: "5",
					SHARD_INDEX: "1",
				},
			});
			expect(result.status).toBe(1);
			expect(result.stdout).toContain("::error::E2E plan has 5 shards but the selector supports at most 4.");
		} finally {
			rmSync(tmpDir, { recursive: true, force: true });
		}
	});

	it("covers every check in pnpm run check and check:preview and every Vitest shard without drops", () => {
		const workflowText = readFileSync(resolve(".github/workflows/ci.yml"), "utf8");
		const jobs = parseWorkflowJobs(workflowText);
		const rootScripts = readScripts("package.json");
		const previewScripts = readScripts("apps/preview/package.json");

		const verifyJob = jobs.verify;
		expect(verifyJob).toBeDefined();
		const requiredJobs = ["check", "unit", "git-install", "next-consumer", "e2e"];
		expect(verifyJob?.needs.toSorted()).toEqual(requiredJobs.toSorted());

		const verifyGuard = verifyJob?.steps.find((step) => step.run === "exit 1")?.if ?? "";
		const results = ["success", "failure", "cancelled", "skipped"];
		const combinations = requiredJobs.reduce<string[][]>(
			(rows) => rows.flatMap((row) => results.map((result) => [...row, result])),
			[[]],
		);
		for (const row of combinations) {
			const needs = Object.fromEntries(requiredJobs.map((job, index) => [job, { result: row[index] }]));
			const expectedShouldFail = !row.every((result) => result === "success");
			expect(evaluateCondition(verifyGuard, { needs }), JSON.stringify({ needs })).toBe(expectedShouldFail);
		}

		const ciLeaves = (verifyJob?.needs ?? []).flatMap((jobName) => {
			const job = jobs[jobName];
			if (!job) throw new Error(`verify depends on unknown job: ${jobName}`);
			return expandJobCommands(job, rootScripts, previewScripts);
		});

		const ciLeafSet = new Set(ciLeaves.map(leafKey));

		const expectedLeaves = [
			...resolveCommand("pnpm run check", ".", rootScripts, previewScripts),
			...resolveCommand("pnpm run check:preview", ".", rootScripts, previewScripts),
		];

		const rootVitestKey = leafKey({ cwd: ".", command: rootScripts.test ?? "vitest run" });
		const nonRootVitestExpected = expectedLeaves.filter((leaf) => leafKey(leaf) !== rootVitestKey);

		for (const expected of nonRootVitestExpected) {
			expect(ciLeafSet.has(leafKey(expected)), `CI is missing ${leafKey(expected)}`).toBe(true);
		}

		expect(ciLeafSet.has(rootVitestKey)).toBe(false);

		const unitJob = jobs.unit;
		if (!unitJob) throw new Error("Missing unit job");
		expect(unitJob.shards).toEqual([1, 2, 3]);
		for (const shard of [1, 2, 3]) {
			const unitLeaves = expandJobCommands({ ...unitJob, shards: [shard] }, rootScripts, previewScripts);
			const vitestLeaves = unitLeaves.filter((leaf) => /^vitest\s/.test(leaf.command));
			const expectedVitestLeaves: LeafCommand[] = [{ cwd: ".", command: `vitest run --shard=${shard}/3` }];
			if (shard === 3) {
				expectedVitestLeaves.push({ cwd: "apps/preview", command: "vitest run --config vitest.config.ts" });
			}
			expect(vitestLeaves).toEqual(expectedVitestLeaves);
		}
	});
});

describe("CI evidence in the workflow", () => {
	const yaml = readFileSync(resolve(".github/workflows/ci.yml"), "utf8");
	const jobs = parseWorkflowJobs(yaml);
	const proofJobs = ["check", "unit", "git-install", "next-consumer", "e2e"];
	const lookFor = "node scripts/ci-evidence.mjs find";
	const context = (outputs: Record<string, string>, over: Record<string, unknown> = {}) => ({
		matrix: { shard: 3 },
		always: () => true,
		failure: () => true,
		steps: { evidence: { outputs }, plan: { outputs: {} }, "shard-files": { outputs: {} }, scope: { outputs: {} } },
		...over,
	});

	it("keeps minimal permissions and gives GitHub values to scripts through the environment only", () => {
		expect(/^permissions:\n((?: {2}.*\n)+)/m.exec(yaml)![1]).toBe("  contents: read\n  actions: read\n");
		for (const job of Object.values(jobs)) {
			for (const step of job.steps) {
				// The matrix values are numbers from this file.
				expect((step.run ?? "").replaceAll("${{ matrix.shard }}", "")).not.toContain("${{");
			}
		}
	});

	it("tests one fixed commit in every job, also in a manual run of its own branch", () => {
		const refs = [...yaml.matchAll(/^ {10}ref: (.*inputs\.branch.*)$/gm)].map((match) => match[1]!);
		expect(refs).toHaveLength(6);
		expect(new Set(refs).size).toBe(1);
		const ref = (inputs: { branch?: string }, head?: string) =>
			evaluateExpression(refs[0]!, {
				inputs,
				github: { ref_name: "main", sha: "fixed", event: { pull_request: { head: { sha: head } } } },
			});
		expect(ref({}, "head")).toBe("head");
		expect(ref({})).toBe("fixed");
		expect(ref({ branch: "main" })).toBe("fixed");
		expect(ref({ branch: "other" })).toBe("other");
	});

	it.each(proofJobs)("looks for evidence in %s before any setup and never fails there", (name) => {
		const steps = jobs[name]!.steps;
		expect(steps[0]!.uses).toMatch(/^actions\/checkout@/);
		// Only the browser tests use the parent rule.
		const run = name === "e2e" ? `${lookFor} --parents` : lookFor;
		expect(steps[1]).toMatchObject({ id: "evidence", run, "continue-on-error": "true" });
		expect(steps[1]!.if).toBeUndefined();
	});

	it.each(["check", "unit", "e2e"])("ends %s at once with evidence", (name) => {
		for (const step of jobs[name]!.steps.slice(2)) {
			expect(evaluateCondition(step.if!, context({ found: "true" })), step.run ?? step.uses ?? step.name).toBe(false);
		}
		expect(evaluateExpression(jobs[name]!.outputs!.reused!, context({ found: "true" }))).toBe("true");
		for (const step of jobs[name]!.steps.filter((row) => ["plan", "shard-files"].includes(row.id ?? ""))) {
			expect(evaluateCondition(step.if!, context({}))).toBe(true);
		}
	});

	it.each([
		["git-install", "git_install", "pnpm run check:git-install"],
		["next-consumer", "next", "pnpm run check:next"],
	])("ends %s at once only when the evidence says that it ran", (name, key, command) => {
		const steps = jobs[name]!.steps;
		const scope = steps.find((step) => step.id === "scope")!;
		const proof = steps.find((step) => step.run === command)!;
		expect(proof.id).toBe("proof");
		const dir = mkdtempSync(join(tmpdir(), "ci-scope-"));
		try {
			for (const [event, value, expected] of [
				["push", "true", "reused=true"],
				["push", "false", "run=true"],
				["push", "", "run=true"],
				["pull_request", "true", "reused=true"],
				["pull_request", "false", "run=true"],
			] as const) {
				const output = join(dir, `output-${event}-${value}`);
				const steps = { evidence: { outputs: { found: value ? "true" : "", [key]: value } } };
				execFileSync("bash", ["-ec", scope.run!], {
					cwd: dir,
					env: {
						...process.env,
						EVENT_NAME: event,
						EVIDENCE_FOUND: String(evaluateExpression(scope.env!.EVIDENCE_FOUND!, { steps })),
						EVIDENCE_RAN: String(evaluateExpression(scope.env!.EVIDENCE_RAN!, { steps })),
						GITHUB_OUTPUT: output,
					},
				});
				expect(readFileSync(output, "utf8").trim()).toBe(expected);
			}
		} finally {
			rmSync(dir, { recursive: true, force: true });
		}
		expect(yaml).toContain(`EVIDENCE_RAN: \${{ steps.evidence.outputs.${key} }}`);
		for (const step of steps.slice(3)) {
			const reused = context({}, { steps: { scope: { outputs: { reused: "true" } } } });
			expect(evaluateCondition(step.if!, reused)).toBe(false);
		}
		for (const outcome of ["success", "skipped"]) {
			const state = { steps: { proof: { outcome }, scope: { outputs: {} } } };
			expect(evaluateExpression(jobs[name]!.outputs!.ran!, state)).toBe(outcome === "success");
		}
	});

	it("plans from the tested parent on a push that the parent rule covers", () => {
		const plan = jobs.e2e!.steps.find((step) => step.id === "plan")!;
		const dir = mkdtempSync(join(tmpdir(), "ci-parent-"));
		try {
			const script = `node() { if [ "$1" = --version ]; then echo v; else echo "$@" > argv; echo '{}'; fi; }\n${plan.run}`;
			execFileSync("sh", ["-ec", script], {
				cwd: dir,
				env: { ...process.env, EVENT_NAME: "push", PARENT_SHA: "abc", SHARD_INDEX: "2", GITHUB_OUTPUT: "out" },
			});
			expect(readFileSync(join(dir, "argv"), "utf8")).toBe("scripts/e2e-select.mjs --base abc --github-output out\n");
		} finally {
			rmSync(dir, { recursive: true, force: true });
		}
	});

	it("has verify look for itself and check the reports unless a shard reused evidence", () => {
		const verify = jobs.verify!;
		const gate = verify.steps.find((step) => step.run === "node scripts/ci-evidence.mjs verify")!;
		expect(gate.if).toBeUndefined();
		expect(gate["continue-on-error"]).toBeUndefined();
		const upload = verify.steps.find((step) => step.uses?.startsWith("actions/upload-artifact@"))!;
		expect(verify.steps.indexOf(upload)).toBe(verify.steps.length - 1);
		expect(upload.with).toMatchObject({
			name: "ci-evidence-${{ steps.evidence.outputs.tree }}",
			path: "tree/ci-evidence.json",
			"retention-days": "90",
		});
		for (const tree of ["", "abc"]) {
			expect(evaluateCondition(upload.if!, { steps: { evidence: { outputs: { tree } } } })).toBe(tree !== "");
		}
		for (const [job, variable] of [
			["check", "CHECK"],
			["unit", "UNIT"],
			["git-install", "GIT_INSTALL"],
			["next-consumer", "NEXT"],
			["e2e", "E2E"],
		]) {
			expect(yaml).toContain(`REUSED_${variable}: \${{ needs.${job}.outputs.reused }}`);
		}
		const inventory = verify.steps.find((step) => step.name === "Verify full Playwright inventory")!;
		const needs = { e2e: { outputs: { mode: "full", reused: "true" } } };
		expect(evaluateCondition(inventory.if!, { needs })).toBe(false);
	});

	it("runs the weekly run apart from pushes", () => {
		expect(yaml).toMatch(/^ {2}schedule:\n {4}- cron: "\d+ \d+ \* \* \d"$/m);
		const group = /^ {2}group: ci-(.*)$/m.exec(yaml)![1]!;
		const of = (event_name: string) =>
			evaluateExpression(group, { inputs: {}, github: { event_name, ref: "refs/heads/main", event: { pull_request: {} } } });
		expect(of("schedule")).not.toBe(of("push"));
	});

	it("fills the caches that pull requests read on a push to main, after verify", () => {
		const cache = jobs.cache!;
		expect(cache.needs).toEqual(["verify"]);
		expect(jobs.verify!.needs).not.toContain("cache");
		expect(/^ {2}cache:\n(?: {4}.*\n)*? {4}continue-on-error: true$/m.test(yaml)).toBe(true);
		for (const [event_name, ref] of [
			["push", "refs/heads/main"],
			["push", "refs/heads/feat/v0.1-foundation"],
			["pull_request", "refs/pull/1/merge"],
			["schedule", "refs/heads/main"],
		]) {
			const state = { cancelled: () => false, github: { event_name, ref } };
			expect(evaluateCondition(cache.if!, state)).toBe(event_name === "push" && ref === "refs/heads/main");
		}
		const caches = (job: WorkflowJob) =>
			job.steps
				.filter((step) => step.uses?.startsWith("actions/cache@"))
				.map(({ uses, with: input }) => {
					const { "lookup-only": _, ...rest } = input!;
					return { uses, ...rest };
				});
		expect(caches(cache)).toEqual(caches(jobs.e2e!));
		const identify = (job: WorkflowJob) => job.steps.find((step) => step.id === "chromium")!.run;
		expect(identify(cache)).toBe(identify(jobs.e2e!));
		const node = (job: WorkflowJob) => job.steps.find((step) => step.uses?.startsWith("actions/setup-node@"))!.with;
		for (const reader of ["check", "unit"]) expect(node(cache)).toEqual(node(jobs[reader]!));
		expect(yaml).toContain("      npm_config_store_dir: /home/runner/.pnpm-store\n");
		expect(yaml).toContain('echo "npm_config_store_dir=/home/runner/.pnpm-store" >> "$GITHUB_ENV"');
	});
});
