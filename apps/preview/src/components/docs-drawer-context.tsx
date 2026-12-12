import { createContext, useContext } from "react";

export type DocsDrawerContextValue = {
	registerDrawer: (title: string | null) => void;
	portalNode: HTMLElement | null;
	closeDrawer: () => void;
	focusFilter: () => void;
};

export const DocsDrawerContext = createContext<DocsDrawerContextValue | null>(null);

export function useDocsDrawer(): DocsDrawerContextValue | null {
	return useContext(DocsDrawerContext);
}

export function useCloseDocsDrawer(): () => void {
	const context = useContext(DocsDrawerContext);
	return () => context?.closeDrawer();
}

export function useClearDocsFilter(setQuery: (value: string) => void) {
	const drawer = useDocsDrawer();
	return () => {
		setQuery("");
		drawer?.focusFilter();
	};
}
