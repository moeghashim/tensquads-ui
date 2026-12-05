import { createContext, useContext } from "react";

export type DocsDrawerContextValue = {
	registerDrawer: (title: string | null) => void;
	portalNode: HTMLElement | null;
	closeDrawer: () => void;
};

export const DocsDrawerContext = createContext<DocsDrawerContextValue | null>(null);

export function useDocsDrawer(): DocsDrawerContextValue | null {
	return useContext(DocsDrawerContext);
}

export function useCloseDocsDrawer(): () => void {
	const context = useContext(DocsDrawerContext);
	return () => context?.closeDrawer();
}
