import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function compareStrings(a, b) {
	if (a < b) return -1;
	if (a > b) return 1;
	return 0;
}

export function discoverSpecFiles(rootDir = DEFAULT_ROOT, e2eDir = "e2e") {
	const startDir = resolve(rootDir, e2eDir);
	const files = [];

	function walk(currentDir) {
		const entries = readdirSync(currentDir, { withFileTypes: true });
		for (const entry of entries) {
			const fullPath = join(currentDir, entry.name);
			if (entry.isDirectory()) {
				walk(fullPath);
			} else if (entry.isFile() && entry.name.endsWith(".spec.ts")) {
				const relPath = relative(rootDir, fullPath).split("\\").join("/");
				files.push(relPath);
			}
		}
	}

	walk(startDir);
	files.sort(compareStrings);
	return files;
}

export function computeMedian(values) {
	const valid = values.filter((v) => typeof v === "number" && Number.isFinite(v) && v >= 0);
	if (valid.length === 0) return 1;
	valid.sort((a, b) => a - b);
	const mid = Math.floor(valid.length / 2);
	if (valid.length % 2 === 1) {
		return valid[mid];
	}
	return (valid[mid - 1] + valid[mid]) / 2;
}

export function loadDurations(durationsPath) {
	if (!existsSync(durationsPath)) {
		return { sourceRunId: null, recordedAt: null, durations: {} };
	}
	const raw = readFileSync(durationsPath, "utf8").trim();
	if (!raw) {
		return { sourceRunId: null, recordedAt: null, durations: {} };
	}
	const parsed = JSON.parse(raw);
	const durations =
		parsed && typeof parsed.durations === "object" && parsed.durations !== null ? parsed.durations : {};
	return {
		sourceRunId: typeof parsed.sourceRunId === "string" ? parsed.sourceRunId : null,
		recordedAt: typeof parsed.recordedAt === "string" ? parsed.recordedAt : null,
		durations,
	};
}

export function assignShards(specFiles, durationsMap, shardCount) {
	if (!Number.isInteger(shardCount) || shardCount < 1) {
		throw new Error(`Invalid shard count: ${shardCount}. Expected a positive integer.`);
	}

	const median = computeMedian(Object.values(durationsMap ?? {}));
	const items = specFiles.map((file) => {
		const recorded = durationsMap?.[file];
		const duration = typeof recorded === "number" && Number.isFinite(recorded) && recorded >= 0 ? recorded : median;
		return { file, duration };
	});

	items.sort((a, b) => {
		if (b.duration !== a.duration) return b.duration - a.duration;
		return compareStrings(a.file, b.file);
	});

	const shards = Array.from({ length: shardCount }, (_, index) => ({
		index,
		total: 0,
		files: [],
	}));

	for (const item of items) {
		let lightest = shards[0];
		for (let i = 1; i < shards.length; i += 1) {
			if (shards[i].total < lightest.total) {
				lightest = shards[i];
			}
		}
		lightest.files.push(item.file);
		lightest.total += item.duration;
	}

	for (const shard of shards) {
		shard.files.sort(compareStrings);
		shard.total = Math.round(shard.total * 100) / 100;
	}

	return shards;
}

export function parseShardSpec(spec) {
	const match = /^(\d+)\/(\d+)$/.exec(spec ?? "");
	if (!match) {
		throw new Error(`Invalid --shard value "${spec}". Expected format K/N (for example 3/4).`);
	}
	const shardIndex = Number(match[1]);
	const shardCount = Number(match[2]);
	if (shardCount < 1 || shardIndex < 1 || shardIndex > shardCount) {
		throw new Error(`Shard "${spec}" is out of range. Expected 1 <= K <= N.`);
	}
	return { shardIndex, shardCount };
}

function parseFilesJson(raw) {
	let parsed;
	try {
		parsed = JSON.parse(raw);
	} catch (error) {
		throw new Error(`Invalid --files-json value: ${error instanceof Error ? error.message : String(error)}`);
	}
	if (!Array.isArray(parsed) || !parsed.every((item) => typeof item === "string" && item.trim().length > 0)) {
		throw new Error("Invalid --files-json value: expected a JSON array of non-empty file paths.");
	}
	const unique = new Set(parsed.map((item) => item.trim().split("\\").join("/")));
	return [...unique].sort(compareStrings);
}

function parseArgs(argv) {
	let shardSpec = null;
	let rootDir = DEFAULT_ROOT;
	let files = null;

	for (let i = 0; i < argv.length; i += 1) {
		const arg = argv[i];
		if (arg === "--shard") {
			if (i + 1 >= argv.length) {
				throw new Error("Missing value for --shard.");
			}
			shardSpec = argv[++i];
		} else if (arg === "--root") {
			if (i + 1 >= argv.length) {
				throw new Error("Missing value for --root.");
			}
			rootDir = resolve(argv[++i]);
		} else if (arg === "--files-json") {
			if (i + 1 >= argv.length) {
				throw new Error("Missing value for --files-json.");
			}
			files = parseFilesJson(argv[++i]);
		} else {
			throw new Error(`Unknown argument: ${arg}`);
		}
	}

	if (!shardSpec) {
		throw new Error("Missing required --shard K/N argument.");
	}

	const { shardIndex, shardCount } = parseShardSpec(shardSpec);
	const durationsPath = resolve(rootDir, "e2e/durations.json");

	return { shardIndex, shardCount, rootDir, durationsPath, files };
}

function digest(value) {
	return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

export function reportTests(report, executed = false) {
	if (report.errors?.length || (executed && (report.stats?.unexpected || report.stats?.flaky)))
		throw new Error("Playwright reported errors or unexpected results");
	const rows = [];
	function visit(suite, file, path) {
		for (const spec of suite.specs ?? []) {
			if (!spec.id || !spec.tests?.length) throw new Error("Invalid Playwright spec");
			for (const test of spec.tests) {
				if (
					executed &&
					(spec.ok === false ||
						!["expected", "skipped"].includes(test.status) ||
						test.results?.length !== 1 ||
						(test.status === "skipped"
							? test.results[0].status !== "skipped"
							: test.results[0].status !== test.expectedStatus))
				) {
					throw new Error(`Missing or unexpected result for ${spec.id}`);
				}
				rows.push({
					id: spec.id,
					file: `e2e/${file}`,
					title: [...path, spec.title].join(" "),
					project: test.projectName ?? "",
					tags: spec.tags ?? [],
				});
			}
		}
		for (const nested of suite.suites ?? []) visit(nested, file, nested.title ? [...path, nested.title] : path);
	}
	for (const suite of report.suites) visit(suite, suite.file, [suite.file]);
	return rows.sort((a, b) => compareStrings(a.id, b.id));
}

export function checkIds(expected, actual) {
	const sorted = [...actual].sort();
	if (new Set(sorted).size !== sorted.length || JSON.stringify([...expected].sort()) !== JSON.stringify(sorted)) {
		throw new Error("Missing, extra or duplicate Playwright IDs");
	}
}

// The selector's width and file weights remain authoritative for non-full plans.
export function planExecution(selection, report, weights, count, fileWeights = {}) {
	if (selection.mode === "none") return { kind: "files", shards: [] };
	if (selection.mode === "selected")
		return { kind: "files", shards: assignShards(selection.specs, fileWeights, selection.shardCount) };
	if (selection.mode !== "full") throw new Error("Unknown e2e selection");
	const rows = reportTests(report);
	const ids = rows.map((row) => row.id);
	const inventoryDigest = digest(rows);
	const byId = new Map(rows.map((row) => [row.id, row]));
	function fallback(reason) {
		const files = [...new Set(rows.map((row) => row.file))];
		const shards = assignShards(files, fileWeights, count).map(({ files }) => ({
			args: files.map((file) => `${RegExp.escape(file)}$`),
			ids: rows.filter((row) => files.includes(row.file)).map((row) => row.id),
		}));
		return { kind: "files", reason, inventoryDigest, ids, shards };
	}
	if (!report.config?.fullyParallel || report.config.metadata?.canSplit !== true)
		return fallback("non-parallel suite");
	if (report.config.projects.length !== 1 || new Set(rows.map((row) => row.project)).size > 1)
		return fallback("multiple projects");
	if (rows.some((row) => row.project)) return fallback("named project");
	if (byId.size !== rows.length) return fallback("duplicate IDs");
	if (new Set(rows.map((row) => row.title)).size !== rows.length) return fallback("duplicate titles");
	if (rows.some((row) => /[\r\n\0]/.test(row.title) || row.tags.some((tag) => !row.title.includes(`@${tag}`))))
		return fallback("ambiguous filter");
	const shards = assignShards(ids, weights, count).map(({ files: assigned }) => {
		const titles = assigned.map((id) => RegExp.escape(byId.get(id).title));
		const grep = `^ *(${titles.join("|")})$`;
		return { ids: assigned, args: assigned.length ? ["--grep", grep] : [] };
	});
	// Stay well below Linux's single argument limit, even with UTF-8 titles.
	if (shards.some((shard) => Buffer.byteLength(shard.args.join(" ")) > 96 * 1024)) return fallback("command too long");
	// Playwright treats a plain --grep as case-insensitive. Detect collisions
	// across the entire inventory so every job makes the same fallback choice.
	for (const shard of shards) {
		if (!shard.ids.length) continue;
		const filter = new RegExp(shard.args[1], "i");
		const expected = new Set(shard.ids);
		if (rows.some((row) => filter.test(row.title) !== expected.has(row.id))) return fallback("ambiguous filter");
	}
	checkIds(
		ids,
		shards.flatMap((shard) => shard.ids),
	);
	return { kind: "tests", inventoryDigest, ids, shards };
}

function listTests(args) {
	const result = spawnSync(
		process.execPath,
		[
			resolve(DEFAULT_ROOT, "node_modules/@playwright/test/cli.js"),
			"test",
			"--workers=2",
			...args,
			"--list",
			"--reporter=json,./scripts/e2e-parallel.mjs",
		],
		{ cwd: DEFAULT_ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
	);
	if (result.status !== 0)
		throw result.error ?? new Error(`Playwright discovery failed: ${result.stderr}${result.stdout}`);
	return JSON.parse(result.stdout);
}

// Save stdout beside each job's playwright-report.json, outside Playwright's
// cleaned output directory. Pass args as an argv array without shell expansion.
export function prepareShard(spec, expectedDigest) {
	const { shardIndex, shardCount } = parseShardSpec(spec);
	const report = listTests([]);
	const plan = planExecution(
		{ mode: "full" },
		report,
		loadDurations(resolve(DEFAULT_ROOT, "e2e/test-durations.json")).durations,
		shardCount,
		loadDurations(resolve(DEFAULT_ROOT, "e2e/durations.json")).durations,
	);
	if (!plan.ids.length) throw new Error("Empty full inventory");
	if (expectedDigest && plan.inventoryDigest !== expectedDigest) throw new Error("Inventory digest mismatch");
	const shard = plan.shards[shardIndex - 1];
	// Never hand an empty argument array to the runner: it runs the whole suite.
	const args = shard.ids.length ? shard.args : ["--grep", "(?!)", "--pass-with-no-tests"];
	const listed = reportTests(listTests(args));
	checkIds(
		shard.ids,
		listed.map((row) => row.id),
	);
	return {
		shardIndex,
		shardCount,
		inventoryDigest: plan.inventoryDigest,
		planDigest: digest(plan.shards),
		inventory: plan.ids,
		kind: plan.kind,
		reason: plan.reason,
		...shard,
		args,
	};
}

export function verifyReports(entries, count) {
	if (!Number.isInteger(count) || count < 1 || entries.length !== count) throw new Error("Missing shard reports");
	const first = entries[0].manifest;
	const seen = new Set();
	const actual = [];
	for (const { manifest, report } of entries) {
		const { shardIndex, shardCount, inventoryDigest, planDigest, ids } = manifest;
		if (
			!Number.isInteger(shardIndex) ||
			shardIndex < 1 ||
			shardIndex > count ||
			seen.has(shardIndex) ||
			shardCount !== count
		)
			throw new Error("Invalid or duplicate shard index");
		seen.add(shardIndex);
		if (
			!inventoryDigest ||
			inventoryDigest !== first.inventoryDigest ||
			!planDigest ||
			planDigest !== first.planDigest
		)
			throw new Error("Inventory or plan digest mismatch");
		checkIds(first.inventory, manifest.inventory);
		const rows = reportTests(report, true);
		checkIds(
			ids,
			rows.map((row) => row.id),
		);
		actual.push(...rows);
	}
	checkIds(
		first.inventory,
		actual.map((row) => row.id),
	);
	if (!actual.length || digest(actual.sort((a, b) => compareStrings(a.id, b.id))) !== first.inventoryDigest)
		throw new Error("Reported inventory digest mismatch");
}

function main() {
	const [command, value, ...rest] = process.argv.slice(2);
	if (command === "--plan-full") {
		console.log(JSON.stringify(prepareShard(value, rest[0])));
		return;
	}
	if (command === "--verify-full") {
		const read = (path) => JSON.parse(readFileSync(path, "utf8"));
		verifyReports(
			rest.map((dir) => ({
				manifest: read(join(dir, "manifest.json")),
				report: read(join(dir, "playwright-report.json")),
			})),
			Number(value),
		);
		return;
	}
	const { shardIndex, shardCount, rootDir, durationsPath, files } = parseArgs(process.argv.slice(2));
	const specFiles = files ?? discoverSpecFiles(rootDir);
	const { durations } = loadDurations(durationsPath);
	const shards = assignShards(specFiles, durations, shardCount);

	const selected = shards[shardIndex - 1];
	for (const file of selected.files) {
		console.log(file);
	}
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	try {
		main();
	} catch (error) {
		console.error(error instanceof Error ? error.message : String(error));
		process.exit(1);
	}
}
