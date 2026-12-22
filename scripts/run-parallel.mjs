import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { delimiter, dirname, join, resolve } from "node:path";

function parseTaskArgs(args) {
	const pkg = JSON.parse(readFileSync(join(process.cwd(), "package.json"), "utf8"));
	const scripts = pkg.scripts ?? {};
	return args.map((name) => {
		const command = scripts[name];
		if (!command) {
			throw new Error(`Unknown package.json script: ${name}`);
		}
		return { name, command };
	});
}

function buildPath(cwd, currentPath = "") {
	const bins = [];
	let dir = resolve(cwd);
	while (true) {
		bins.push(join(dir, "node_modules", ".bin"));
		const parent = dirname(dir);
		if (parent === dir) break;
		dir = parent;
	}
	return currentPath ? [...bins, currentPath].join(delimiter) : bins.join(delimiter);
}

function prefixLines(name, text) {
	if (!text) return "";
	const normalized = text.endsWith("\n") ? text.slice(0, -1) : text;
	return `${normalized
		.split("\n")
		.map((line) => `[${name}] ${line}`)
		.join("\n")}\n`;
}

function formatDuration(ms) {
	return `${(ms / 1000).toFixed(1)}s`;
}

function runTask(task) {
	return new Promise((resolveTask) => {
		const startedAt = Date.now();
		let output = "";
		let settled = false;

		const finish = (code, signal, error) => {
			if (settled) return;
			settled = true;
			const durationMs = Date.now() - startedAt;
			if (error) {
				output += `${error.message}\n`;
			}
			const exitCode = code ?? 1;
			resolveTask({
				name: task.name,
				exitCode,
				signal: signal ?? null,
				durationMs,
				output,
				passed: exitCode === 0 && !signal && !error,
			});
		};

		const cwd = process.cwd();
		const child = spawn(task.command, {
			cwd,
			env: {
				...process.env,
				PATH: buildPath(cwd, process.env.PATH),
			},
			shell: true,
			stdio: ["ignore", "pipe", "pipe"],
		});

		child.stdout?.on("data", (chunk) => {
			output += chunk.toString();
		});
		child.stderr?.on("data", (chunk) => {
			output += chunk.toString();
		});
		child.on("error", (error) => finish(1, null, error));
		child.on("close", (code, signal) => finish(code, signal, null));
	});
}

async function runParallel(tasks) {
	if (tasks.length === 0) {
		throw new Error("run-parallel requires at least one task.");
	}

	const startedAt = Date.now();

	const writeResult = (result) => {
		const duration = formatDuration(result.durationMs);
		if (result.passed) {
			process.stdout.write(`PASS ${result.name} (${duration})\n`);
			// `--logs` keeps the output of a task that passed, folded in a GitHub log.
			if (logs && result.output) {
				process.stdout.write(`::group::${result.name} output\n${result.output.trimEnd()}\n::endgroup::\n`);
			}
			return;
		}

		const detail = result.signal ? `signal ${result.signal}` : `exit ${result.exitCode}`;
		process.stderr.write(`\n=== FAIL ${result.name} (${detail}, ${duration}) ===\n`);
		if (result.output) process.stderr.write(prefixLines(result.name, result.output));
		process.stderr.write(`=== END ${result.name} ===\n\n`);
	};

	const results = await Promise.all(
		tasks.map(async (task) => {
			const result = await runTask(task);
			writeResult(result);
			return result;
		}),
	);

	const totalMs = Date.now() - startedAt;
	const failed = results.filter((result) => !result.passed);
	const summaryLines = [
		`\nParallel check summary (${formatDuration(totalMs)}):`,
		...results.map((result) => {
			const status = result.passed ? "PASS" : `FAIL (exit ${result.exitCode})`;
			return `  ${status} ${result.name} (${formatDuration(result.durationMs)})`;
		}),
	];
	process.stdout.write(`${summaryLines.join("\n")}\n`);

	return failed.length === 0 ? 0 : failed[0]?.exitCode || 1;
}

const args = process.argv.slice(2);
const logs = args[0] === "--logs";
const tasks = parseTaskArgs(logs ? args.slice(1) : args);
process.exitCode = await runParallel(tasks);
