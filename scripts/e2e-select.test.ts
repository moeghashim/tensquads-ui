import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
	filterOpenUIComponents,
	filterRoutes,
	filterSmokeSlice,
	isAnyRouteSelected,
	isRoutePrefixSelected,
	isRouteSelected,
	parseE2ERoutesEnv,
	parseOpenUIComponentsEnv,
	parseSmokeRoutesEnv,
} from "../e2e/helpers/e2e-filters";
import { getRegisteredComponents } from "../packages/ui/src/openui";
import { selectE2E } from "./e2e-select.mjs";
import { assignShards, loadDurations } from "./e2e-shards.mjs";

const selectScript = resolve("scripts/e2e-select.mjs");
const fixtureDurationsPath = resolve("scripts/fixtures/e2e-select-durations.json");
const fixtureDurations = loadDurations(fixtureDurationsPath);
const tempDirs: string[] = [];
const templateRoutes = [
	"/templates/app-shell",
	"/templates/chat",
	"/templates/competitor-report",
	"/templates/dashboard",
	"/templates/list",
	"/templates/list-detail",
	"/templates/live-chat",
	"/templates/onboarding",
	"/templates/owner-home",
	"/templates/products",
	"/templates/settings",
	"/templates/super-admin",
	"/templates/team-board",
];

type SelectPlan = {
	mode: "full" | "selected" | "none";
	specs: string[];
	smokeRoutes: string[];
	crawlRoutes: string[];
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

function selectForFiles(changedFiles: string[], options: { eventName?: string | null } = {}): SelectPlan {
	return selectE2E({
		changedFiles,
		eventName: options.eventName ?? null,
		durations: fixtureDurations,
	}) as SelectPlan;
}

afterEach(async () => {
	await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

describe("e2e-select script", () => {
	it.each([
		{ folder: "workflow-builder", routes: ["/nodes", "/nodes/onboarding", "/nodes/orders", "/nodes/support"] },
		{ folder: "workflows", routes: ["/workflows"] },
	])("selects the published routes for $folder README changes", ({ folder, routes }) => {
		const plan = selectForFiles([`templates/${folder}/README.md`]);
		expect(plan.mode).toBe("selected");
		expect(plan.crawlRoutes).toEqual(routes);
		expect(plan.smokeRoutes).toEqual(routes);
		expect(plan.specs).toContain("e2e/agent-docs.spec.ts");
		expect(plan.specs).toContain("e2e/locale-theme-smoke-1.spec.ts");
	});

	it.each([
		{ file: "templates/workflow-builder/WorkflowBuilder.tsx", route: "/nodes" },
		{ file: "templates/workflows/Workflows.tsx", route: "/workflows" },
	])("keeps real template routes while tracing importers for $file", ({ file, route }) => {
		const plan = selectForFiles([file]);
		expect(plan.mode).toBe("selected");
		expect(plan.crawlRoutes).toContain(route);
		expect(plan.crawlRoutes.some((path) => path.startsWith("/templates/workflow"))).toBe(false);
	});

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

	// Task 014 requires heading parity for setup, foundations, and guides.
	// These plans must keep that coverage without adding it to unrelated component changes.
	it.each([
		{ file: "apps/preview/src/routes/get-started.tsx", route: "/get-started" },
		{ file: "apps/preview/src/routes/foundations.index.tsx", route: "/foundations" },
		{ file: "DESIGN.md", route: "/foundations/guide" },
	])("selects Markdown heading parity for $route changes", ({ file, route }) => {
		const plan = selectForFiles([file]);

		expect(plan.mode).toBe("selected");
		expect(plan.specs).toContain("e2e/markdown-headings.spec.ts");
		expect(plan.crawlRoutes).toContain(route);
	});

	it("selects Timeline.tsx consumers (component page, catalog/home, team-board template, OpenUI fixture)", () => {
		const plan = selectForFiles(["packages/ui/src/react/Timeline/Timeline.tsx"]);

		expect(plan.mode).toBe("selected");
		expect(plan.specs).toEqual([
			"e2e/agent-docs.spec.ts",
			"e2e/axe.spec.ts",
			"e2e/catalog-cards.spec.ts",
			"e2e/command-palette.spec.ts",
			"e2e/component-docs.spec.ts",
			"e2e/dashboard-demos.spec.ts",
			"e2e/design-reference.spec.ts",
			"e2e/find-by-task.spec.ts",
			"e2e/guided-examples.spec.ts",
			"e2e/home-stage.spec.ts",
			"e2e/layer-css.spec.ts",
			"e2e/live-chat.spec.ts",
			"e2e/locale-theme-smoke-1.spec.ts",
			"e2e/nodes-builder.spec.ts",
			"e2e/openui/fixtures.spec.ts",
			"e2e/page-width.spec.ts",
			"e2e/preview.spec.ts",
			"e2e/status-components.spec.ts",
			"e2e/super-admin.spec.ts",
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
			// The admin demo renders the shell too: the owner view of the super admin template uses it.
			expect(plan.smokeRoutes).toEqual(["/dashboards/admin", ...templateRoutes]);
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
			const plan = selectForFiles(["README.md"], { eventName });
			expect(plan.mode).toBe("full");
			expect(plan.specs.length).toBeGreaterThan(50);
			expect(plan.shards).toEqual([1, 2, 3, 4]);
			expect(plan.shardCount).toBeLessThanOrEqual(4);
			expect(plan.reasons[0]).toContain(eventName);
		}
	});

	it("parses CLI flags and writes GitHub Actions outputs when --github-output is provided", async () => {
		const dir = await createTempDir("e2e-select-gh-");
		const outputFile = join(dir, "github-output.txt");
		const result = runSelectCli([
			"--event",
			"pull_request",
			"--files-json",
			JSON.stringify(["packages/ui/src/react/Timeline/Timeline.openui.ts"]),
			"--durations",
			fixtureDurationsPath,
			"--github-output",
			outputFile,
		]);
		expect(result.status, result.stderr).toBe(0);
		expect(result.plan?.mode).toBe("selected");
		expect(result.plan?.smokeRoutes).toEqual(["/components/Timeline"]);
		expect(result.plan?.openuiComponents).toEqual(["Timeline"]);

		const text = await readFile(outputFile, "utf8");
		expect(text).toContain("mode=selected\n");
		expect(text).toContain('smoke_routes=["/components/Timeline"]\n');
		expect(text).toContain('openui_components=["Timeline"]\n');
		expect(text).toContain("shards=[1,2,3]\n");
		expect(text).toContain("shard_count=3\n");
	});

	it("refuses --base together with --files-json without writing --github-output", async () => {
		const dir = await createTempDir("e2e-select-both-");
		const outputFile = join(dir, "github-output.txt");
		const result = runSelectCli([
			"--base",
			"HEAD~1",
			"--files-json",
			JSON.stringify(["README.md"]),
			"--github-output",
			outputFile,
		]);
		expect(result.status).toBe(1);
		expect(result.stderr.trim()).toBe("Use --base or --files-json, not both.");
		await expect(readFile(outputFile, "utf8")).rejects.toMatchObject({ code: "ENOENT" });
	});

	it("refuses --durations without a path value", () => {
		const trailing = runSelectCli(["--durations"]);
		expect(trailing.status).toBe(1);
		expect(trailing.stderr.trim()).toBe("Missing value for --durations.");

		const followedByFlag = runSelectCli(["--durations", "--event", "pull_request"]);
		expect(followedByFlag.status).toBe(1);
		expect(followedByFlag.stderr.trim()).toBe("Missing value for --durations.");
	});
});

describe("selective sharding, SMOKE_ROUTES, and OPENUI_COMPONENTS filtering", () => {
	const sampleSmokeRoutes = [
		{ route: "/", kind: "site" as const },
		{ route: "/components", kind: "site" as const },
		{ route: "/components/GoalCard", kind: "component" as const },
		{ route: "/components/Timeline", kind: "component" as const },
		{ route: "/foundations/guide", kind: "site" as const },
		{ route: "/templates/app-shell", kind: "site" as const },
		{ route: "/templates/chat", kind: "site" as const },
		{ route: "/templates/dashboard", kind: "site" as const },
		{ route: "/templates/team-board", kind: "site" as const },
		{ route: "/chat", kind: "site" as const },
	];

	it("bin-packs selected specs into only as many shards as needed and leaves unused shards empty", () => {
		const files = ["e2e/canvas-flow.spec.ts", "e2e/preview.spec.ts"];
		const { durations } = loadDurations(fixtureDurationsPath);
		const shards = assignShards(files, durations, 4);
		const assigned = shards.map((shard) => shard.files);

		expect(assigned.flat().sort()).toEqual([...files].sort());
		expect(assigned[2]).toEqual([]);
		expect(assigned[3]).toEqual([]);
	});

	it("parses SMOKE_ROUTES for unset, empty, valid, invalid JSON, and non-string arrays", () => {
		expect(parseSmokeRoutesEnv(undefined)).toBeNull();
		expect(parseSmokeRoutesEnv("")).toBeNull();
		expect(parseSmokeRoutesEnv("   ")).toBeNull();
		expect(parseSmokeRoutesEnv("[]")).toEqual(new Set());
		expect(parseSmokeRoutesEnv('["/components/Timeline","/foundations/guide"]')).toEqual(
			new Set(["/components/Timeline", "/foundations/guide"]),
		);

		expect(() => parseSmokeRoutesEnv("{not-json")).toThrow(/SMOKE_ROUTES must be a valid JSON array of route strings/);
		expect(() => parseSmokeRoutesEnv('{"route":"/"}')).toThrow("SMOKE_ROUTES must be a JSON array of route strings.");
		expect(() => parseSmokeRoutesEnv('"/components/Timeline"')).toThrow(
			"SMOKE_ROUTES must be a JSON array of route strings.",
		);
		expect(() => parseSmokeRoutesEnv("[123]")).toThrow("SMOKE_ROUTES must be a JSON array of route strings.");
		expect(() => parseSmokeRoutesEnv('["/components/Timeline", null]')).toThrow(
			"SMOKE_ROUTES must be a JSON array of route strings.",
		);
	});

	it("filters smoke routes on slice 0, leaves slices 1..7 empty, and partitions all routes when unset", () => {
		// Unset and blank env keep full round-robin partitioning across all 8 slices.
		for (const envValue of [undefined, "", "   "]) {
			const partitioned = Array.from({ length: 8 }, (_, slice) => filterSmokeSlice(sampleSmokeRoutes, slice, 8, envValue));
			const flattened = partitioned.flat().map((entry) => entry.route);
			expect(flattened).toHaveLength(sampleSmokeRoutes.length);
			expect(new Set(flattened).size).toBe(sampleSmokeRoutes.length);
			expect([...flattened].sort()).toEqual(sampleSmokeRoutes.map((entry) => entry.route).sort());
		}

		// Valid filter: slice 0 gets the exact matching routes; slices 1..7 get none.
		const timelineFilter = JSON.stringify(["/components/Timeline"]);
		expect(filterSmokeSlice(sampleSmokeRoutes, 0, 8, timelineFilter)).toEqual([
			{ route: "/components/Timeline", kind: "component" },
		]);
		for (let slice = 1; slice < 8; slice += 1) {
			expect(filterSmokeSlice(sampleSmokeRoutes, slice, 8, timelineFilter)).toEqual([]);
		}

		const multiFilter = JSON.stringify(["/components/GoalCard", "/foundations/guide"]);
		expect(filterSmokeSlice(sampleSmokeRoutes, 0, 8, multiFilter).map((entry) => entry.route)).toEqual([
			"/components/GoalCard",
			"/foundations/guide",
		]);
		for (let slice = 1; slice < 8; slice += 1) {
			expect(filterSmokeSlice(sampleSmokeRoutes, slice, 8, multiFilter)).toEqual([]);
		}

		// Empty JSON array selects no routes on any slice.
		for (let slice = 0; slice < 8; slice += 1) {
			expect(filterSmokeSlice(sampleSmokeRoutes, slice, 8, "[]")).toEqual([]);
		}

		// Unknown route names are ignored without error.
		expect(filterSmokeSlice(sampleSmokeRoutes, 0, 8, JSON.stringify(["/components/DoesNotExist"]))).toEqual([]);
		expect(
			filterSmokeSlice(
				sampleSmokeRoutes,
				0,
				8,
				JSON.stringify(["/components/Timeline", "/components/DoesNotExist"]),
			).map((entry) => entry.route),
		).toEqual(["/components/Timeline"]);

		// Invalid slice arguments throw RangeError.
		expect(() => filterSmokeSlice(sampleSmokeRoutes, -1, 8, undefined)).toThrow(RangeError);
		expect(() => filterSmokeSlice(sampleSmokeRoutes, 8, 8, undefined)).toThrow(RangeError);
		expect(() => filterSmokeSlice(sampleSmokeRoutes, 0, 0, undefined)).toThrow(RangeError);
	});

	it("parses OPENUI_COMPONENTS for unset, empty, valid, invalid JSON, and non-string arrays", () => {
		expect(parseOpenUIComponentsEnv(undefined)).toBeNull();
		expect(parseOpenUIComponentsEnv("")).toBeNull();
		expect(parseOpenUIComponentsEnv("   ")).toBeNull();
		expect(parseOpenUIComponentsEnv("[]")).toEqual(new Set());
		expect(parseOpenUIComponentsEnv('["Timeline","GoalCard"]')).toEqual(new Set(["Timeline", "GoalCard"]));

		expect(() => parseOpenUIComponentsEnv("[invalid")).toThrow(
			/OPENUI_COMPONENTS must be a valid JSON array of component names/,
		);
		expect(() => parseOpenUIComponentsEnv('{"name":"Timeline"}')).toThrow(
			"OPENUI_COMPONENTS must be a JSON array of component names.",
		);
		expect(() => parseOpenUIComponentsEnv('"Timeline"')).toThrow(
			"OPENUI_COMPONENTS must be a JSON array of component names.",
		);
		expect(() => parseOpenUIComponentsEnv("[42]")).toThrow(
			"OPENUI_COMPONENTS must be a JSON array of component names.",
		);
		expect(() => parseOpenUIComponentsEnv('["Timeline", false]')).toThrow(
			"OPENUI_COMPONENTS must be a JSON array of component names.",
		);
	});

	it("filters registered OpenUI fixture components accurately for unset, empty, valid, and unknown names", () => {
		const registered = getRegisteredComponents();
		expect(registered.length).toBeGreaterThan(20);

		// Unset and blank env keep all registered components.
		expect(filterOpenUIComponents(registered, undefined)).toEqual(registered);
		expect(filterOpenUIComponents(registered, "")).toEqual(registered);
		expect(filterOpenUIComponents(registered, "   ")).toEqual(registered);

		// Empty JSON array selects no components.
		expect(filterOpenUIComponents(registered, "[]")).toEqual([]);

		// Sample filter keeps only the exact matching registered components.
		expect(filterOpenUIComponents(registered, JSON.stringify(["Timeline"])).map((c) => c.name)).toEqual(["Timeline"]);
		expect(filterOpenUIComponents(registered, JSON.stringify(["Timeline", "GoalCard"])).map((c) => c.name)).toEqual([
			"Timeline",
			"GoalCard",
		]);

		// Unknown component names yield empty or only known components.
		expect(filterOpenUIComponents(registered, JSON.stringify(["DoesNotExist"]))).toEqual([]);
		expect(
			filterOpenUIComponents(registered, JSON.stringify(["Timeline", "DoesNotExist"])).map((c) => c.name),
		).toEqual(["Timeline"]);
	});
});

describe("crawlRoutes planning and E2E_ROUTES filtering", () => {
	it("sets crawlRoutes to the sorted affected routes for Timeline.tsx", () => {
		const plan = selectForFiles(["packages/ui/src/react/Timeline/Timeline.tsx"]);

		expect(plan.mode).toBe("selected");
		expect(plan.crawlRoutes).toEqual(["/", "/components", "/components/Timeline", ...templateRoutes]);
	});

	it.each([
		"e2e/agent-docs.spec.ts",
		"e2e/markdown-headings.spec.ts",
		"e2e/component-docs.spec.ts",
		"e2e/page-width.spec.ts",
		"e2e/preview.spec.ts",
		"e2e/templates.spec.ts",
	])("leaves crawlRoutes empty when crawl spec %s changes alongside Timeline.tsx", (crawlSpec) => {
		const plan = selectForFiles([crawlSpec, "packages/ui/src/react/Timeline/Timeline.tsx"]);

		expect(plan.mode).toBe("selected");
		expect(plan.specs).toContain(crawlSpec);
		expect(plan.crawlRoutes).toEqual([]);
	});

	it("returns empty crawlRoutes in full and none modes", () => {
		const fullPlan = selectForFiles(["packages/ui/src/react/Button/Button.tsx"]);
		expect(fullPlan.mode).toBe("full");
		expect(fullPlan.crawlRoutes).toEqual([]);

		const pushPlan = selectForFiles(["packages/ui/src/react/Timeline/Timeline.tsx"], { eventName: "push" });
		expect(pushPlan.mode).toBe("full");
		expect(pushPlan.crawlRoutes).toEqual([]);

		const nonePlan = selectForFiles(["README.md"]);
		expect(nonePlan.mode).toBe("none");
		expect(nonePlan.crawlRoutes).toEqual([]);
	});

	it("writes crawl_routes after reasons in --github-output", async () => {
		const dir = await createTempDir("e2e-select-crawl-gh-");
		const outputFile = join(dir, "github-output.txt");
		const result = runSelectCli([
			"--event",
			"pull_request",
			"--files-json",
			JSON.stringify(["packages/ui/src/react/Timeline/Timeline.openui.ts"]),
			"--durations",
			fixtureDurationsPath,
			"--github-output",
			outputFile,
		]);
		expect(result.status, result.stderr).toBe(0);
		expect(result.plan?.crawlRoutes).toEqual(["/components/Timeline"]);

		const text = await readFile(outputFile, "utf8");
		const lines = text.trim().split("\n");
		const reasonsIndex = lines.findIndex((line) => line.startsWith("reasons="));
		expect(reasonsIndex).toBeGreaterThanOrEqual(0);
		expect(lines[reasonsIndex + 1]).toBe('crawl_routes=["/components/Timeline"]');
	});

	it("parses E2E_ROUTES for unset, empty, valid, invalid JSON, and non-string arrays", () => {
		expect(parseE2ERoutesEnv(undefined)).toBeNull();
		expect(parseE2ERoutesEnv("")).toBeNull();
		expect(parseE2ERoutesEnv("   ")).toBeNull();
		expect(parseE2ERoutesEnv("[]")).toEqual(new Set());
		expect(parseE2ERoutesEnv('["/","/components/Timeline"]')).toEqual(new Set(["/", "/components/Timeline"]));

		expect(() => parseE2ERoutesEnv("{bad-json")).toThrow(/E2E_ROUTES must be a valid JSON array of route strings/);
		expect(() => parseE2ERoutesEnv('{"route":"/"}')).toThrow("E2E_ROUTES must be a JSON array of route strings.");
		expect(() => parseE2ERoutesEnv('"/components/Timeline"')).toThrow(
			"E2E_ROUTES must be a JSON array of route strings.",
		);
		expect(() => parseE2ERoutesEnv("[123]")).toThrow("E2E_ROUTES must be a JSON array of route strings.");
		expect(() => parseE2ERoutesEnv('["/", null]')).toThrow("E2E_ROUTES must be a JSON array of route strings.");
	});

	it("checks exact routes, multi-route groups, prefixes, and filters arrays in order", () => {
		// Unset and blank env select everything.
		for (const raw of [undefined, "", "   "]) {
			expect(isRouteSelected("/components/Timeline", raw)).toBe(true);
			expect(isAnyRouteSelected(["/", "/components"], raw)).toBe(true);
			expect(isRoutePrefixSelected("/templates", raw)).toBe(true);
			expect(filterRoutes(["/index.md", "/components/Timeline.md"], (p) => p, raw)).toEqual([
				"/index.md",
				"/components/Timeline.md",
			]);
		}

		// Empty JSON array selects nothing.
		expect(isRouteSelected("/components/Timeline", "[]")).toBe(false);
		expect(isAnyRouteSelected(["/", "/components"], "[]")).toBe(false);
		expect(isRoutePrefixSelected("/templates", "[]")).toBe(false);
		expect(filterRoutes(["/", "/components"], (p) => p, "[]")).toEqual([]);

		const raw = JSON.stringify(["/components/Timeline", "/templates/team-board"]);
		expect(isRouteSelected("/components/Timeline", raw)).toBe(true);
		expect(isRouteSelected("/components/Button", raw)).toBe(false);
		expect(isAnyRouteSelected(["/", "/components/Timeline"], raw)).toBe(true);
		expect(isAnyRouteSelected(["/", "/components"], raw)).toBe(false);
		expect(isRoutePrefixSelected("/templates", raw)).toBe(true);
		expect(isRoutePrefixSelected("/foundations", raw)).toBe(false);
		expect(isRoutePrefixSelected("/template", raw)).toBe(false);
		expect(
			filterRoutes(
				["/index.md", "/templates/team-board.md", "/components/Button.md", "/components/Timeline.md"],
				(p) => (p === "/index.md" ? "/" : p.slice(0, -3)),
				raw,
			),
		).toEqual(["/templates/team-board.md", "/components/Timeline.md"]);
	});
});
