import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { delimiter, dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export function parseTaskArgs(args, cwd = process.cwd()) {
	let scripts = null;
	const loadScripts = () => {
		if (scripts === null) {
			const pkg = JSON.parse(readFileSync(join(cwd, "package.json"), "utf8"));
			scripts = pkg.scripts ?? {};
		}
		return scripts;
	};

	return args.map((arg) => {
		const separator = arg.indexOf("=");
		if (separator > 0) {
			return {
				name: arg.slice(0, separator),
				command: arg.slice(separator + 1),
			};
		}
		const command = loadScripts()[arg];
		if (!command) {
			throw new Error(`Unknown package.json script: ${arg}`);
		}
		return {
			name: arg,
			command,
		};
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

function runTask(task, { cwd, env }) {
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
				command: task.command,
				exitCode,
				signal: signal ?? null,
				durationMs,
				output,
				passed: exitCode === 0 && !signal && !error,
			});
		};

		const taskCwd = task.cwd ?? cwd;
		const child = spawn(task.command, {
			cwd: taskCwd,
			env: {
				...env,
				PATH: buildPath(taskCwd, env.PATH),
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

export async function runParallel(tasks, options = {}) {
	const {
		cwd = process.cwd(),
		env = process.env,
		stdout = process.stdout,
		stderr = process.stderr,
		githubActions = process.env.GITHUB_ACTIONS === "true",
	} = options;

	if (tasks.length === 0) {
		throw new Error("run-parallel requires at least one task.");
	}

	const startedAt = Date.now();

	const writeResult = (result) => {
		const duration = formatDuration(result.durationMs);
		if (result.passed) {
			if (githubActions) {
				stdout.write(`::group::PASS ${result.name} (${duration})\n`);
				if (result.output) stdout.write(prefixLines(result.name, result.output));
				stdout.write("::endgroup::\n");
			} else {
				stdout.write(`PASS ${result.name} (${duration})\n`);
			}
			return;
		}

		const detail = result.signal ? `signal ${result.signal}` : `exit ${result.exitCode}`;
		if (githubActions) {
			stderr.write(`::error::${result.name} failed (${detail}, ${duration})\n`);
		}
		stderr.write(`\n=== FAIL ${result.name} (${detail}, ${duration}) ===\n`);
		if (result.output) stderr.write(prefixLines(result.name, result.output));
		stderr.write(`=== END ${result.name} ===\n\n`);
	};

	const results = await Promise.all(
		tasks.map(async (task) => {
			const result = await runTask(task, { cwd, env });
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
	stdout.write(`${summaryLines.join("\n")}\n`);

	return {
		exitCode: failed.length === 0 ? 0 : failed[0]?.exitCode || 1,
		results,
		totalMs,
	};
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
	const tasks = parseTaskArgs(process.argv.slice(2));
	const { exitCode } = await runParallel(tasks);
	process.exitCode = exitCode;
}
