export declare const README_COMPONENT_DESCRIPTIONS: Record<string, string>;
export declare function componentTableRowDescription(entry: {
	name: string;
	tagline?: string;
	summary: string;
}): string;
export declare function buildDocs(options?: { checkOnly?: boolean }): Promise<void>;
export declare function pageProblems(
	markdown: string,
	parts: { name: string; props: string[] }[],
	unions?: Map<string, string[]>,
): string[];
export declare function compileExamples(examples: { name: string; code: string }[]): string;
export declare function checkPages(options?: { pageRoot?: string }): Promise<string[]>;
