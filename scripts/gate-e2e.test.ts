import { describe, expect, it, vi } from "vitest";
import { buildPlaywrightInvocation, chooseBase, parseArgs, readPlan, runGateE2E } from "./gate-e2e.mjs";

type FakeGitConfig = {
	currentBranch?: string | null;
	refs: string[];
	mergeBases: Record<string, string | Error>;
	distances: Record<string, number>;
};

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

	it("runs the full suite in full mode or when no plan is available", () => {
		const fullInvocation = buildPlaywrightInvocation(
			{ mode: "full", specs: ["e2e/a.spec.ts", "e2e/b.spec.ts"], smokeRoutes: [], crawlRoutes: [], openuiComponents: [] },
			{ PATH: "/usr/bin", SMOKE_ROUTES: '["/"]' },
		);
		expect(fullInvocation.mode).toBe("full");
		expect(fullInvocation.run).toBe(true);
		expect(fullInvocation.args).toEqual(["exec", "playwright", "test"]);
		expect(fullInvocation.env.SMOKE_ROUTES).toBeUndefined();

		const fallbackInvocation = buildPlaywrightInvocation(null, { PATH: "/usr/bin", E2E_ROUTES: '["/"]' });
		expect(fallbackInvocation.mode).toBe("full");
		expect(fallbackInvocation.run).toBe(true);
		expect(fallbackInvocation.args).toEqual(["exec", "playwright", "test"]);
		expect(fallbackInvocation.env.E2E_ROUTES).toBeUndefined();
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

	it("falls back to the full suite when no base branch is found", async () => {
		const logs: string[] = [];
		const runCommand = vi.fn().mockReturnValue(0);
		const git = createFakeGit({
			currentBranch: "feat/no-base",
			refs: ["feat/no-base"],
			mergeBases: {},
			distances: {},
		});

		const exitCode = await runGateE2E({ git, runCommand, baseEnv: { PATH: "/usr/bin" }, log: (line) => logs.push(line) });
		expect(exitCode).toBe(0);
		expect(runCommand).toHaveBeenCalledWith("pnpm", ["exec", "playwright", "test"], expect.any(Object));
		expect(logs.some((line) => line.includes("base: none found"))).toBe(true);
		expect(logs.some((line) => line.includes("mode: full"))).toBe(true);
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
