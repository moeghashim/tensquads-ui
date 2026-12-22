export type IndexEntry = { title: string; description: string; repoPath: string | null; route: string | null };
export const site: string;
export function documentationIndex(): {
	components: { name: string; summary: string; tagline?: string; path: string; route: string }[];
	sections: { title: string; entries: IndexEntry[] }[];
};
export function indexLink(entry: IndexEntry, origin: string, live?: boolean): string;
export type PropRow = { name: string; type: string; required: boolean; default: string; meaning: string };
export declare function pageExample(markdown: string): string | undefined;
export declare function pageProps(
	markdown: string,
): { name: string | undefined; kind: "props" | "fields"; rows: PropRow[] }[];
