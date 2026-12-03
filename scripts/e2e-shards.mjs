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
	const raw = readFileSync(durationsPath, "utf8");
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

function parseArgs(argv) {
	let shardSpec = null;
	let rootDir = DEFAULT_ROOT;
	let durationsPath = null;
	let summary = false;

	for (let i = 0; i < argv.length; i += 1) {
		const arg = argv[i];
		if (arg === "--") {
			continue;
		}
		if (arg === "--shard") {
			shardSpec = argv[++i] ?? null;
		} else if (arg.startsWith("--shard=")) {
			shardSpec = arg.slice("--shard=".length);
		} else if (arg === "--durations") {
			durationsPath = argv[++i] ?? null;
		} else if (arg.startsWith("--durations=")) {
			durationsPath = arg.slice("--durations=".length);
		} else if (arg === "--root") {
			rootDir = resolve(argv[++i] ?? DEFAULT_ROOT);
		} else if (arg.startsWith("--root=")) {
			rootDir = resolve(arg.slice("--root=".length));
		} else if (arg === "--summary") {
			summary = true;
		} else {
			throw new Error(`Unknown argument: ${arg}`);
		}
	}

	if (!shardSpec) {
		throw new Error("Missing required --shard K/N argument.");
	}

	const { shardIndex, shardCount } = parseShardSpec(shardSpec);
	const resolvedDurationsPath = durationsPath ? resolve(durationsPath) : resolve(rootDir, "e2e/durations.json");

	return { shardIndex, shardCount, rootDir, durationsPath: resolvedDurationsPath, summary };
}

function main() {
	const { shardIndex, shardCount, rootDir, durationsPath, summary } = parseArgs(process.argv.slice(2));
	const specFiles = discoverSpecFiles(rootDir);
	const { durations } = loadDurations(durationsPath);
	const shards = assignShards(specFiles, durations, shardCount);

	if (summary) {
		for (const shard of shards) {
			console.log(`shard ${shard.index + 1}/${shardCount}: ${shard.files.length} files, ${shard.total.toFixed(2)}s`);
		}
		return;
	}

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
