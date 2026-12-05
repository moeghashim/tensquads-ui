import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

const playwrightMock = vi.hoisted(() => {
	let activeTitles: string[] | null = null;

	const recordTest = (title: string) => {
		activeTitles?.push(title);
	};

	const describeFn = Object.assign(
		(_title: string, fn: () => void) => {
			fn();
		},
		{
			parallel: (_title: string, fn: () => void) => {
				fn();
			},
			serial: (_title: string, fn: () => void) => {
				fn();
			},
			configure: () => {},
			skip: () => {},
			only: (_title: string, fn: () => void) => {
				fn();
			},
		},
	);

	const test = Object.assign(
		(title: string, _fn: unknown) => {
			recordTest(title);
		},
		{
			describe: describeFn,
			beforeAll: () => {},
			afterAll: () => {},
			beforeEach: () => {},
			afterEach: () => {},
			setTimeout: () => {},
			skip: () => {},
			only: (title: string, _fn: unknown) => {
				recordTest(title);
			},
			use: () => {},
		},
	);

	return {
		test,
		expect: () => {},
		startCapture(titles: string[]) {
			activeTitles = titles;
		},
		stopCapture() {
			activeTitles = null;
		},
	};
});

vi.mock("@playwright/test", () => ({
	test: playwrightMock.test,
	expect: playwrightMock.expect,
}));

import {
	getSmokeSlice,
	SMOKE_COVERAGE_TEST_TITLE,
	SMOKE_SLICE_COUNT,
	smokeRoutes,
	smokeTestTitle,
} from "../e2e/helpers/locale-theme-smoke";

const shardsScript = resolve("scripts/e2e-shards.mjs");
const durationsScript = resolve("scripts/e2e-durations.mjs");
const tempDirs: string[] = [];

async function createTempDir(prefix: string) {
	const dir = await mkdtemp(join(tmpdir(), prefix));
	tempDirs.push(dir);
	return dir;
}

async function walkSpecFiles(rootDir: string): Promise<string[]> {
	const e2eRoot = resolve(rootDir, "e2e");
	const found: string[] = [];

	async function visit(dir: string) {
		const entries = await readdir(dir, { withFileTypes: true });
		for (const entry of entries) {
			const fullPath = join(dir, entry.name);
			if (entry.isDirectory()) {
				await visit(fullPath);
			} else if (entry.isFile() && entry.name.endsWith(".spec.ts")) {
				found.push(relative(rootDir, fullPath).split("\\").join("/"));
			}
		}
	}

	await visit(e2eRoot);
	found.sort();
	return found;
}

function medianOf(values: number[]): number {
	const valid = values.filter((v) => Number.isFinite(v) && v >= 0).sort((a, b) => a - b);
	if (valid.length === 0) return 1;
	const mid = Math.floor(valid.length / 2);
	return valid.length % 2 === 1 ? valid[mid] : (valid[mid - 1] + valid[mid]) / 2;
}

function runShardCli(args: string[]) {
	return spawnSync(process.execPath, [shardsScript, ...args], {
		encoding: "utf8",
	});
}

function parseLines(stdout: string) {
	return stdout
		.split("\n")
		.map((line) => line.trim())
		.filter(Boolean);
}

afterEach(async () => {
	await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

describe("e2e-shards script", () => {
	it("partitions all repo spec files for N = 1..6 with no duplicates, no drops, and within the LPT greedy bound", async () => {
		const diskSpecs = await walkSpecFiles(resolve("."));
		expect(diskSpecs.length).toBeGreaterThan(0);

		let durations: Record<string, number> = {};
		try {
			const raw = (await readFile(resolve("e2e/durations.json"), "utf8")).trim();
			if (raw) {
				const parsed = JSON.parse(raw) as { durations?: Record<string, number> };
				if (parsed && typeof parsed.durations === "object" && parsed.durations !== null) {
					durations = parsed.durations;
				}
			}
		} catch {
			durations = {};
		}

		const fallback = medianOf(Object.values(durations));
		const durationFor = (file: string) => {
			const recorded = durations[file];
			return typeof recorded === "number" && Number.isFinite(recorded) && recorded >= 0 ? recorded : fallback;
		};

		const allWeights = diskSpecs.map(durationFor);
		const totalWeight = allWeights.reduce((sum, w) => sum + w, 0);
		const maxSingle = Math.max(...allWeights);

		for (let n = 1; n <= 6; n += 1) {
			const assigned: string[] = [];
			const shardSums: number[] = [];

			for (let k = 1; k <= n; k += 1) {
				const result = runShardCli(["--shard", `${k}/${n}`]);
				expect(result.status).toBe(0);
				const files = parseLines(result.stdout);
				assigned.push(...files);
				shardSums.push(files.reduce((sum, file) => sum + durationFor(file), 0));
			}

			// Exact partition: no duplicates, no drops
			expect(assigned.length).toBe(diskSpecs.length);
			expect(new Set(assigned).size).toBe(diskSpecs.length);
			expect([...assigned].sort()).toEqual([...diskSpecs].sort());

			// Valid LPT greedy bound: max shard <= total / N + maxSingle
			const maxShardSum = Math.max(...shardSums);
			expect(maxShardSum).toBeLessThanOrEqual(totalWeight / n + maxSingle + 1e-6);
		}
	});

	it("assigns a hand-computed example (5, 4, 3, 3, 2 into 2 shards) to sums 9 and 8 deterministically", async () => {
		const root = await createTempDir("e2e-shards-example-");
		await mkdir(join(root, "e2e"), { recursive: true });

		const specs: Record<string, number> = {
			"e2e/a.spec.ts": 5,
			"e2e/b.spec.ts": 4,
			"e2e/c.spec.ts": 3,
			"e2e/d.spec.ts": 3,
			"e2e/e.spec.ts": 2,
		};

		for (const relPath of Object.keys(specs)) {
			await writeFile(join(root, relPath), "// spec\n");
		}
		await writeFile(
			join(root, "e2e/durations.json"),
			JSON.stringify({ sourceRunId: "test", recordedAt: "2026-12-03", durations: specs }, null, "\t"),
		);

		const run1Shard1 = runShardCli(["--root", root, "--shard", "1/2"]);
		const run1Shard2 = runShardCli(["--root", root, "--shard", "2/2"]);
		expect(run1Shard1.status).toBe(0);
		expect(run1Shard2.status).toBe(0);

		const files1 = parseLines(run1Shard1.stdout);
		const files2 = parseLines(run1Shard2.stdout);

		const sum1 = files1.reduce((sum, f) => sum + (specs[f] ?? 0), 0);
		const sum2 = files2.reduce((sum, f) => sum + (specs[f] ?? 0), 0);

		// LPT: 5 -> S1(5), 4 -> S2(4), 3(c) -> S2(7), 3(d) -> S1(8), 2 -> S2(9)
		expect(files1).toEqual(["e2e/a.spec.ts", "e2e/d.spec.ts"]);
		expect(files2).toEqual(["e2e/b.spec.ts", "e2e/c.spec.ts", "e2e/e.spec.ts"]);
		expect([sum1, sum2].sort((a, b) => b - a)).toEqual([9, 8]);

		// Deterministic across repeated runs
		const run2Shard1 = runShardCli(["--root", root, "--shard", "1/2"]);
		expect(run2Shard1.stdout).toBe(run1Shard1.stdout);
	});

	it("assigns spec files absent from durations.json using the median duration", async () => {
		const root = await createTempDir("e2e-shards-missing-");
		await mkdir(join(root, "e2e/nested"), { recursive: true });

		await writeFile(join(root, "e2e/heavy.spec.ts"), "// spec\n");
		await writeFile(join(root, "e2e/medium.spec.ts"), "// spec\n");
		await writeFile(join(root, "e2e/light.spec.ts"), "// spec\n");
		await writeFile(join(root, "e2e/nested/brand-new.spec.ts"), "// spec\n");

		// Known durations: 10, 6, 2 -> median is 6
		await writeFile(
			join(root, "e2e/durations.json"),
			JSON.stringify(
				{
					sourceRunId: "test",
					recordedAt: "2026-12-03",
					durations: {
						"e2e/heavy.spec.ts": 10,
						"e2e/medium.spec.ts": 6,
						"e2e/light.spec.ts": 2,
					},
				},
				null,
				"\t",
			),
		);

		const shard1 = parseLines(runShardCli(["--root", root, "--shard", "1/2"]).stdout);
		const shard2 = parseLines(runShardCli(["--root", root, "--shard", "2/2"]).stdout);
		const union = [...shard1, ...shard2].sort();

		expect(union).toEqual([
			"e2e/heavy.spec.ts",
			"e2e/light.spec.ts",
			"e2e/medium.spec.ts",
			"e2e/nested/brand-new.spec.ts",
		]);
		// With median=6: heavy(10) -> S1(10), medium(6) -> S2(6), brand-new(6) -> S2(12), light(2) -> S1(12)
		expect(shard1).toEqual(["e2e/heavy.spec.ts", "e2e/light.spec.ts"]);
		expect(shard2).toEqual(["e2e/medium.spec.ts", "e2e/nested/brand-new.spec.ts"]);
	});

	it("falls back to 1 s per file and drops nothing when durations.json is missing, empty, or has no entries", async () => {
		const specNames = ["e2e/a.spec.ts", "e2e/b.spec.ts", "e2e/c.spec.ts", "e2e/d.spec.ts", "e2e/e.spec.ts"];

		for (const mode of ["missing", "empty-file", "empty-map"] as const) {
			const root = await createTempDir(`e2e-shards-${mode}-`);
			await mkdir(join(root, "e2e"), { recursive: true });
			for (const relPath of specNames) {
				await writeFile(join(root, relPath), "// spec\n");
			}

			if (mode === "empty-file") {
				await writeFile(join(root, "e2e/durations.json"), "");
			} else if (mode === "empty-map") {
				await writeFile(
					join(root, "e2e/durations.json"),
					JSON.stringify({ sourceRunId: "none", recordedAt: "2026-12-03", durations: {} }, null, "\t"),
				);
			}

			const shard1Result = runShardCli(["--root", root, "--shard", "1/2"]);
			const shard2Result = runShardCli(["--root", root, "--shard", "2/2"]);
			expect(shard1Result.status).toBe(0);
			expect(shard2Result.status).toBe(0);

			const shard1 = parseLines(shard1Result.stdout);
			const shard2 = parseLines(shard2Result.stdout);
			expect([...shard1, ...shard2].sort()).toEqual(specNames);
			// Equal 1 s weights distribute 5 files as 3 and 2 across 2 shards
			expect([shard1.length, shard2.length].sort((a, b) => b - a)).toEqual([3, 2]);
		}
	});

	it("rejects invalid --shard and unknown arguments", () => {
		expect(runShardCli(["--shard", "0/4"]).status).toBe(1);
		expect(runShardCli(["--shard", "5/4"]).status).toBe(1);
		expect(runShardCli(["--shard", "abc"]).status).toBe(1);
		expect(runShardCli(["--shard"]).status).toBe(1);
		expect(runShardCli(["--summary", "--shard", "1/2"]).status).toBe(1);
		expect(runShardCli(["--shard=1/2"]).status).toBe(1);
		expect(runShardCli([]).status).toBe(1);
	});
});

describe("e2e-durations script", () => {
	it("merges Playwright JSON shard reports into e2e/durations.json", async () => {
		const dir = await createTempDir("e2e-durations-");
		const reportDir = join(dir, "reports");
		await mkdir(join(reportDir, "shard-1"), { recursive: true });
		await mkdir(join(reportDir, "shard-2"), { recursive: true });

		await writeFile(
			join(reportDir, "shard-1/playwright-report.json"),
			JSON.stringify({
				suites: [
					{
						title: "badge.spec.ts",
						file: "badge.spec.ts",
						specs: [
							{
								title: "renders badge",
								file: "badge.spec.ts",
								tests: [{ results: [{ duration: 1500 }] }, { results: [{ duration: 2250 }] }],
							},
						],
					},
				],
			}),
		);

		await writeFile(
			join(reportDir, "shard-2/playwright-report.json"),
			JSON.stringify({
				suites: [
					{
						title: "openui/fixtures.spec.ts",
						file: "openui/fixtures.spec.ts",
						suites: [
							{
								title: "nested group",
								specs: [
									{
										title: "renders fixture",
										tests: [{ results: [{ duration: 4321 }] }],
									},
								],
							},
						],
					},
				],
			}),
		);

		const outPath = join(dir, "durations.json");
		const result = spawnSync(
			process.execPath,
			[durationsScript, reportDir, "--run-id", "47052645094", "--date", "2026-12-03", "--out", outPath],
			{ encoding: "utf8" },
		);

		expect(result.status).toBe(0);
		const written = JSON.parse(await readFile(outPath, "utf8"));
		expect(written).toEqual({
			sourceRunId: "47052645094",
			recordedAt: "2026-12-03",
			durations: {
				"e2e/badge.spec.ts": 3.75,
				"e2e/openui/fixtures.spec.ts": 4.32,
			},
		});
	});

	it("attributes helper-registered tests to their top-level spec file", async () => {
		const dir = await createTempDir("e2e-durations-helper-");
		const reportPath = join(dir, "playwright-report.json");
		await writeFile(
			reportPath,
			JSON.stringify({
				suites: [
					{
						title: "locale-theme-smoke-1.spec.ts",
						file: "locale-theme-smoke-1.spec.ts",
						specs: [
							{
								title: SMOKE_COVERAGE_TEST_TITLE,
								file: "helpers/locale-theme-smoke.ts",
								tests: [{ results: [{ duration: 50 }] }],
							},
						],
						suites: [
							{
								title: "locale and theme smoke (1/8)",
								file: "helpers/locale-theme-smoke.ts",
								specs: [
									{
										title: smokeTestTitle("/"),
										file: "helpers/locale-theme-smoke.ts",
										tests: [{ results: [{ duration: 4200 }] }],
									},
								],
							},
						],
					},
				],
			}),
		);

		const outPath = join(dir, "durations.json");
		const result = spawnSync(
			process.execPath,
			[durationsScript, reportPath, "--run-id", "47085759879", "--date", "2026-12-03", "--out", outPath],
			{ encoding: "utf8" },
		);

		expect(result.status).toBe(0);
		const written = JSON.parse(await readFile(outPath, "utf8"));
		expect(written.durations).toEqual({
			"e2e/locale-theme-smoke-1.spec.ts": 4.25,
		});
	});
});

describe("locale-theme-smoke slices", () => {
	it("partitions all smokeRoutes across slice files 1..N with no duplicates and one coverage test", async () => {
		const entries = await readdir(resolve("e2e"), { withFileTypes: true });
		const diskSliceFiles = entries
			.filter((entry) => entry.isFile() && /^locale-theme-smoke.*\.spec\.ts$/.test(entry.name))
			.map((entry) => entry.name)
			.sort();

		const expectedSliceFiles = Array.from(
			{ length: SMOKE_SLICE_COUNT },
			(_, index) => `locale-theme-smoke-${index + 1}.spec.ts`,
		);
		expect(diskSliceFiles).toEqual(expectedSliceFiles);

		const titlesBySlice = new Map<string, string[]>();
		vi.resetModules();

		for (const fileName of expectedSliceFiles) {
			const titles: string[] = [];
			playwrightMock.startCapture(titles);
			try {
				await import(/* @vite-ignore */ `../e2e/${fileName}`);
			} finally {
				playwrightMock.stopCapture();
			}
			titlesBySlice.set(fileName, titles);
		}

		const allTitles: string[] = [];
		const allRegisteredRoutes: string[] = [];
		let coverageCount = 0;

		for (let slice = 0; slice < SMOKE_SLICE_COUNT; slice += 1) {
			const fileName = `locale-theme-smoke-${slice + 1}.spec.ts`;
			const titles = titlesBySlice.get(fileName) ?? [];
			const expectedRoutes = getSmokeSlice(slice, SMOKE_SLICE_COUNT).map((entry) => entry.route);
			expect(expectedRoutes.length).toBeGreaterThan(0);

			const routeTitles: string[] = [];
			for (const title of titles) {
				allTitles.push(title);
				if (title === SMOKE_COVERAGE_TEST_TITLE) {
					coverageCount += 1;
				} else {
					routeTitles.push(title);
					const match = /^smoke (\S+) renders in /.exec(title);
					expect(match, `Unexpected smoke test title: ${title}`).not.toBeNull();
					allRegisteredRoutes.push(match![1]!);
				}
			}

			expect(routeTitles).toEqual(expectedRoutes.map(smokeTestTitle));
		}

		expect(coverageCount).toBe(1);
		expect(new Set(allTitles).size).toBe(allTitles.length);
		expect(new Set(allRegisteredRoutes).size).toBe(allRegisteredRoutes.length);
		expect([...allRegisteredRoutes].sort()).toEqual(smokeRoutes.map((entry) => entry.route).sort());
	});
});
