export declare const README_COMPONENT_DESCRIPTIONS: Record<string, string>;
export declare function componentTableRowDescription(entry: {
	name: string;
	tagline?: string;
	summary: string;
}): string;
export declare function buildDocs(options?: { checkOnly?: boolean }): Promise<void>;
