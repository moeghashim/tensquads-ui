import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

const selectScript = resolve("scripts/e2e-select.mjs");
const shardsScript = resolve("scripts/e2e-shards.mjs");
const playwrightCli = resolve("node_modules/@playwright/test/cli.js");
const tempDirs: string[] = [];

type SelectPlan = {
	mode: "full" | "selected" | "none";
	specs: string[];
	smokeRoutes: string[];
	reasons: string[];
	predictedSeconds: number;
	totalSeconds: number;
};

async function createTempDir(prefix: string) {
	const dir = await mkdtemp(join(tmpdir(), prefix));
	tempDirs.push(dir);
	return dir;
}

function runSelectCli(args: string[]): { status: number | null; stdout: string; stderr: string; plan?: SelectPlan } {
	const result = spawnSync(process.execPath, [selectScript, ...args], {
		encoding: "utf8",
		maxBuffer: 10 * 1024 * 1024,
	});
	const plan = result.status === 0 && result.stdout.trim() ? (JSON.parse(result.stdout) as SelectPlan) : undefined;
	return { status: result.status, stdout: result.stdout, stderr: result.stderr, plan };
}

function selectForFiles(files: string[], extraArgs: string[] = []): SelectPlan {
	const result = runSelectCli(["--files-json", JSON.stringify(files), ...extraArgs]);
	expect(result.status, result.stderr).toBe(0);
	expect(result.plan).toBeDefined();
	return result.plan!;
}

afterEach(async () => {
	await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

describe("e2e-select script", () => {
	it("matches an independent hand-written oracle for GoalCard (isolated OpenUI component)", () => {
		// Hand-written oracle from reading packages/ui/src/react/GoalCard, apps/preview/src, and e2e/*.spec.ts:
		// GoalCard is rendered on /components/GoalCard (e2e/goal-card.spec.ts), registered in OpenUI
		// (e2e/openui/fixtures.spec.ts), documented in e2e/component-docs.spec.ts, and smoke-tested on
		// /components/GoalCard (e2e/locale-theme-smoke-1.spec.ts). It is NOT in catalog-preview.tsx or any template.
		const plan = selectForFiles(["packages/ui/src/react/GoalCard/GoalCard.tsx"]);

		expect(plan.mode).toBe("selected");
		expect(plan.specs).toEqual([
			"e2e/component-docs.spec.ts",
			"e2e/goal-card.spec.ts",
			"e2e/locale-theme-smoke-1.spec.ts",
			"e2e/openui/fixtures.spec.ts",
		]);
		expect(plan.smokeRoutes).toEqual(["/components/GoalCard"]);
		// Must not pull in unrelated component or route specs
		expect(plan.specs).not.toContain("e2e/button.spec.ts");
		expect(plan.specs).not.toContain("e2e/canvas-flow.spec.ts");
		expect(plan.specs).not.toContain("e2e/templates.spec.ts");
	});

	it("matches an independent hand-written oracle for Timeline (component used in TeamBoard template and catalog preview)", () => {
		// Hand-written oracle from reading packages/ui/src/react/Timeline, templates/team-board/TeamBoard.tsx,
		// apps/preview/src/components/catalog-preview.tsx, and e2e/*.spec.ts:
		// Timeline is rendered on /components/Timeline (e2e/status-components.spec.ts),
		// /templates/team-board (e2e/templates.spec.ts), /components and / via catalog-preview.tsx (e2e/preview.spec.ts),
		// registered in OpenUI (e2e/openui/fixtures.spec.ts), documented (e2e/component-docs.spec.ts),
		// and smoke-tested on those 4 routes.
		const plan = selectForFiles(["packages/ui/src/react/Timeline/Timeline.tsx"]);

		expect(plan.mode).toBe("selected");
		expect(plan.smokeRoutes).toEqual(["/", "/components", "/components/Timeline", "/templates/team-board"]);
		expect(plan.specs).toEqual(
			expect.arrayContaining([
				"e2e/component-docs.spec.ts",
				"e2e/locale-theme-smoke-1.spec.ts",
				"e2e/openui/fixtures.spec.ts",
				"e2e/preview.spec.ts",
				"e2e/status-components.spec.ts",
				"e2e/templates.spec.ts",
			]),
		);
		// Must not pull in unrelated component specs
		expect(plan.specs).not.toContain("e2e/button.spec.ts");
		expect(plan.specs).not.toContain("e2e/date-range-picker.spec.ts");
		expect(plan.specs).not.toContain("e2e/bar-chart-layout.spec.ts");
		expect(plan.specs).not.toContain("e2e/dialog.spec.ts");
	});

	it("follows reverse imports for a component imported by many components (Badge) and includes all their specs", () => {
		const plan = selectForFiles(["packages/ui/src/react/Badge/Badge.tsx"]);

		expect(plan.mode).toBe("selected");
		// Badge is imported by AgentRun, ApprovalCard, BulkGeneration, Canvas, DataTable, GenerationQueue,
		// GoalCard, LiveRuns, RunWaterfall, Sidebar, TaskQueue, WorkflowCard, and multiple templates/dashboards.
		expect(plan.specs).toEqual(
			expect.arrayContaining([
				"e2e/agent-run.spec.ts",
				"e2e/approval-sizing.spec.ts",
				"e2e/badge.spec.ts",
				"e2e/bulk-generation.spec.ts",
				"e2e/canvas.spec.ts",
				"e2e/data-table-empty-state.spec.ts",
				"e2e/generation-queue.spec.ts",
				"e2e/goal-card.spec.ts",
				"e2e/live-runs.spec.ts",
				"e2e/run-waterfall.spec.ts",
				"e2e/sidebar.spec.ts",
				"e2e/task-queue.spec.ts",
				"e2e/templates.spec.ts",
				"e2e/workflow-components.spec.ts",
				"e2e/locale-theme-smoke-1.spec.ts",
			]),
		);
		expect(plan.smokeRoutes).toEqual(
			expect.arrayContaining(["/components/Badge", "/components/AgentRun", "/components/GoalCard", "/templates/dashboard"]),
		);
		expect(plan.specs).not.toContain("e2e/date-range-picker.spec.ts");
	});

	it("returns full when a component is imported by the shared site shell (Button)", () => {
		const plan = selectForFiles(["packages/ui/src/react/Button/Button.tsx"]);

		expect(plan.mode).toBe("full");
		expect(plan.smokeRoutes).toEqual([]);
		expect(plan.reasons.some((reason) => reason.includes("site-shell.tsx"))).toBe(true);
	});

	it("returns full for shared core files (tokens, styles, __root, lockfile, workflow, helpers, design)", () => {
		const sharedCoreCases = [
			"packages/ui/src/tokens/tokens.css",
			"packages/ui/src/styles/button.css",
			"apps/preview/src/routes/__root.tsx",
			"apps/preview/src/components/site-shell.tsx",
			"pnpm-lock.yaml",
			"package.json",
			".github/workflows/ci.yml",
			"playwright.config.ts",
			"e2e/helpers/preview.ts",
			"scripts/e2e-shards.mjs",
			"design/tokens.json",
			"packages/ui/src/openui/registry.ts",
		];

		for (const file of sharedCoreCases) {
			const plan = selectForFiles([file]);
			expect(plan.mode, `Expected full for ${file}`).toBe("full");
			expect(plan.specs.length, `Expected all specs for ${file}`).toBeGreaterThan(50);
			expect(plan.smokeRoutes).toEqual([]);
		}
	});

	it("returns full for unknown or unmapped paths", () => {
		const plan = selectForFiles(["some/unmapped/path/file.ts"]);
		expect(plan.mode).toBe("full");
		expect(plan.reasons.some((reason) => reason.includes("Unmapped file"))).toBe(true);
	});

	it("returns none for docs-only, dev-only, design-mock, and unit-test-only changes", () => {
		const noneCases = [
			["README.md"],
			["PLAN.md", "AGENTS.md"],
			["dev/open-questions.md"],
			[".agents/skills/tensquads-ui/SKILL.md"],
			["apps/preview/.impeccable/mocks/chat-page/chat-page.mjs"],
			["packages/ui/src/react/Button/Button.test.tsx", "scripts/e2e-select.test.ts"],
		];

		for (const files of noneCases) {
			const plan = selectForFiles(files);
			expect(plan.mode, `Expected none for ${files.join(", ")}`).toBe("none");
			expect(plan.specs).toEqual([]);
			expect(plan.smokeRoutes).toEqual([]);
			expect(plan.predictedSeconds).toBe(0);
		}
	});

	it("selects only the changed spec for a spec-only change", () => {
		const plan = selectForFiles(["e2e/canvas-flow.spec.ts", "e2e/preview.spec.ts"]);
		expect(plan.mode).toBe("selected");
		expect(plan.specs).toEqual(["e2e/canvas-flow.spec.ts", "e2e/preview.spec.ts"]);
		expect(plan.smokeRoutes).toEqual([]);
	});

	it("maps DESIGN.md to design-guide, agent-docs, and the /foundations/guide smoke route", () => {
		const plan = selectForFiles(["DESIGN.md"]);
		expect(plan.mode).toBe("selected");
		expect(plan.specs).toEqual(
			expect.arrayContaining([
				"e2e/agent-docs.spec.ts",
				"e2e/design-guide.spec.ts",
				"e2e/locale-theme-smoke-1.spec.ts",
			]),
		);
		expect(plan.smokeRoutes).toEqual(["/foundations/guide"]);
	});

	it("always returns full on push and workflow_dispatch events even for docs-only changes", () => {
		for (const eventName of ["push", "workflow_dispatch"]) {
			const plan = selectForFiles(["README.md"], ["--event", eventName]);
			expect(plan.mode).toBe("full");
			expect(plan.specs.length).toBeGreaterThan(50);
			expect(plan.reasons[0]).toContain(eventName);
		}
	});

	it("writes GitHub Actions outputs when --github-output is provided", async () => {
		const dir = await createTempDir("e2e-select-gh-");
		const outputFile = join(dir, "github-output.txt");
		const result = runSelectCli([
			"--event",
			"pull_request",
			"--files-json",
			JSON.stringify(["e2e/button.spec.ts"]),
			"--github-output",
			outputFile,
		]);
		expect(result.status, result.stderr).toBe(0);

		const text = await readFile(outputFile, "utf8");
		expect(text).toContain("mode=selected\n");
		expect(text).toContain('specs=["e2e/button.spec.ts"]\n');
		expect(text).toContain("smoke_routes=[]\n");
	});
});

describe("selective sharding and SMOKE_ROUTES filtering", () => {
	it("bin-packs --files-json into only as many shards as needed and leaves unused shards empty", () => {
		const files = ["e2e/canvas-flow.spec.ts", "e2e/preview.spec.ts"];
		const assigned: string[][] = [];

		for (let k = 1; k <= 4; k += 1) {
			const res = spawnSync(
				process.execPath,
				[shardsScript, "--shard", `${k}/4`, "--files-json", JSON.stringify(files)],
				{ encoding: "utf8" },
			);
			expect(res.status, res.stderr).toBe(0);
			const lines = res.stdout
				.split("\n")
				.map((l) => l.trim())
				.filter(Boolean);
			assigned.push(lines);
		}

		expect(assigned.flat().sort()).toEqual([...files].sort());
		expect(assigned[2]).toEqual([]);
		expect(assigned[3]).toEqual([]);
	});

	it("restricts Playwright smoke tests to SMOKE_ROUTES on slice 1 and leaves slices 2..8 empty", () => {
		const selectedRoutes = ["/components/GoalCard", "/foundations/guide"];
		const list1 = spawnSync(
			process.execPath,
			[playwrightCli, "test", "--list", "--reporter=json", "e2e/locale-theme-smoke-1.spec.ts"],
			{
				encoding: "utf8",
				env: { ...process.env, SMOKE_ROUTES: JSON.stringify(selectedRoutes) },
				maxBuffer: 10 * 1024 * 1024,
			},
		);
		expect(list1.status, list1.stderr).toBe(0);
		const parsed1 = JSON.parse(list1.stdout) as {
			suites: Array<{ specs?: Array<{ title: string }>; suites?: Array<{ specs?: Array<{ title: string }> }> }>;
		};
		const titles1: string[] = [];
		for (const s of parsed1.suites ?? []) {
			for (const sp of s.specs ?? []) titles1.push(sp.title);
			for (const child of s.suites ?? []) {
				for (const sp of child.specs ?? []) titles1.push(sp.title);
			}
		}
		expect(titles1).toContain("every parameterized file route has matching smoke URLs");
		expect(titles1.some((t) => t.startsWith("smoke /components/GoalCard "))).toBe(true);
		expect(titles1.some((t) => t.startsWith("smoke /foundations/guide "))).toBe(true);
		expect(titles1.filter((t) => t.startsWith("smoke "))).toHaveLength(2);

		const list2 = spawnSync(
			process.execPath,
			[playwrightCli, "test", "--list", "--reporter=json", "e2e/locale-theme-smoke-2.spec.ts"],
			{
				encoding: "utf8",
				env: { ...process.env, SMOKE_ROUTES: JSON.stringify(selectedRoutes) },
				maxBuffer: 10 * 1024 * 1024,
			},
		);
		// Playwright exits 1 with "No tests found" when a spec registers zero tests (slice 2 is never passed in CI).
		const parsed2 = list2.stdout.trim() ? JSON.parse(list2.stdout) : { suites: [] };
		expect(parsed2.suites ?? []).toEqual([]);
	});
});
