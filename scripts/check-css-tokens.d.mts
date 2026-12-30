export function stripCommentsAndStrings(css: string): string;
export function findRawColors(css: string): string[];
export function findDirectionSelectors(css: string, path?: string): string[];
export function checkDirectory(directory: string, find?: (css: string, path: string) => string[]): Promise<string[]>;
export function findDirRules(css: string, path?: string): string[];
