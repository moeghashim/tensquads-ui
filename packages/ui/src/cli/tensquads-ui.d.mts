export interface CopyPortraitsResult {
	count: number;
	files: string[];
	targetDir: string;
	baseUrl: string | null;
}

export function suggestBaseUrl(targetDir: string): string | null;
export function copyPortraits(targetDir: string, options?: { sourceDir?: string }): Promise<CopyPortraitsResult>;
export function closestName(input: string, names: readonly string[]): string | undefined;
export function runCli(
	argv: string[],
	io?: {
		stdout?: (line: string) => void;
		stderr?: (line: string) => void;
		sourceDir?: string;
		packageRoot?: string;
		cwd?: string;
	},
): Promise<number>;
