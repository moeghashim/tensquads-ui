export function stripCommentsAndStrings(css: string): string;
export function findRawColors(css: string): string[];
export function findDirectionSelectors(css: string): string[];
export function checkDirectory(directory: string, find?: (css: string) => string[]): Promise<string[]>;
