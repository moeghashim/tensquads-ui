import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { smokeRoutes } from "../e2e/helpers/locale-theme-smoke";
import {
	BUDGET_SECONDS,
	buildPlaywrightInvocation,
	changedSmokeRoutes,
	chooseBase,
	defaultWorkers,
	FIXED_SMOKE_ROUTES,
	parseArgs,
	planFullGate,
	predictSeconds,
	readPlan,
	runGateE2E,
	SMOKE_RUNNER_SPEC,
} from "./gate-e2e.mjs";

type FakeGitConfig = {
	currentBranch?: string | null;
	refs: string[];
	mergeBases: Record<string, string | Error>;
	distances: Record<string, number>;
	changedFiles?: string[];
};

type Plan = {
	mode: "none" | "selected" | "full";
	specs: string[];
	smokeRoutes: string[];
	crawlRoutes: string[];
	openuiComponents: string[];
};

function plan(mode: Plan["mode"], overrides: Partial<Plan> = {}): Plan {
	return { mode, specs: [], smokeRoutes: [], crawlRoutes: [], openuiComponents: [], ...overrides };
}

// A selector that knows one plan for each file. A list of files gets the union of their plans.
function fakeSelect(plans: Record<string, Plan>, combined?: Plan) {
	return (files: string[]) => {
		if (files.length > 1 && combined) return combined;
		const own = files.map((file) => plans[file] ?? plan("full"));
		if (own.length === 1) return own[0] as Plan;
		return plan("selected", {
			specs: [...new Set(own.flatMap((item) => item.specs))],
			smokeRoutes: [...new Set(own.flatMap((item) => item.smokeRoutes))],
			crawlRoutes: [...new Set(own.flatMap((item) => item.crawlRoutes))],
			openuiComponents: [...new Set(own.flatMap((item) => item.openuiComponents))],
		});
	};
}

function createFakeGit(config: FakeGitConfig) {
	return (args: string[]) => {
		if (args[0] === "symbolic-ref") {
			if (!config.currentBranch) throw new Error("detached HEAD");
			return config.currentBranch;
		}
		if (args[0] === "for-each-ref") {
			return config.refs.join("\n");
		}
		if (args[0] === "merge-base") {
			const ref = args[1] ?? "";
			const base = config.mergeBases[ref];
			if (base instanceof Error) throw base;
			if (!base) throw new Error(`no merge base for ${ref}`);
			return base;
		}
		if (args[0] === "rev-list") {
			const range = args[2] ?? "";
			const sha = range.replace(/\.\.HEAD$/, "");
			const distance = config.distances[sha];
			if (distance === undefined) throw new Error(`unknown range ${range}`);
			return String(distance);
		}
		if (args.includes("diff")) {
			if (!config.changedFiles) throw new Error("diff failed");
			return config.changedFiles.join("\n");
		}
		throw new Error(`Unexpected git args: ${args.join(" ")}`);
	};
}

describe("chooseBase", () => {
	it("chooses the nearest milestone branch over older milestones and main", () => {
		const git = createFakeGit({
			currentBranch: "feat/v0.13-brand-followups-012-gate-speed",
			refs: [
				"feat/v0.13-brand-followups-012-gate-speed",
				"main",
				"v0.12-record-table",
				"v0.13-brand-followups",
				"chore/unrelated",
			],
			mergeBases: {
				main: "sha-main",
				"v0.12-record-table": "sha-v012",
				"v0.13-brand-followups": "sha-v013",
			},
			distances: {
				"sha-main": 14,
				"sha-v012": 22,
				"sha-v013": 2,
			},
		});

		const base = chooseBase({ git });
		expect(base).toEqual({
			ref: "v0.13-brand-followups",
			mergeBase: "sha-v013",
			distance: 2,
			isMilestone: true,
			isRemote: false,
		});
	});

	it("chooses main when main is the nearest base branch", () => {
		const git = createFakeGit({
			currentBranch: "feat/main-fix",
			refs: ["feat/main-fix", "main", "v0.12-record-table"],
			mergeBases: {
				main: "sha-main",
				"v0.12-record-table": "sha-v012",
			},
			distances: {
				"sha-main": 1,
				"sha-v012": 9,
			},
		});

		const base = chooseBase({ git });
		expect(base).toEqual({
			ref: "main",
			mergeBase: "sha-main",
			distance: 1,
			isMilestone: false,
			isRemote: false,
		});
	});

	it("prefers a local milestone branch over main and origin/* on equal commit distance", () => {
		const git = createFakeGit({
			currentBranch: "feat/v0.13-task",
			refs: ["main", "origin/main", "origin/v0.13-brand-followups", "v0.13-brand-followups"],
			mergeBases: {
				main: "sha-same",
				"origin/main": "sha-same",
				"origin/v0.13-brand-followups": "sha-same",
				"v0.13-brand-followups": "sha-same",
			},
			distances: {
				"sha-same": 3,
			},
		});

		const base = chooseBase({ git });
		expect(base?.ref).toBe("v0.13-brand-followups");
		expect(base?.isMilestone).toBe(true);
		expect(base?.isRemote).toBe(false);
	});

	it("uses origin/<milestone> when only remote-tracking milestone branches exist locally", () => {
		const git = createFakeGit({
			currentBranch: "feat/v0.13-brand-followups-012-gate-speed",
			refs: ["main", "origin/v0.13-brand-followups"],
			mergeBases: {
				main: "sha-main",
				"origin/v0.13-brand-followups": "sha-v013",
			},
			distances: {
				"sha-main": 11,
				"sha-v013": 1,
			},
		});

		const base = chooseBase({ git });
		expect(base?.ref).toBe("origin/v0.13-brand-followups");
		expect(base?.mergeBase).toBe("sha-v013");
		expect(base?.distance).toBe(1);
	});

	it("excludes the checked-out branch and skips candidates whose merge-base fails", () => {
		const git = createFakeGit({
			currentBranch: "v0.13-brand-followups",
			refs: ["v0.13-brand-followups", "origin/v0.13-brand-followups", "v0.12-orphan", "main"],
			mergeBases: {
				"v0.12-orphan": new Error("no common ancestor"),
				main: "sha-main",
			},
			distances: {
				"sha-main": 4,
			},
		});

		const base = chooseBase({ git });
		expect(base?.ref).toBe("main");
		expect(base?.distance).toBe(4);
	});

	it("returns null when no base branches exist or git fails", () => {
		const noCandidates = createFakeGit({
			currentBranch: "feat/isolated",
			refs: ["feat/isolated", "chore/other"],
			mergeBases: {},
			distances: {},
		});
		expect(chooseBase({ git: noCandidates })).toBeNull();

		const failingGit = () => {
			throw new Error("not a git repository");
		};
		expect(chooseBase({ git: failingGit })).toBeNull();
	});
});

describe("readPlan", () => {
	it("calls e2e-select with pull_request and --base and parses the JSON plan", () => {
		const runSelector = vi.fn().mockReturnValue(
			JSON.stringify({
				mode: "selected",
				specs: ["e2e/status-components.spec.ts"],
				smokeRoutes: ["/components/Timeline"],
				crawlRoutes: ["/components/Timeline"],
				openuiComponents: ["Timeline"],
			}),
		);

		const plan = readPlan({ baseSha: "abc123", runSelector });
		expect(runSelector).toHaveBeenCalledWith(["--event", "pull_request", "--base", "abc123"], expect.any(String));
		expect(plan?.mode).toBe("selected");
		expect(plan?.specs).toEqual(["e2e/status-components.spec.ts"]);
	});

	it("returns null when the selector fails or returns invalid JSON or mode", () => {
		expect(readPlan({ baseSha: "", runSelector: vi.fn() })).toBeNull();
		expect(
			readPlan({
				baseSha: "abc123",
				runSelector: () => {
					throw new Error("selector failed");
				},
			}),
		).toBeNull();
		expect(readPlan({ baseSha: "abc123", runSelector: () => "not json" })).toBeNull();
		expect(readPlan({ baseSha: "abc123", runSelector: () => JSON.stringify({ mode: "bogus", specs: [] }) })).toBeNull();
	});
});

describe("buildPlaywrightInvocation", () => {
	it("returns a no-op invocation in none mode and clears stale filter env vars", () => {
		const invocation = buildPlaywrightInvocation(
			{ mode: "none", specs: [], smokeRoutes: [], crawlRoutes: [], openuiComponents: [] },
			{ PATH: "/usr/bin", SMOKE_ROUTES: '["/"]', E2E_ROUTES: '["/"]', OPENUI_COMPONENTS: '["Button"]' },
		);

		expect(invocation.mode).toBe("none");
		expect(invocation.run).toBe(false);
		expect(invocation.command).toBeNull();
		expect(invocation.args).toEqual([]);
		expect(invocation.env.SMOKE_ROUTES).toBeUndefined();
		expect(invocation.env.E2E_ROUTES).toBeUndefined();
		expect(invocation.env.OPENUI_COMPONENTS).toBeUndefined();
	});

	it("sets SMOKE_ROUTES, E2E_ROUTES, and OPENUI_COMPONENTS in selected mode", () => {
		const invocation = buildPlaywrightInvocation(
			{
				mode: "selected",
				specs: ["e2e/locale-theme-smoke-1.spec.ts", "e2e/openui/fixtures.spec.ts", "e2e/status-components.spec.ts"],
				smokeRoutes: ["/components/Timeline"],
				crawlRoutes: ["/", "/components/Timeline"],
				openuiComponents: ["Timeline"],
			},
			{ PATH: "/usr/bin" },
		);

		expect(invocation.mode).toBe("selected");
		expect(invocation.run).toBe(true);
		expect(invocation.command).toBe("pnpm");
		expect(invocation.args).toEqual([
			"exec",
			"playwright",
			"test",
			"e2e/locale-theme-smoke-1.spec.ts",
			"e2e/openui/fixtures.spec.ts",
			"e2e/status-components.spec.ts",
		]);
		expect(invocation.envOverrides).toEqual({
			SMOKE_ROUTES: '["/components/Timeline"]',
			E2E_ROUTES: '["/","/components/Timeline"]',
			OPENUI_COMPONENTS: '["Timeline"]',
		});
		expect(invocation.env.SMOKE_ROUTES).toBe('["/components/Timeline"]');
		expect(invocation.env.E2E_ROUTES).toBe('["/","/components/Timeline"]');
		expect(invocation.env.OPENUI_COMPONENTS).toBe('["Timeline"]');
	});

	it("omits empty filter arrays in selected mode and clears stale env vars", () => {
		const invocation = buildPlaywrightInvocation(
			{
				mode: "selected",
				specs: ["e2e/button.spec.ts"],
				smokeRoutes: [],
				crawlRoutes: [],
				openuiComponents: [],
			},
			{ PATH: "/usr/bin", SMOKE_ROUTES: '["/"]', E2E_ROUTES: '["/"]', OPENUI_COMPONENTS: '["Button"]' },
		);

		expect(invocation.mode).toBe("selected");
		expect(invocation.args).toEqual(["exec", "playwright", "test", "e2e/button.spec.ts"]);
		expect(invocation.envOverrides).toEqual({});
		expect(invocation.env.SMOKE_ROUTES).toBeUndefined();
		expect(invocation.env.E2E_ROUTES).toBeUndefined();
		expect(invocation.env.OPENUI_COMPONENTS).toBeUndefined();
	});

	it("refuses a plan that is not selected or none", () => {
		expect(() => buildPlaywrightInvocation(plan("full", { specs: ["e2e/a.spec.ts"] }), {})).toThrow('mode "full"');
		expect(() => buildPlaywrightInvocation(plan("selected"), {})).toThrow("0 specs");
	});
});

describe("planFullGate", () => {
	const specs = ["e2e/a.spec.ts", "e2e/b.spec.ts"];
	const timeline = "packages/ui/src/react/Timeline/Timeline.tsx";
	const copy = "apps/preview/src/copy/en.ts";

	it("runs the plan of the files that the selector can map, with the fixed set", () => {
		const select = fakeSelect({
			[timeline]: plan("selected", {
				specs: ["e2e/a.spec.ts", SMOKE_RUNNER_SPEC],
				smokeRoutes: ["/components/Timeline", "/chat"],
				crawlRoutes: ["/components/Timeline"],
				openuiComponents: ["Timeline"],
			}),
			[copy]: plan("full"),
			"README.md": plan("none"),
		});

		const result = planFullGate({ changedFiles: ["README.md", copy, timeline], select, workers: 5 });
		expect(result.specs).toEqual(["e2e/a.spec.ts", SMOKE_RUNNER_SPEC]);
		expect(result.smokeRoutes).toEqual(["/", "/chat", "/components/Button", "/components/Timeline", "/templates/dashboard"]);
		expect(result.crawlRoutes).toEqual(["/components/Timeline"]);
		expect(result.openuiComponents).toEqual(["Timeline"]);
		expect(result.leftForCI).toEqual({ unmappedFiles: [copy], mappedFiles: [], smokeRoutes: [], specs: [] });
	});

	it("keeps mapped filters only when they cannot restrict a changed spec", () => {
		const filters = { crawlRoutes: ["/components/Timeline"], openuiComponents: ["Timeline"] };
		const select = fakeSelect({ [timeline]: plan("selected", { ...filters, specs }) });
		const home = "e2e/home-stage.spec.ts";
		const result = planFullGate({ changedFiles: ["package.json", timeline, home], select });
		expect(result.specs).toContain(home);
		expect(result).toMatchObject({ crawlRoutes: [], openuiComponents: [] });
		expect(Number.isFinite(result.predictedSeconds)).toBe(true);
		expect(planFullGate({ changedFiles: ["package.json", timeline], select })).toMatchObject(filters);
	});

	it("runs the changed specs and component smoke tests when the plan of the mapped files is full", () => {
		const select = fakeSelect(
			{
				[timeline]: plan("selected", { specs: ["e2e/b.spec.ts"], crawlRoutes: ["/components/Timeline"] }),
				"e2e/a.spec.ts": plan("selected", { specs: ["e2e/a.spec.ts"] }),
			},
			plan("full"),
		);

		const result = planFullGate({
			changedFiles: ["e2e/a.spec.ts", "e2e/gone.spec.ts", timeline, "templates/list/List.tsx"],
			select,
			workers: 5,
			specExists: (spec) => spec !== "e2e/gone.spec.ts",
		});
		expect(result.specs).toEqual(["e2e/a.spec.ts", SMOKE_RUNNER_SPEC]);
		expect(result.smokeRoutes).toEqual([
			"/",
			"/components/Button",
			"/components/Timeline",
			"/templates/dashboard",
			"/templates/list",
		]);
		expect(result.leftForCI.mappedFiles).toEqual(["e2e/a.spec.ts", timeline]);
		expect(result.crawlRoutes).toEqual([]);
		expect(result.openuiComponents).toEqual([]);
	});

	it("budgets a changed smoke slice separately from the filtered fixed set", () => {
		const slice = "e2e/locale-theme-smoke-3.spec.ts";
		const result = planFullGate({ changedFiles: [slice], select: fakeSelect({}), workers: 5, durations: { [slice]: 100 } });
		expect(result.specs).toEqual([SMOKE_RUNNER_SPEC]);
		expect(result.nativeSlices).toEqual([slice]);
		expect(result.predictedSeconds).toBe(38);
		expect(result.leftForCI.specs).toEqual([]);
	});

	it("uses routes in the smoke catalog for the fixed set and every template", () => {
		expect(FIXED_SMOKE_ROUTES).toEqual(["/", "/components/Button", "/templates/dashboard"]);
		const catalog = smokeRoutes.map(({ route }) => route);
		expect(catalog).toEqual(expect.arrayContaining(FIXED_SMOKE_ROUTES));
		const helper = "packages/ui/src/react/workflow/geometry.ts";
		const select = fakeSelect({
			[helper]: plan("selected", { specs: [SMOKE_RUNNER_SPEC], smokeRoutes: ["/components/workflow", "/nodes"] }),
		});
		const result = planFullGate({ changedFiles: [helper], select });
		expect(result.smokeRoutes).toContain("/nodes");
		expect(catalog).toEqual(expect.arrayContaining(result.smokeRoutes));
		for (const folder of readdirSync("templates", { withFileTypes: true })) {
			if (!folder.isDirectory()) continue;
			const routes = changedSmokeRoutes([`templates/${folder.name}/x.tsx`]);
			expect(routes.length).toBeGreaterThan(0);
			expect(catalog).toEqual(expect.arrayContaining(routes));
		}
	});

	it("gives only the fixed set with no changed files", () => {
		const result = planFullGate({ select: fakeSelect({}), workers: 5 });
		expect(result.specs).toEqual([SMOKE_RUNNER_SPEC]);
		expect(result.smokeRoutes).toEqual([...FIXED_SMOKE_ROUTES].sort());
		expect(result.predictedSeconds).toBeLessThanOrEqual(BUDGET_SECONDS);
	});

	it("drops other smoke routes before the routes of changed components, and keeps the specs", () => {
		const routes = Array.from({ length: 200 }, (_, index) => `/components/X${String(index).padStart(3, "0")}`);
		const select = fakeSelect({
			[timeline]: plan("selected", { specs, smokeRoutes: [...routes, "/components/Timeline"] }),
		});

		const result = planFullGate({ changedFiles: [timeline], select, workers: 5, durations: { "e2e/a.spec.ts": 10 } });
		expect(result.predictedSeconds).toBeLessThanOrEqual(BUDGET_SECONDS);
		expect(result.specs).toEqual([...specs, SMOKE_RUNNER_SPEC].sort());
		expect(result.smokeRoutes).toEqual(expect.arrayContaining([...FIXED_SMOKE_ROUTES, "/components/Timeline"]));
		expect(result.leftForCI.smokeRoutes).toContain("/components/X199");
		expect(result.leftForCI.smokeRoutes).not.toContain("/components/Timeline");
	});

	it("never drops a changed spec, and drops the longest other spec first", () => {
		const select = fakeSelect({
			"e2e/a.spec.ts": plan("selected", { specs: ["e2e/a.spec.ts"] }),
			[timeline]: plan("selected", {
				specs: ["e2e/b.spec.ts", "e2e/c.spec.ts"],
				smokeRoutes: ["/components/Timeline"],
			}),
		});
		const durations = { "e2e/a.spec.ts": 500, "e2e/b.spec.ts": 100, "e2e/c.spec.ts": 1 };

		const result = planFullGate({ changedFiles: ["e2e/a.spec.ts", timeline], select, workers: 5, durations });
		expect(result.specs).toEqual(["e2e/a.spec.ts", SMOKE_RUNNER_SPEC]);
		expect(result.smokeRoutes).toEqual([...FIXED_SMOKE_ROUTES].sort());
		expect(result.leftForCI).toEqual({
			unmappedFiles: [],
			mappedFiles: [],
			smokeRoutes: ["/components/Timeline"],
			specs: ["e2e/b.spec.ts", "e2e/c.spec.ts"],
		});
		expect(result.predictedSeconds).toBeGreaterThan(BUDGET_SECONDS);
	});
});

describe("predictSeconds", () => {
	it("converts CI worker seconds to Mac wall seconds and counts smoke routes one by one", () => {
		const durations = { "e2e/a.spec.ts": 100, [SMOKE_RUNNER_SPEC]: 90 };
		// (100 s * 1.7 + 10 routes * 7 s) / 5 workers
		expect(predictSeconds({ specs: ["e2e/a.spec.ts", SMOKE_RUNNER_SPEC], smokeRoutes: Array(10).fill("/") }, durations, 5)).toBe(48);
	});

	it("uses half of the CPU cores as workers", () => {
		expect(defaultWorkers(10)).toBe(5);
		expect(defaultWorkers(1)).toBe(1);
	});

	it("maps changed files to smoke routes", () => {
		expect(
			changedSmokeRoutes([
				"packages/ui/src/react/OwnerMessage/OwnerMessage.tsx",
				"packages/ui/src/react/internal/x.ts",
				"packages/ui/src/react/workflow/geometry.ts",
				"templates/workflows/x.tsx",
				"templates/workflow-builder/x.tsx",
				"package.json",
			]),
		).toEqual([
			"/components/OwnerMessageView",
			"/nodes",
			"/nodes/onboarding",
			"/nodes/orders",
			"/nodes/support",
			"/workflows",
		]);
	});
});

describe("runGateE2E", () => {
	it("skips Playwright and returns 0 in none mode", async () => {
		const logs: string[] = [];
		const runCommand = vi.fn();
		const git = createFakeGit({
			currentBranch: "feat/docs-only",
			refs: ["v0.13-brand-followups"],
			mergeBases: { "v0.13-brand-followups": "sha-base" },
			distances: { "sha-base": 1 },
		});
		const runSelector = () => JSON.stringify({ mode: "none", specs: [], smokeRoutes: [], crawlRoutes: [], openuiComponents: [] });

		const exitCode = await runGateE2E({ git, runSelector, runCommand, log: (line) => logs.push(line) });
		expect(exitCode).toBe(0);
		expect(runCommand).not.toHaveBeenCalled();
		expect(logs.some((line) => line.includes("base: v0.13-brand-followups"))).toBe(true);
		expect(logs.some((line) => line.includes("mode: none"))).toBe(true);
	});

	it("runs only selected specs with plan env vars in selected mode and propagates exit code", async () => {
		const logs: string[] = [];
		const runCommand = vi.fn().mockReturnValue(2);
		const git = createFakeGit({
			currentBranch: "feat/timeline-fix",
			refs: ["main", "v0.13-brand-followups"],
			mergeBases: { main: "sha-main", "v0.13-brand-followups": "sha-v013" },
			distances: { "sha-main": 10, "sha-v013": 1 },
		});
		const runSelector = () =>
			JSON.stringify({
				mode: "selected",
				specs: ["e2e/locale-theme-smoke-1.spec.ts", "e2e/status-components.spec.ts"],
				smokeRoutes: ["/components/Timeline"],
				crawlRoutes: [],
				openuiComponents: [],
			});

		const exitCode = await runGateE2E({
			git,
			runSelector,
			runCommand,
			baseEnv: { PATH: "/usr/bin" },
			log: (line) => logs.push(line),
		});

		expect(exitCode).toBe(2);
		expect(runCommand).toHaveBeenCalledWith(
			"pnpm",
			["exec", "playwright", "test", "e2e/locale-theme-smoke-1.spec.ts", "e2e/status-components.spec.ts"],
			expect.objectContaining({
				env: expect.objectContaining({ SMOKE_ROUTES: '["/components/Timeline"]' }),
			}),
		);
		expect(logs.some((line) => line.includes("mode: selected"))).toBe(true);
		expect(logs.some((line) => line.includes("e2e/status-components.spec.ts"))).toBe(true);
	});

	const fixedEnv = JSON.stringify([...FIXED_SMOKE_ROUTES].sort());
	const fixedArgs = ["exec", "playwright", "test", SMOKE_RUNNER_SPEC];
	const oneBase = (changedFiles?: string[]) =>
		createFakeGit({
			currentBranch: "feat/shared",
			refs: ["main"],
			mergeBases: { main: "sha-main" },
			distances: { "sha-main": 1 },
			changedFiles,
		});

	it("runs changed slices without the fixed route filter and propagates their failure", async () => {
		const slice = "e2e/locale-theme-smoke-3.spec.ts";
		const runCommand = vi.fn().mockReturnValueOnce(0).mockReturnValueOnce(3);
		const exitCode = await runGateE2E({
			git: oneBase([SMOKE_RUNNER_SPEC, slice]),
			runSelector: () => JSON.stringify(plan("full")),
			select: fakeSelect({}),
			runCommand,
			baseEnv: { SMOKE_ROUTES: '["/"]' },
			log: () => {},
		});

		expect(exitCode).toBe(3);
		expect(runCommand.mock.calls[0]?.[2].env.SMOKE_ROUTES).toBe(fixedEnv);
		expect(runCommand.mock.calls[1]?.[1]).toEqual(expect.arrayContaining([SMOKE_RUNNER_SPEC, slice]));
		expect(runCommand.mock.calls[1]?.[2].env.SMOKE_ROUTES).toBeUndefined();
	});

	it("runs a part of a full plan and names what CI still runs", async () => {
		const logs: string[] = [];
		const runCommand = vi.fn().mockReturnValue(3);
		const select = fakeSelect({
			"templates/list/List.tsx": plan("selected", { specs: ["e2e/a.spec.ts"], smokeRoutes: ["/templates/list"] }),
			"package.json": plan("full"),
		});

		const exitCode = await runGateE2E({
			git: oneBase(["package.json", "templates/list/List.tsx"]),
			runSelector: () => JSON.stringify(plan("full", { specs: ["e2e/a.spec.ts", "e2e/z.spec.ts"] })),
			select,
			runCommand,
			baseEnv: {},
			log: (line) => logs.push(line),
		});

		expect(exitCode).toBe(3);
		expect(runCommand.mock.calls[0]?.[1]).toEqual(["exec", "playwright", "test", "e2e/a.spec.ts", SMOKE_RUNNER_SPEC]);
		expect(logs.join("\n")).toContain("The full browser suite runs in CI");
		expect(logs.join("\n")).toContain("mode: full (reduced)");
		expect(logs.join("\n")).toContain("changed files the gate cannot map (1): package.json");
		expect(logs.join("\n")).toContain("predicted browser test time");
	});

	it.each([
		["no base branch", createFakeGit({ currentBranch: "feat/no-base", refs: [], mergeBases: {}, distances: {} }), "base: none found"],
		["no plan", oneBase(["package.json"]), "plan: unavailable"],
	])("runs the fixed set with %s", async (_name, git, message) => {
		const logs: string[] = [];
		const runCommand = vi.fn().mockReturnValue(0);

		const exitCode = await runGateE2E({
			git,
			runSelector: () => "not json",
			runCommand,
			baseEnv: {},
			log: (line) => logs.push(line),
		});

		expect(exitCode).toBe(0);
		expect(runCommand.mock.calls[0]?.[1]).toEqual(fixedArgs);
		expect(runCommand.mock.calls[0]?.[2].env.SMOKE_ROUTES).toBe(fixedEnv);
		expect(logs.join("\n")).toContain(message);
	});

	it("runs the fixed set when the changed files cannot be read", async () => {
		const logs: string[] = [];
		const runCommand = vi.fn().mockReturnValue(0);

		await runGateE2E({
			git: oneBase(),
			runSelector: () => JSON.stringify(plan("full")),
			runCommand,
			baseEnv: {},
			log: (line) => logs.push(line),
		});

		expect(runCommand.mock.calls[0]?.[1]).toEqual(fixedArgs);
		expect(logs.join("\n")).toContain("changed files: unavailable");
	});

	it("prints base, mode, env, and specs without running Playwright in --dry-run mode", async () => {
		const logs: string[] = [];
		const runCommand = vi.fn();
		const git = createFakeGit({
			currentBranch: "feat/timeline-fix",
			refs: ["v0.13-brand-followups"],
			mergeBases: { "v0.13-brand-followups": "sha-v013" },
			distances: { "sha-v013": 1 },
		});
		const runSelector = () =>
			JSON.stringify({
				mode: "selected",
				specs: ["e2e/status-components.spec.ts"],
				smokeRoutes: ["/components/Timeline"],
				crawlRoutes: ["/components/Timeline"],
				openuiComponents: ["Timeline"],
			});

		const exitCode = await runGateE2E({
			dryRun: true,
			git,
			runSelector,
			runCommand,
			baseEnv: { PATH: "/usr/bin" },
			log: (line) => logs.push(line),
		});

		expect(exitCode).toBe(0);
		expect(runCommand).not.toHaveBeenCalled();
		expect(logs.some((line) => line.includes("base: v0.13-brand-followups"))).toBe(true);
		expect(logs.some((line) => line.includes("mode: selected"))).toBe(true);
		expect(logs.some((line) => line.includes("SMOKE_ROUTES="))).toBe(true);
		expect(logs.some((line) => line.includes("dry-run: pnpm exec playwright test e2e/status-components.spec.ts"))).toBe(true);
	});

	const noBaseGit = createFakeGit({ currentBranch: "feat/no-base", refs: [], mergeBases: {}, distances: {} });

	it.each([true, false])("rejects mandatory coverage above two minutes (dryRun=%s)", async (dryRun) => {
		const cwd = mkdtempSync(join(process.cwd(), ".gate-e2e-"));
		try {
			const spec = "e2e/home-stage.spec.ts";
			mkdirSync(join(cwd, "e2e"));
			writeFileSync(join(cwd, spec), "");
			writeFileSync(join(cwd, "e2e/durations.json"), JSON.stringify({ durations: { [spec]: 500 } }));
			const runCommand = vi.fn().mockReturnValue(0);
			const logs: string[] = [];
			const exitCode = await runGateE2E({
				cwd,
				dryRun,
				git: oneBase(["package.json", spec]),
				runSelector: () => JSON.stringify(plan("full")),
				select: fakeSelect({}),
				workers: 5,
				baseEnv: { PREVIEW_PORT: "5180" },
				runCommand,
				log: (line) => logs.push(line),
			});
			expect(exitCode).toBe(1);
			expect(runCommand).not.toHaveBeenCalled();
			expect(logs.join("\n")).toContain(spec);
			expect(logs.join("\n")).toContain("limit 120s");
		} finally {
			rmSync(cwd, { recursive: true, force: true });
		}
	});

	it("runs the fixed set without a base when durations are malformed", async () => {
		const cwd = mkdtempSync(join(process.cwd(), ".gate-e2e-"));
		try {
			mkdirSync(join(cwd, "e2e"));
			writeFileSync(join(cwd, "e2e/durations.json"), "{");
			const logs: string[] = [];
			const runCommand = vi.fn().mockReturnValue(0);
			const exitCode = await runGateE2E({
				cwd,
				git: noBaseGit,
				runCommand,
				workers: 5,
				baseEnv: { PREVIEW_PORT: "5180" },
				log: (line) => logs.push(line),
			});
			expect(exitCode).toBe(0);
			expect(runCommand.mock.calls[0]?.[1]).toEqual(fixedArgs);
			expect(runCommand.mock.calls[0]?.[2].env.SMOKE_ROUTES).toBe(fixedEnv);
			expect(logs.filter((line) => line.includes("durations.json"))).toHaveLength(1);
			expect(logs.join("\n")).toContain("predicted browser test time: 4s");
		} finally {
			rmSync(cwd, { recursive: true, force: true });
		}
	});

	it("keeps a PREVIEW_PORT that is set", async () => {
		const runCommand = vi.fn().mockReturnValue(0);
		const choosePort = vi.fn();

		await runGateE2E({ git: noBaseGit, runCommand, choosePort, baseEnv: { PREVIEW_PORT: "5180" }, log: () => {} });
		expect(choosePort).not.toHaveBeenCalled();
		expect(runCommand.mock.calls[0]?.[2].env.PREVIEW_PORT).toBe("5180");
	});

	it("chooses a free port and logs it when PREVIEW_PORT is not set", async () => {
		const logs: string[] = [];
		const runCommand = vi.fn().mockReturnValue(0);

		await runGateE2E({ git: noBaseGit, runCommand, baseEnv: {}, log: (line) => logs.push(line) });
		const port = runCommand.mock.calls[0]?.[2].env.PREVIEW_PORT;
		expect(Number(port)).toBeGreaterThan(0);
		expect(logs).toContain(`[e2e:gate] port: ${port}`);
	});

	it("chooses no port in --dry-run mode", async () => {
		const choosePort = vi.fn();

		await runGateE2E({ dryRun: true, git: noBaseGit, choosePort, baseEnv: {}, log: () => {} });
		expect(choosePort).not.toHaveBeenCalled();
	});

	it("parses --dry-run and rejects unknown arguments", () => {
		expect(parseArgs([])).toEqual({ dryRun: false });
		expect(parseArgs(["--dry-run"])).toEqual({ dryRun: true });
		expect(() => parseArgs(["--unknown"])).toThrow("Unknown argument: --unknown");
	});
});
