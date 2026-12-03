import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function compareStrings(a, b) {
	if (a < b) return -1;
	if (a > b) return 1;
	return 0;
}

export function normalizeSpecPath(filePath, e2eDir = "e2e") {
	const normalized = filePath.split("\\").join("/").replace(/^\.\//, "");
	const prefix = `${e2eDir.replace(/\/$/, "")}/`;
	if (normalized.startsWith(prefix)) {
		return normalized;
	}
	return `${prefix}${normalized}`;
}

export function extractDurationsFromReport(report, e2eDir = "e2e") {
	const totalsMs = new Map();

	function visitSuite(suite, inheritedFile) {
		const suiteFile = typeof suite.file === "string" && suite.file.length > 0 ? suite.file : inheritedFile;

		if (Array.isArray(suite.specs)) {
			for (const spec of suite.specs) {
				const rawFile = typeof spec.file === "string" && spec.file.length > 0 ? spec.file : suiteFile;
				if (!rawFile) continue;
				const specPath = normalizeSpecPath(rawFile, e2eDir);
				let specMs = 0;
				if (Array.isArray(spec.tests)) {
					for (const test of spec.tests) {
						if (!Array.isArray(test.results)) continue;
						for (const result of test.results) {
							if (
								typeof result.duration === "number" &&
								Number.isFinite(result.duration) &&
								result.duration >= 0
							) {
								specMs += result.duration;
							}
						}
					}
				}
				totalsMs.set(specPath, (totalsMs.get(specPath) ?? 0) + specMs);
			}
		}

		if (Array.isArray(suite.suites)) {
			for (const child of suite.suites) {
				visitSuite(child, suiteFile);
			}
		}
	}

	if (report && Array.isArray(report.suites)) {
		for (const suite of report.suites) {
			visitSuite(suite, "");
		}
	}

	return totalsMs;
}

export function mergeDurationMaps(maps) {
	const combinedMs = new Map();
	for (const map of maps) {
		for (const [specPath, ms] of map.entries()) {
			combinedMs.set(specPath, (combinedMs.get(specPath) ?? 0) + ms);
		}
	}

	const keys = [...combinedMs.keys()].sort(compareStrings);
	const durations = {};
	for (const key of keys) {
		durations[key] = Math.round((combinedMs.get(key) / 1000) * 100) / 100;
	}
	return durations;
}

export function collectJsonFiles(inputs) {
	const files = [];

	function walk(target) {
		const stat = statSync(target);
		if (stat.isDirectory()) {
			const entries = readdirSync(target, { withFileTypes: true });
			for (const entry of entries) {
				walk(join(target, entry.name));
			}
		} else if (stat.isFile() && target.endsWith(".json")) {
			files.push(target);
		}
	}

	for (const input of inputs) {
		walk(resolve(input));
	}

	files.sort(compareStrings);
	return files;
}

export function buildDurationsPayload({ reports, sourceRunId, recordedAt, e2eDir = "e2e" }) {
	const maps = reports.map((report) => extractDurationsFromReport(report, e2eDir));
	const durations = mergeDurationMaps(maps);
	return {
		sourceRunId,
		recordedAt,
		durations,
	};
}

function parseArgs(argv) {
	const inputs = [];
	let sourceRunId = "local";
	let recordedAt = new Date().toISOString().slice(0, 10);
	let outPath = resolve(DEFAULT_ROOT, "e2e/durations.json");

	for (let i = 0; i < argv.length; i += 1) {
		const arg = argv[i];
		if (arg === "--") {
			continue;
		}
		if (arg === "--run-id") {
			sourceRunId = argv[++i] ?? sourceRunId;
		} else if (arg.startsWith("--run-id=")) {
			sourceRunId = arg.slice("--run-id=".length);
		} else if (arg === "--date") {
			recordedAt = argv[++i] ?? recordedAt;
		} else if (arg.startsWith("--date=")) {
			recordedAt = arg.slice("--date=".length);
		} else if (arg === "--out") {
			outPath = resolve(argv[++i] ?? outPath);
		} else if (arg.startsWith("--out=")) {
			outPath = resolve(arg.slice("--out=".length));
		} else if (arg.startsWith("--")) {
			throw new Error(`Unknown argument: ${arg}`);
		} else {
			inputs.push(arg);
		}
	}

	if (inputs.length === 0) {
		throw new Error(
			"Usage: pnpm run e2e:durations -- <report-file-or-dir>... [--run-id <id>] [--date YYYY-MM-DD] [--out path]",
		);
	}

	return { inputs, sourceRunId, recordedAt, outPath };
}

function main() {
	const { inputs, sourceRunId, recordedAt, outPath } = parseArgs(process.argv.slice(2));
	const jsonFiles = collectJsonFiles(inputs);
	if (jsonFiles.length === 0) {
		throw new Error("No JSON report files found in the provided paths.");
	}

	const reports = jsonFiles.map((file) => JSON.parse(readFileSync(file, "utf8")));
	const payload = buildDurationsPayload({ reports, sourceRunId, recordedAt });
	writeFileSync(outPath, `${JSON.stringify(payload, null, "\t")}\n`, "utf8");

	const specCount = Object.keys(payload.durations).length;
	const totalSeconds = Object.values(payload.durations).reduce((sum, s) => sum + s, 0);
	console.log(`Wrote ${specCount} spec durations (${totalSeconds.toFixed(2)}s total) to ${outPath}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	try {
		main();
	} catch (error) {
		console.error(error instanceof Error ? error.message : String(error));
		process.exit(1);
	}
}
