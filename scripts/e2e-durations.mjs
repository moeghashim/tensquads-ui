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

export function executionId(specId, projectName) {
	return projectName ? `${projectName}\0${specId}` : specId;
}

export function extractDurationsFromReport(report, e2eDir = "e2e", byTest = false) {
	const totalsMs = new Map();

	function visitSuite(suite, inheritedFile) {
		const suiteFile = inheritedFile || (typeof suite.file === "string" && suite.file.length > 0 ? suite.file : "");

		if (Array.isArray(suite.specs)) {
			for (const spec of suite.specs) {
				const rawFile = suiteFile || (typeof spec.file === "string" && spec.file.length > 0 ? spec.file : "");
				if (!rawFile) continue;
				if (byTest && !spec.id) throw new Error("Missing Playwright test ID");
				const file = normalizeSpecPath(rawFile, e2eDir);
				if (!byTest && !totalsMs.has(file)) totalsMs.set(file, 0);
				for (const test of Array.isArray(spec.tests) ? spec.tests : []) {
					const key = byTest ? executionId(spec.id, test.projectName) : file;
					let ms = totalsMs.get(key) ?? 0;
					for (const result of Array.isArray(test.results) ? test.results : []) {
						if (typeof result.duration === "number" && Number.isFinite(result.duration) && result.duration >= 0)
							ms += result.duration;
					}
					totalsMs.set(key, ms);
				}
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

export function buildDurationsPayload({ reports, sourceRunId, recordedAt, e2eDir = "e2e", byTest = false }) {
	const maps = reports.map((report) => extractDurationsFromReport(report, e2eDir, byTest));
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
	let outPath;
	let byTest = false;

	for (let i = 0; i < argv.length; i += 1) {
		const arg = argv[i];
		if (arg === "--") {
			continue;
		}
		if (arg === "--tests") {
			byTest = true;
		} else if (arg === "--run-id") {
			if (i + 1 >= argv.length) {
				throw new Error("Missing value for --run-id.");
			}
			sourceRunId = argv[++i];
		} else if (arg === "--date") {
			if (i + 1 >= argv.length) {
				throw new Error("Missing value for --date.");
			}
			recordedAt = argv[++i];
		} else if (arg === "--out") {
			if (i + 1 >= argv.length) {
				throw new Error("Missing value for --out.");
			}
			outPath = resolve(argv[++i]);
		} else if (arg.startsWith("--")) {
			throw new Error(`Unknown argument: ${arg}`);
		} else {
			inputs.push(arg);
		}
	}

	if (inputs.length === 0) {
		throw new Error(
			"Usage: pnpm run e2e:durations -- <report-file-or-dir>... [--run-id <id>] [--date YYYY-MM-DD] [--tests] [--out path]",
		);
	}

	outPath ??= resolve(DEFAULT_ROOT, byTest ? "e2e/test-durations.json" : "e2e/durations.json");
	return { inputs, sourceRunId, recordedAt, outPath, byTest };
}

function main() {
	const { inputs, sourceRunId, recordedAt, outPath, byTest } = parseArgs(process.argv.slice(2));
	const jsonFiles = collectJsonFiles(inputs);
	if (jsonFiles.length === 0) {
		throw new Error("No JSON report files found in the provided paths.");
	}

	const reports = jsonFiles.map((file) => JSON.parse(readFileSync(file, "utf8")));
	const payload = buildDurationsPayload({ reports, sourceRunId, recordedAt, byTest });
	writeFileSync(outPath, `${JSON.stringify(payload, null, "\t")}\n`, "utf8");

	const specCount = Object.keys(payload.durations).length;
	const totalSeconds = Object.values(payload.durations).reduce((sum, s) => sum + s, 0);
	console.log(
		`Wrote ${specCount} ${byTest ? "test" : "spec"} durations (${totalSeconds.toFixed(2)}s total) to ${outPath}`,
	);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	try {
		main();
	} catch (error) {
		console.error(error instanceof Error ? error.message : String(error));
		process.exit(1);
	}
}
