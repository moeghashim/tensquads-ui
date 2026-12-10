export type IndexEntry = { title: string; description: string; repoPath: string | null; route: string | null };
export const site: string;
export function documentationIndex(): {
	components: { name: string; summary: string; tagline?: string; path: string; route: string }[];
	sections: { title: string; entries: IndexEntry[] }[];
};
export function indexLink(entry: IndexEntry, origin: string, live?: boolean): string;
