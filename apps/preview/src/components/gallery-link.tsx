import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { readerSearch } from "../state";

export function GalleryLink({ className, children }: { className?: string; children: ReactNode }) {
	const search = useRouterState({ select: (state) => state.location.search as Record<string, unknown> });
	return (
		<Link
			className={className}
			to="/components"
			search={readerSearch(search)}
			target={search.frame === true ? "_top" : undefined}
		>
			{children}
		</Link>
	);
}
