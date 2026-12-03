import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

interface WorkflowStep {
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
			} else if (rest.startsWith("if:")) {
				currentStep.if = rest.slice("if:".length).trim();
			}
			continue;
		}

		if (indent === 8 && currentStep) {
			if (trimmed.startsWith("run:")) {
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
			if (shard !== null && step.if) {
				const shardCond = step.if.match(/^matrix\.shard\s*==\s*(\d+)$/);
				if (shardCond && Number(shardCond[1]) !== shard) {
					continue;
				}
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
	it("covers every check in pnpm run check and check:preview and every Vitest shard without drops", () => {
		const workflowText = readFileSync(resolve(".github/workflows/ci.yml"), "utf8");
		const jobs = parseWorkflowJobs(workflowText);
		const rootScripts = readScripts("package.json");
		const previewScripts = readScripts("apps/preview/package.json");

		const verifyJob = jobs.verify;
		expect(verifyJob).toBeDefined();
		expect(verifyJob?.needs).toContain("check");
		expect(verifyJob?.needs).toContain("unit");

		const verifyGuard = verifyJob?.steps.find((step) => step.run === "exit 1")?.if ?? "";
		for (const neededJob of verifyJob?.needs ?? []) {
			expect(verifyGuard).toContain(`needs.${neededJob}.result != 'success'`);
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

		if (ciLeafSet.has(rootVitestKey)) {
			expect(ciLeafSet.has(rootVitestKey)).toBe(true);
			return;
		}

		const shardMatches = ciLeaves
			.filter((leaf) => leaf.cwd === ".")
			.map((leaf) => leaf.command.match(/^vitest run --shard=(\d+)\/(\d+)$/))
			.filter((match): match is RegExpMatchArray => match !== null)
			.map((match) => ({ index: Number(match[1]), total: Number(match[2]) }));

		expect(shardMatches.length).toBeGreaterThan(0);
		const totals = new Set(shardMatches.map((entry) => entry.total));
		expect(totals.size).toBe(1);
		const totalShards = shardMatches[0]?.total ?? 0;
		expect(totalShards).toBeGreaterThanOrEqual(2);

		const coveredIndices = shardMatches.map((entry) => entry.index).sort((a, b) => a - b);
		const expectedIndices = Array.from({ length: totalShards }, (_, index) => index + 1);
		expect(coveredIndices).toEqual(expectedIndices);
	});
});
