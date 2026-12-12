import { execFileSync } from "node:child_process";
import measured from "../e2e/test-durations.json";
import ParallelReporter from "./e2e-parallel.mjs";
import { describe, expect, it } from "vitest";
import { planExecution, verifyReports, reportTests, checkIds } from "./e2e-shards.mjs";
import { buildDurationsPayload } from "./e2e-durations.mjs";

function spec(id: string, title = id, status = "expected", projectName = "") {
	return {
		id,
		title,
		tags: [] as string[],
		tests: [
			{
				projectName,
				status,
				expectedStatus: status === "skipped" ? "skipped" : "passed",
				results: [{ status: status === "skipped" ? "skipped" : "passed", duration: 1250 }],
			},
		],
	};
}
function inventory(...specs: ReturnType<typeof spec>[]) {
	return {
		config: { fullyParallel: true, metadata: { canSplit: true, grepTitlesMatch: true }, projects: [{}] },
		suites: [{ file: "a.spec.ts", specs }],
	};
}
const report = inventory(spec("a", "a (.+)"), spec("b", "b", "skipped"), spec("c"));
const weights = { a: 10, b: 2 };
describe("full e2e scheduling", () => {
	it("uses measured seconds and the median for unknown IDs regardless of discovery order", () => {
		const four = inventory(...report.suites[0]!.specs, spec("d"));
		const plan = planExecution(four, weights, 2);
		expect(plan.kind).toBe("tests");
		expect(plan.shards.map((s) => s.ids)).toEqual([
			["a", "b"],
			["c", "d"],
		]);
		expect(planExecution(inventory(...four.suites[0]!.specs.toReversed()), weights, 2)).toEqual(plan);
		expect(planExecution(inventory(), {}, 3).shards.flatMap((s) => s.ids)).toEqual([]);
		expect(
			planExecution(report, {}, 14)
				.shards.flatMap((s) => s.ids)
				.sort(),
		).toEqual(["a", "b", "c"]);
		expect(buildDurationsPayload({ reports: [report], byTest: true }).durations).toEqual({
			a: 1.25,
			b: 1.25,
			c: 1.25,
		});
	});
	it("runs only the selected files at the selector width", () => {
		const select = (files: string[]) =>
			JSON.parse(
				execFileSync(
					process.execPath,
					[
						"scripts/e2e-select.mjs",
						"--files-json",
						JSON.stringify(files),
						"--durations",
						"scripts/fixtures/e2e-select-durations.json",
					],
					{ encoding: "utf8" },
				),
			);
		expect(select(["README.md"])).toMatchObject({ mode: "none", shards: [], shardCount: 0 });
		const files = ["e2e/canvas-flow.spec.ts", "e2e/preview.spec.ts"];
		const selected = select(files);
		expect(selected).toMatchObject({ mode: "selected", specs: files, shards: [1, 2], shardCount: 2 });
		const assigned = selected.shards.map((index: number) =>
			execFileSync(
				process.execPath,
				[
					"scripts/e2e-shards.mjs",
					"--shard",
					`${index}/${selected.shardCount}`,
					"--files-json",
					JSON.stringify(selected.specs),
				],
				{ encoding: "utf8" },
			).trim(),
		);
		expect(assigned.sort()).toEqual(files);
	});
	it("keeps unsafe inventories together by file", () => {
		const serial = inventory(spec("a"), spec("b"));
		new ParallelReporter().onBegin(serial.config, {
			allTests: () => [],
			suites: [{ _parallelMode: "parallel", suites: [{ _parallelMode: "serial", suites: [] }] }],
		});
		expect(serial.config.metadata.canSplit).toBe(false);
		const projects = inventory(spec("a"));
		projects.config.projects.push({});
		for (const [input, ids] of [
			[serial, ["a", "b"]],
			[projects, ["a"]],
			[inventory(spec("a"), spec("b", "a")), ["a", "b"]],
			[inventory(spec("a"), spec("b", "A")), ["a", "b"]],
			[inventory(spec("a", "x".repeat(100000))), ["a"]],
			[inventory(spec("a", "multi\nline")), ["a"]],
		] as const) {
			input.suites.push({ file: "b.spec.ts", specs: [spec("other")] });
			const plan = planExecution(input, {}, 3);
			expect(plan.kind).toBe("files");
			expect(plan.shards.map((shard) => shard.ids)).toEqual([ids, ["other"], []]);
			const files = ["e2e/a.spec.ts", "e2e/b.spec.ts"];
			expect(
				plan.shards.map((shard) => files.filter((file) => shard.args.some((arg) => new RegExp(arg).test(file)))),
			).toEqual([[files[0]], [files[1]], []]);
		}
	});

	it("falls back when Playwright omits private scheduling fields", () => {
		const input = inventory(spec("a"));
		new ParallelReporter().onBegin(input.config, {
			suites: [{ suites: [] }],
			allTests: () => [{ titlePath: () => ["a.spec.ts", "a"] }],
		});
		expect(input.config.metadata).toMatchObject({ canSplit: false, grepTitlesMatch: false });
		expect(planExecution(input, {}, 1).kind).toBe("files");
	});

	it("uses effective project parallelism and Playwright grep titles during discovery", () => {
		const discover = (parallel: boolean, title: string, grepTitle: string, group?: string) => {
			const row = spec("a", title);
			row.tags = ["smoke"];
			const { config } = inventory();
			// The project overrides the global default in both directions.
			config.fullyParallel = !parallel;
			const path = ["a.spec.ts", ...(group ? [group] : []), title];
			new ParallelReporter().onBegin(config, {
				suites: [{ _parallelMode: parallel ? "parallel" : "none", suites: [] }],
				allTests: () => [{ titlePath: () => path, _grepTitleWithTags: () => grepTitle }],
			});
			const suite = group ? { suites: [{ title: group, specs: [row] }] } : { specs: [row] };
			return { config, suites: [{ file: "a.spec.ts", ...suite }] };
		};

		expect(planExecution(discover(false, "plain @smoke", "a.spec.ts plain @smoke"), {}, 2)).toMatchObject({
			kind: "files",
			reason: "non-parallel suite",
		});
		for (const input of [
			discover(true, "save @smoke", "a.spec.ts save @smoke @smoke"),
			discover(true, "nested", "a.spec.ts group @smoke @smoke nested", "group @smoke"),
		]) {
			expect(planExecution(input, {}, 2)).toMatchObject({ kind: "files", reason: "ambiguous filter" });
		}
		const plain = planExecution(discover(true, "plain @smoke", "a.spec.ts plain @smoke"), {}, 1);
		expect(plain.kind).toBe("tests");
		const [flag, pattern] = plain.shards[0]!.args;
		expect(flag).toBe("--grep");
		const grep = new RegExp(pattern!, "i");
		expect(grep.test("a.spec.ts plain @smoke")).toBe(true);
		expect(grep.test("a.spec.ts plain @smoke @smoke")).toBe(false);
		expect(grep.test("a.spec.ts save @smoke @smoke")).toBe(false);
	});

	it("checks project executions with a shared spec ID through discovery and report verification", () => {
		const shared = spec("a", "shared", "expected", "webkit");
		shared.tests.push(spec("a", "shared", "expected", "chromium").tests[0]!);
		const input = inventory(shared);
		input.config.projects.push({});
		const plan = planExecution(input, {}, 1);
		const ids = ["chromium\0a", "webkit\0a"];
		expect(plan.kind).toBe("files");
		expect(plan.shards[0]!.ids).toEqual(ids);
		expect(new RegExp(plan.shards[0]!.args[0]!).test("e2e/a.spec.ts")).toBe(true);
		const listed = reportTests(input).map((row) => row.id);
		checkIds(plan.shards[0]!.ids, listed);
		verifyReports(
			[
				{
					manifest: {
						inventory: ids,
						ids,
						inventoryDigest: plan.inventoryDigest,
						planDigest: "same",
						commitSha: "a".repeat(40),
						shardIndex: 1,
						shardCount: 1,
					},
					report: input,
				},
			],
			1,
		);
		expect(buildDurationsPayload({ reports: [input], byTest: true }).durations).toEqual({
			"chromium\0a": 1.25,
			"webkit\0a": 1.25,
		});
		expect(() => planExecution(inventory(shared, shared), {}, 1)).toThrow("Cannot distinguish Playwright executions");
	});

	it("matches the full Playwright title for one named project", () => {
		const plan = planExecution(inventory(spec("a", "a (.+)", "expected", "Chrome")), {}, 1);
		expect(plan.kind).toBe("tests");
		expect(plan.shards[0]!.ids).toEqual(["Chrome\0a"]);
		const grep = new RegExp(plan.shards[0]!.args[1]!);
		expect(grep.test("Chrome a.spec.ts a (.+)")).toBe(true);
		expect(grep.test("a.spec.ts a (.+)")).toBe(false);
	});

	it("rejects a required test reported as skipped", () => {
		const skipped = spec("a", "a", "skipped");
		skipped.tests[0]!.expectedStatus = "passed";
		expect(() => reportTests(inventory(skipped), true)).toThrow("Missing or unexpected result");
	});

	it("checks each report and the union, counting planned skips", () => {
		const plan = planExecution(report, weights, 2);
		const entries = plan.shards.map((shard, i) => ({
			manifest: {
				...shard,
				inventoryDigest: plan.inventoryDigest,
				inventory: plan.ids,
				planDigest: "same",
				commitSha: "a".repeat(40),
				shardIndex: i + 1,
				shardCount: 2,
			},
			report: inventory(...report.suites[0]!.specs.filter((s) => shard.ids.includes(s.id))),
		}));
		verifyReports(entries, 2);
		expect(() => verifyReports(entries.slice(1), 2)).toThrow();
		const first = entries[0]!;
		expect(() =>
			verifyReports([{ ...first, manifest: { ...first.manifest, commitSha: "b".repeat(40) } }, entries[1]!], 2),
		).toThrow("mismatched producer commit");
		const runtimeSkip = inventory(spec("a", "a (.+)", "skipped"));
		expect(() => verifyReports([{ ...first, report: runtimeSkip }, entries[1]!], 2)).toThrow(
			"Reported inventory digest mismatch",
		);
		for (const bad of [
			inventory(),
			inventory(spec("a"), spec("a")),
			inventory(spec("a"), spec("extra")),
			inventory(spec("a", "a (.+)", "unexpected")),
			{ ...first.report, errors: [{}] },
			inventory({ ...spec("a", "a (.+)"), tests: [{ ...spec("a").tests[0]!, results: [] }] }),
		]) {
			expect(() => verifyReports([{ ...first, report: bad }, entries[1]!], 2)).toThrow();
		}
		for (const change of [{ inventoryDigest: "different" }, { planDigest: "other" }, { shardIndex: 2 }]) {
			expect(() =>
				verifyReports([{ ...first, manifest: { ...first.manifest, ...change } }, entries[1]!], 2),
			).toThrow();
		}
	});
	it("retains the four unexpected IDs from run 48969643308", () => {
		// Extracted from the four archived playwright-json-shard reports.
		const failures = [
			[
				"dialog.spec.ts",
				"c88648056942dba76546-4443bda03658a4029254",
				"Dialog covers closed and open states, axe, and viewport bounds",
			],
			[
				"overlays.spec.ts",
				"c25aef109a77a58aa34c-626c7ad6cf910a05e941",
				"Drawer opens inline-end on desktop and as a bottom sheet on phones",
			],
			[
				"overlays.spec.ts",
				"c25aef109a77a58aa34c-0372a06bd693e7df1497",
				"AlertDialog focuses safe action, carries data-agent-confirm, and passes axe",
			],
			[
				"run-waterfall.spec.ts",
				"bc1e6a43cda6152c754e-c4abe4a29b9c94933888",
				"RunWaterfall keyboard fold/unfold and sheets in en",
			],
		] as const;
		const ids = Object.keys(measured.durations);
		const failedIds = new Set<string>(failures.map(([, id]) => id));
		for (const id of failedIds) expect(ids, `Missing archived failure ${id}`).toContain(id);

		const replay = inventory(...ids.filter((id) => !failedIds.has(id)).map((id) => spec(id)));
		for (const [file, id, title] of failures) {
			replay.suites.push({ file, specs: [spec(id, title, "unexpected")] });
		}
		const plan = planExecution(replay, measured.durations, 14);
		expect(plan.kind).toBe("tests");
		expect(plan.shards).toHaveLength(14);
		expect(plan.shards.flatMap((shard) => shard.ids).sort()).toEqual(ids.sort());

		const failureShards = failures.map(([file, id, title]) => {
			const matches = plan.shards.filter(
				(shard) => shard.args.length && new RegExp(shard.args[1], "i").test(`${file} ${title}`),
			);
			expect(matches, id).toHaveLength(1);
			expect(matches[0]!.ids).toContain(id);
			return matches[0]!;
		});
		expect(failureShards.some((shard) => shard.ids.some((id) => !failedIds.has(id)))).toBe(true);
	});
});
