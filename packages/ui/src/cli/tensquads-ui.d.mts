export interface CopyPortraitsResult {
	count: number;
	files: string[];
	targetDir: string;
	baseUrl: string;
}

export function suggestBaseUrl(targetDir: string): string;
export function copyPortraits(targetDir: string, options?: { sourceDir?: string }): Promise<CopyPortraitsResult>;
export function runCli(
	argv: string[],
	io?: { stdout?: (line: string) => void; stderr?: (line: string) => void; sourceDir?: string },
): Promise<number>;
