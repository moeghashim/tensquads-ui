export interface ParallelTask {
	name: string;
	command: string;
	cwd?: string;
}

export interface ParallelTaskResult {
	name: string;
	command: string;
	exitCode: number;
	signal: NodeJS.Signals | null;
	durationMs: number;
	output: string;
	passed: boolean;
}

export interface RunParallelOptions {
	cwd?: string;
	env?: NodeJS.ProcessEnv;
	stdout?: { write(chunk: string): unknown };
	stderr?: { write(chunk: string): unknown };
	githubActions?: boolean;
}

export interface RunParallelSummary {
	exitCode: number;
	results: ParallelTaskResult[];
	totalMs: number;
}

export function parseTaskArgs(args: string[], cwd?: string): ParallelTask[];
export function runParallel(tasks: ParallelTask[], options?: RunParallelOptions): Promise<RunParallelSummary>;
