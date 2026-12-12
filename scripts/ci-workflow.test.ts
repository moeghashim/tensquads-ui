import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

interface WorkflowStep {
	id?: string;
	name?: string;
	uses?: string;
	shell?: string;
	if?: string;
	run?: string;
}

interface WorkflowJob {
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

	const flushBlockScalar = () => {
		if (blockScalarIndent !== null && currentStep) {
			currentStep.run = blockScalarLines.join("\n").trim();
		}
		blockScalarIndent = null;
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

		if (indent === 6 && trimmed.startsWith("- ")) {
			currentStep = {};
			currentJob.steps.push(currentStep);
			const rest = trimmed.slice(2).trim();
			if (rest.startsWith("run:")) {
				const value = rest.slice("run:".length).trim();
				if (value === "|" || value === ">") {
					blockScalarIndent = indent;
					blockScalarLines = [];
				} else {
					currentStep.run = value;
				}
			} else if (rest.startsWith("uses:")) {
				currentStep.uses = rest.slice("uses:".length).trim();
			} else if (rest.startsWith("name:")) {
				currentStep.name = rest.slice("name:".length).trim();
			} else if (rest.startsWith("if:")) {
				currentStep.if = rest.slice("if:".length).trim();
			}
			continue;
		}

		if (indent === 8 && currentStep) {
			if (trimmed.startsWith("id:")) {
				currentStep.id = trimmed.slice("id:".length).trim();
			} else if (trimmed.startsWith("shell:")) {
				currentStep.shell = trimmed.slice("shell:".length).trim();
			} else if (trimmed.startsWith("uses:")) {
				currentStep.uses = trimmed.slice("uses:".length).trim();
			} else if (trimmed.startsWith("run:")) {
				const value = trimmed.slice("run:".length).trim();
				if (value === "|" || value === ">") {
					blockScalarIndent = indent;
					blockScalarLines = [];
				} else {
					currentStep.run = value;
				}
			} else if (trimmed.startsWith("if:")) {
				currentStep.if = trimmed.slice("if:".length).trim();
			}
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

	const parallelMatch = trimmed.match(/^node (?:\.\.\/\.\.\/)?scripts\/run-parallel\.mjs\s+(.+)$/);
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
						plan: { outputs: { mode: "full", shard_count: "4" } },
						"shard-files": { outputs: { has_files: "true" } },
					},
				})
			) {
				continue;
			}
			const interpolated =
				shard === null ? step.run : step.run.replaceAll("${{ matrix.shard }}", String(shard));
			if (interpolated.includes("\n")) continue;
			commands.push(...resolveCommand(interpolated, ".", rootScripts, previewScripts));
		}
	}

	return commands;
}

describe("CI workflow coverage", () => {
	it("uses the Bash interpreter for Playwright shard execution in the container", () => {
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
		expect(e2eJob?.displayName).toBe("e2e (${{ matrix.shard }}/14)");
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
		const plan = e2e?.steps.find((step) => step.name === "Plan full Playwright shard");
		const run = e2e?.steps.find((step) => step.name?.startsWith("Run Playwright shard "));
		const download = verify?.steps.find((step) => step.uses?.startsWith("actions/download-artifact@"));
		const union = verify?.steps.find((step) => step.name === "Verify full Playwright inventory");
		expect(yaml).toContain("mode: ${{ steps.plan.outputs.mode }}");
		expect(plan?.run).toContain('--plan-full "$SHARD_INDEX/14" > manifest.json');
		expect(run?.run).toContain('["exec", "playwright", "test", ...args]');
		expect(yaml).toContain("name: playwright-json-shard-${{ matrix.shard }}");
		expect(yaml).toContain("name: screenshots-shard-${{ matrix.shard }}");
		expect(yaml).toContain("test-results/playwright-report.json\n            test-results/manifest.json");
		expect(yaml).toContain("pattern: playwright-json-shard-*");
		expect(union?.run).toContain("--verify-full 14 reports/playwright-json-shard-*");
		for (const mode of ["none", "selected", "full"]) {
			const context = { steps: { plan: { outputs: { mode } } }, needs: { e2e: { outputs: { mode } } } };
			for (const step of [plan, download, union]) {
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

	it.each([
		{ event: "pull_request", changedFile: "e2e/a.spec.ts", mode: "selected", shardCount: 1 },
		{ event: "pull_request", changedFile: "README.md", mode: "none", shardCount: 0 },
		{ event: "pull_request", changedFile: "package.json", mode: "full", shardCount: 4 },
		{ event: "push", changedFile: "e2e/a.spec.ts", mode: "full", shardCount: 4 },
		{ event: "workflow_dispatch", changedFile: "e2e/a.spec.ts", mode: "full", shardCount: 4 },
	])("emits $mode plans for $event changing $changedFile on every shard", ({ event, changedFile, mode, shardCount }) => {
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
			for (const shard of jobs.e2e?.shards ?? []) {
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

	it("fails when shard_count exceeds the e2e matrix size", () => {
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
					PLAN_MODE: "full",
					PLAN_SPECS: '["e2e/badge.spec.ts"]',
					SHARD_COUNT: "15",
					SHARD_INDEX: "1",
				},
			});
			expect(result.status).toBe(1);
			expect(result.stdout).toContain(
				"::error::E2E plan has 15 shards but the e2e matrix has 14 jobs; raise the matrix or lower MAX_SHARDS.",
			);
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
