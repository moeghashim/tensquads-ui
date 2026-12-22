import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useReaderSearch } from "./use-reader-search";

export function GalleryLink({ className, children }: { className?: string; children: ReactNode }) {
	const search = useRouterState({ select: (state) => state.location.search as Record<string, unknown> });
	const settings = useReaderSearch(search);
	return (
		<Link
			className={className}
			to="/components"
			search={settings}
			target={search.frame === true ? "_top" : undefined}
		>
			{children}
		</Link>
	);
}
