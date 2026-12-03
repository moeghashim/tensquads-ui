import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

const selectScript = resolve("scripts/e2e-select.mjs");
const shardsScript = resolve("scripts/e2e-shards.mjs");
const playwrightCli = resolve("node_modules/@playwright/test/cli.js");
const tempDirs: string[] = [];
const templateRoutes = [
	"/templates/app-shell",
	"/templates/chat",
	"/templates/dashboard",
	"/templates/list",
	"/templates/list-detail",
	"/templates/settings",
	"/templates/team-board",
];

type SelectPlan = {
	mode: "full" | "selected" | "none";
	specs: string[];
	smokeRoutes: string[];
	openuiComponents: string[];
	shards: number[];
	shardCount: number;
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
	it("selects GoalCard documentation consumers from the published route contract", () => {
		const plan = selectForFiles(["packages/ui/src/react/GoalCard/GoalCard.md"]);

		expect(plan.mode).toBe("selected");
		expect(plan.specs).toEqual([
			"e2e/agent-docs.spec.ts",
			"e2e/component-docs.spec.ts",
			"e2e/goal-card.spec.ts",
			"e2e/locale-theme-smoke-1.spec.ts",
			"e2e/page-width.spec.ts",
		]);
		expect(plan.smokeRoutes).toEqual(["/components/GoalCard"]);
		expect(plan.openuiComponents).toEqual([]);
	});

	it("selects Timeline.tsx consumers (component page, catalog/home, team-board template, OpenUI fixture)", () => {
		const plan = selectForFiles(["packages/ui/src/react/Timeline/Timeline.tsx"]);

		expect(plan.mode).toBe("selected");
		expect(plan.specs).toEqual([
			"e2e/agent-docs.spec.ts",
			"e2e/command-palette.spec.ts",
			"e2e/component-docs.spec.ts",
			"e2e/dashboard-demos.spec.ts",
			"e2e/design-reference.spec.ts",
			"e2e/locale-theme-smoke-1.spec.ts",
			"e2e/nodes-builder.spec.ts",
			"e2e/openui/fixtures.spec.ts",
			"e2e/page-width.spec.ts",
			"e2e/preview.spec.ts",
			"e2e/status-components.spec.ts",
			"e2e/templates.spec.ts",
		]);
		expect(plan.smokeRoutes).toEqual(["/", "/components", "/components/Timeline", ...templateRoutes]);
		expect(plan.openuiComponents).toEqual(["Timeline"]);
		expect(plan.shards).toEqual([1, 2, 3, 4]);
	});

	it.each([
		"packages/ui/src/react/Timeline/Timeline.openui.ts",
		"packages/ui/src/react/Timeline/Timeline.fixture.ar.txt",
		"packages/ui/src/react/Timeline/Timeline.fixture.en.txt",
	])("scopes %s to Timeline without escalating to full", (file) => {
		const plan = selectForFiles([file]);

		expect(plan.mode).toBe("selected");
		expect(plan.specs).toEqual([
			"e2e/agent-docs.spec.ts",
			"e2e/component-docs.spec.ts",
			"e2e/locale-theme-smoke-1.spec.ts",
			"e2e/openui/fixtures.spec.ts",
			"e2e/page-width.spec.ts",
			"e2e/status-components.spec.ts",
		]);
		expect(plan.smokeRoutes).toEqual(["/components/Timeline"]);
		expect(plan.openuiComponents).toEqual(["Timeline"]);
		expect(plan.shards).toEqual([1, 2, 3]);
	});

	it.each(["packages/ui/src/react/GoalCard/GoalCard.tsx", "packages/ui/src/react/GoalCard/GoalCard.css"])(
		"selects GoalCard consumers consistently for %s",
		(file) => {
			const plan = selectForFiles([file]);

			expect(plan.mode).toBe("selected");
			expect(plan.specs).toEqual(
				expect.arrayContaining([
					"e2e/goal-card.spec.ts",
					"e2e/openui/fixtures.spec.ts",
					"e2e/locale-theme-smoke-1.spec.ts",
					"e2e/component-docs.spec.ts",
					"e2e/preview.spec.ts",
				]),
			);
			expect(plan.smokeRoutes).toEqual(["/", "/components", "/components/GoalCard"]);
			expect(plan.openuiComponents).toEqual(["GoalCard"]);
		},
	);

	it.each([
		"packages/ui/src/react/Button/Button.fixture.en.txt",
		"packages/ui/src/react/Button/Button.fixture.ar.txt",
		"packages/ui/src/react/Button/Button.openui.ts",
	])("includes catalog smoke coverage for the explicit fixture consumer of %s", (file) => {
		const plan = selectForFiles([file]);

		expect(plan.mode).toBe("selected");
		expect(plan.smokeRoutes).toEqual(expect.arrayContaining(["/components", "/components/Button"]));
		expect(plan.specs).toEqual(
			expect.arrayContaining(["e2e/locale-theme-smoke-1.spec.ts", "e2e/openui/fixtures.spec.ts"]),
		);
		expect(plan.openuiComponents).toContain("Button");
	});

	it("discovers chat demo OpenUI stream consumers when Form.openui.ts changes", () => {
		const plan = selectForFiles(["packages/ui/src/react/Form/Form.openui.ts"]);

		expect(plan.mode).toBe("selected");
		expect(plan.smokeRoutes).toEqual(["/chat", "/components/Form", ...templateRoutes]);
		expect(plan.openuiComponents).toEqual(["Form"]);
		expect(plan.specs).toEqual(
			expect.arrayContaining([
				"e2e/chat-demo.spec.ts",
				"e2e/form.spec.ts",
				"e2e/templates.spec.ts",
				"e2e/openui/fixtures.spec.ts",
				"e2e/locale-theme-smoke-1.spec.ts",
			]),
		);
	});

	it.each(["Form", "Field"])("selects template stream consumers for %s OpenUI changes", (component) => {
		const plan = selectForFiles([`packages/ui/src/react/${component}/${component}.openui.ts`]);

		expect(plan.mode).toBe("selected");
		expect(plan.smokeRoutes).toEqual(expect.arrayContaining(templateRoutes));
		expect(plan.specs).toContain("e2e/templates.spec.ts");
	});

	it("selects shared primitives not in the app shell (Input, Field) without false shared-core escalation", () => {
		const inputPlan = selectForFiles(["packages/ui/src/react/Input/Input.tsx"]);
		expect(inputPlan.mode).toBe("selected");
		expect(inputPlan.specs).toEqual(
			expect.arrayContaining(["e2e/input-field.spec.ts", "e2e/form.spec.ts", "e2e/chat-demo.spec.ts"]),
		);
		expect(inputPlan.openuiComponents).toEqual(expect.arrayContaining(["Input", "Field", "Form"]));

		const fieldPlan = selectForFiles(["packages/ui/src/react/Field/Field.tsx"]);
		expect(fieldPlan.mode).toBe("selected");
		expect(fieldPlan.specs).toEqual(
			expect.arrayContaining(["e2e/input-field.spec.ts", "e2e/form.spec.ts", "e2e/chat-demo.spec.ts"]),
		);
	});

	it("scopes preview helpers and templates through dispatchers instead of escalating to full", () => {
		const overlayPlan = selectForFiles(["apps/preview/src/components/overlay-previews.tsx"]);
		expect(overlayPlan.mode).toBe("selected");
		expect(overlayPlan.smokeRoutes).toEqual([
			"/components/AlertDialog",
			"/components/Drawer",
			"/components/HoverCard",
			"/components/Popover",
		]);
		expect(overlayPlan.specs).toContain("e2e/overlays.spec.ts");

		const teamBoardPlan = selectForFiles(["templates/team-board/TeamBoard.tsx"]);
		expect(teamBoardPlan.mode).toBe("selected");
		expect(teamBoardPlan.smokeRoutes).toEqual(templateRoutes);
		expect(teamBoardPlan.specs).toContain("e2e/templates.spec.ts");
	});

	it.each(["templates/app-shell/AppShell.tsx", "templates/app-shell/app-shell.css"])(
		"selects every template route for the shared dispatcher dependency %s",
		(file) => {
			const plan = selectForFiles([file]);

			expect(plan.mode).toBe("selected");
			expect(plan.smokeRoutes).toEqual(templateRoutes);
			expect(plan.specs).toContain("e2e/templates.spec.ts");
		},
	);

	it("returns full for Button.tsx because the app shell (site-shell.tsx) renders Button on every route", () => {
		const plan = selectForFiles(["packages/ui/src/react/Button/Button.tsx"]);

		expect(plan.mode).toBe("full");
		expect(plan.smokeRoutes).toEqual([]);
		expect(plan.specs).toEqual(expect.arrayContaining(["e2e/dialog.spec.ts", "e2e/chat-demo.spec.ts"]));
		expect(plan.reasons).toEqual([
			"packages/ui/src/react/Button/Button.tsx is imported by shared core file apps/preview/src/components/site-shell.tsx",
		]);
	});

	it("falls back to full via the 50% duration cap for very widely used components like Badge", () => {
		const plan = selectForFiles(["packages/ui/src/react/Badge/Badge.tsx"]);

		expect(plan.mode).toBe("full");
		expect(plan.reasons[0]).toContain("exceed 50% of full suite");
	});

	it.each(["DESIGN.md", "apps/preview/src/routes/chat.tsx"])(
		"does not let coverage from %s hide an unmapped preview file",
		(knownFile) => {
			const plan = selectForFiles([knownFile, "apps/preview/src/server.ts"]);

			expect(plan.mode).toBe("full");
			expect(plan.reasons).toEqual(["Unmapped preview file: apps/preview/src/server.ts"]);
		},
	);

	it("keeps published-page consumers for a static route change", () => {
		const plan = selectForFiles(["apps/preview/src/routes/chat.tsx"]);

		expect(plan.mode).toBe("selected");
		expect(plan.specs).toEqual(expect.arrayContaining(["e2e/agent-docs.spec.ts", "e2e/page-width.spec.ts"]));
		expect(plan.smokeRoutes).toEqual(["/chat"]);
	});

	it("returns full for shared core files (tokens, styles, __root, site-shell, OpenUI core, lockfile, workflow, helpers, design)", () => {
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
			"packages/ui/src/openui/TensquadsRenderer.tsx",
			"packages/ui/src/openui/library.ts",
		];

		for (const file of sharedCoreCases) {
			const plan = selectForFiles([file]);
			expect(plan.mode, `Expected full for ${file}`).toBe("full");
			expect(plan.specs.length, `Expected all specs for ${file}`).toBeGreaterThan(50);
			expect(plan.smokeRoutes).toEqual([]);
			expect(plan.shards).toEqual([1, 2, 3, 4]);
			expect(plan.shardCount).toBe(4);
		}
	});

	it("returns full for unknown or unmapped paths", () => {
		const plan = selectForFiles(["some/unmapped/path/file.ts"]);
		expect(plan.mode).toBe("full");
		expect(plan.reasons.some((reason) => reason.includes("Unmapped file"))).toBe(true);
	});

	it("returns none with empty shards for docs-only, dev-only, design-mock, and unit-test-only changes", () => {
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
			expect(plan.openuiComponents).toEqual([]);
			expect(plan.shards).toEqual([]);
			expect(plan.shardCount).toBe(0);
			expect(plan.predictedSeconds).toBe(0);
		}
	});

	it("selects only the changed spec for a spec-only change and sizes shards to avoid empty containers", () => {
		const plan = selectForFiles(["e2e/canvas-flow.spec.ts", "e2e/preview.spec.ts"]);
		expect(plan.mode).toBe("selected");
		expect(plan.specs).toEqual(["e2e/canvas-flow.spec.ts", "e2e/preview.spec.ts"]);
		expect(plan.smokeRoutes).toEqual([]);
		expect(plan.shards).toEqual([1, 2]);
		expect(plan.shardCount).toBe(2);

		const singlePlan = selectForFiles(["e2e/button.spec.ts"]);
		expect(singlePlan.mode).toBe("selected");
		expect(singlePlan.shards).toEqual([1]);
		expect(singlePlan.shardCount).toBe(1);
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
			expect(plan.shards).toEqual([1, 2, 3, 4]);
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
			JSON.stringify(["packages/ui/src/react/Timeline/Timeline.openui.ts"]),
			"--github-output",
			outputFile,
		]);
		expect(result.status, result.stderr).toBe(0);

		const text = await readFile(outputFile, "utf8");
		expect(text).toContain("mode=selected\n");
		expect(text).toContain('smoke_routes=["/components/Timeline"]\n');
		expect(text).toContain('openui_components=["Timeline"]\n');
		expect(text).toContain("shards=[1,2,3]\n");
		expect(text).toContain("shard_count=3\n");
	});
});

describe("selective sharding, SMOKE_ROUTES, and OPENUI_COMPONENTS filtering", () => {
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

	it("accepts OPENUI_COMPONENTS in e2e/openui/fixtures.spec.ts without breaking test registration", () => {
		const list = spawnSync(
			process.execPath,
			[playwrightCli, "test", "--list", "--reporter=json", "e2e/openui/fixtures.spec.ts"],
			{
				encoding: "utf8",
				env: { ...process.env, OPENUI_COMPONENTS: JSON.stringify(["Timeline"]) },
				maxBuffer: 10 * 1024 * 1024,
			},
		);
		expect(list.status, list.stderr).toBe(0);
		const parsed = JSON.parse(list.stdout) as {
			suites: Array<{ specs?: Array<{ title: string }> }>;
		};
		const titles = parsed.suites.flatMap((s) => (s.specs ?? []).map((sp) => sp.title));
		expect(titles).toEqual([
			"every component fixture parses and renders in en",
			"every component fixture parses and renders in ar",
			"home demo fixture lines parse in both locales",
		]);
	});
});
