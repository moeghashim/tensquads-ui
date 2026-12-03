import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

interface WorkflowStep {
	name?: string;
	shell?: string;
	if?: string;
	run?: string;
}

interface WorkflowJob {
	name: string;
	needs: string[];
	shards: number[] | null;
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
			if (trimmed.startsWith("needs:")) {
				currentJob.needs = parseInlineArray(trimmed.slice("needs:".length));
			}
			continue;
		}

		if (!inSteps) {
			if (trimmed.startsWith("shard:")) {
				currentJob.shards = parseInlineArray(trimmed.slice("shard:".length)).map(Number);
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
			} else if (rest.startsWith("name:")) {
				currentStep.name = rest.slice("name:".length).trim();
			} else if (rest.startsWith("if:")) {
				currentStep.if = rest.slice("if:".length).trim();
			}
			continue;
		}

		if (indent === 8 && currentStep) {
			if (trimmed.startsWith("shell:")) {
				currentStep.shell = trimmed.slice("shell:".length).trim();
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

function evaluateCondition(condition: string, context: Record<string, unknown>): boolean {
	const expression = condition
		.trim()
		.replace(/^\$\{\{\s*([\s\S]*?)\s*\}\}$/, "$1")
		.replace(/needs\.([\w-]+)\./g, 'needs["$1"].')
		.replace(/steps\.([\w-]+)\./g, 'steps["$1"].');
	return Boolean(runInNewContext(expression, context));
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
					needs: { "e2e-plan": { outputs: { mode: "full" } } },
					steps: { "shard-files": { outputs: { has_files: "true" } } },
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
		const shardStep = jobs.e2e?.steps.find((step) => step.name === "Run Playwright shard ${{ matrix.shard }}/4");

		expect(shardStep).toBeDefined();
		expect(shardStep?.shell).toBe("bash");
	});


	it("covers every check in pnpm run check and check:preview and every Vitest shard without drops", () => {
		const workflowText = readFileSync(resolve(".github/workflows/ci.yml"), "utf8");
		const jobs = parseWorkflowJobs(workflowText);
		const rootScripts = readScripts("package.json");
		const previewScripts = readScripts("apps/preview/package.json");

		const verifyJob = jobs.verify;
		expect(verifyJob).toBeDefined();
		const requiredJobs = ["check", "unit", "git-install", "e2e"];
		expect(verifyJob?.needs.toSorted()).toEqual(requiredJobs.toSorted());

		const verifyGuard = verifyJob?.steps.find((step) => step.run === "exit 1")?.if ?? "";
		const results = ["success", "failure", "cancelled", "skipped"];
		const combinations = requiredJobs.reduce<string[][]>(
			(rows) => rows.flatMap((row) => results.map((result) => [...row, result])),
			[[]],
		);
		for (const row of combinations) {
			const needs = Object.fromEntries(requiredJobs.map((job, index) => [job, { result: row[index] }]));
			expect(evaluateCondition(verifyGuard, { needs }), JSON.stringify(needs)).toBe(
				row.some((result) => result !== "success"),
			);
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
