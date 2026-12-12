import ParallelReporter from "./e2e-parallel.mjs";
import { describe, expect, it } from "vitest";
import { planExecution, verifyReports, reportTests } from "./e2e-shards.mjs";
import { buildDurationsPayload } from "./e2e-durations.mjs";

function spec(id: string, title = id, status = "expected") {
	return {
		id,
		title,
		tags: [] as string[],
		tests: [
			{
				status,
				expectedStatus: "passed",
				results: [{ status: status === "skipped" ? "skipped" : "passed", duration: 1250 }],
			},
		],
	};
}
function inventory(...specs: ReturnType<typeof spec>[]) {
	return {
		config: { fullyParallel: true, metadata: { canSplit: true }, projects: [{}] },
		suites: [{ file: "a.spec.ts", specs }],
	};
}
const full = { mode: "full" };
const report = inventory(spec("a", "a (.+)"), spec("b", "b", "skipped"), spec("c"));
const weights = { a: 10, b: 2 };
describe("full e2e scheduling", () => {
	it("uses measured seconds and the median for unknown IDs regardless of discovery order", () => {
		const plan = planExecution(full, report, weights, 2);
		expect(plan.kind).toBe("tests");
		expect(plan.shards.map((s) => s.ids)).toEqual([["a"], ["b", "c"]]);
		expect(planExecution(full, inventory(...report.suites[0]!.specs.toReversed()), weights, 2)).toEqual(plan);
		expect(planExecution(full, inventory(), {}, 3).shards.flatMap((s) => s.ids)).toEqual([]);
		expect(
			planExecution(full, report, {}, 14)
				.shards.flatMap((s) => s.ids)
				.sort(),
		).toEqual(["a", "b", "c"]);
		expect(buildDurationsPayload({ reports: [report], byTest: true }).durations).toEqual({
			a: 1.25,
			b: 1.25,
			c: 1.25,
		});
	});
	it("preserves the selector width, files and file weights without discovery", () => {
		expect(planExecution({ mode: "none" }, null, {}, 14).shards).toEqual([]);
		const specs = ["a", "b", "c", "d"];
		const selected = planExecution({ mode: "selected", specs, shardCount: 2 }, null, {}, 14, {
			a: 10,
			b: 2,
			c: 2,
			d: 2,
		});
		expect(selected.shards.map((s) => s.files)).toEqual([["a"], ["b", "c", "d"]]);
	});
	it("keeps unsafe inventories together by file", () => {
		const serial = inventory(spec("a"), spec("b"));
		new ParallelReporter().onBegin(serial.config, {
			_parallelMode: "parallel",
			suites: [{ _parallelMode: "serial", suites: [] }],
		});
		expect(serial.config.metadata.canSplit).toBe(false);
		const projects = inventory(spec("a"));
		projects.config.projects.push({});
		const tagged = inventory(spec("a"));
		tagged.suites[0]!.specs[0]!.tags.push("external");
		for (const input of [
			serial,
			projects,
			tagged,
			inventory(spec("a"), spec("a")),
			inventory(spec("a"), spec("b", "a")),
			inventory(spec("a"), spec("b", "A")),
			inventory(spec("a", "x".repeat(100000))),
			inventory(spec("a", "multi\nline")),
		]) {
			const plan = planExecution(full, input, {}, 4);
			expect(plan.kind).toBe("files");
			expect(plan.shards.filter((s) => s.ids.length)).toHaveLength(1);
			expect(plan.shards.flatMap((s) => s.ids)).toEqual(reportTests(input).map((row) => row.id));
		}
	});

	it("checks each report and the union, counting planned skips", () => {
		const plan = planExecution(full, report, weights, 2);
		const entries = plan.shards.map((shard, i) => ({
			manifest: {
				...shard,
				inventoryDigest: plan.inventoryDigest,
				inventory: plan.ids,
				planDigest: "same",
				shardIndex: i + 1,
				shardCount: 2,
			},
			report: inventory(...report.suites[0]!.specs.filter((s) => shard.ids.includes(s.id))),
		}));
		verifyReports(entries, 2);
		expect(() => verifyReports(entries.slice(1), 2)).toThrow();
		const first = entries[0]!;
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
		const replay = {
			...inventory(),
			suites: failures.map(([file, id, title]) => ({ file, specs: [spec(id, title, "unexpected")] })),
		};
		const plan = planExecution(full, replay, {}, 14);
		expect(plan.kind).toBe("tests");
		for (const [file, id, title] of failures) {
			const matches = plan.shards.filter((s) => s.args.length && new RegExp(s.args[1]).test(file + " " + title));
			expect(matches.map((s) => s.ids)).toEqual([[id]]);
		}
	});
});
