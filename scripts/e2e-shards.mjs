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

function main() {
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
