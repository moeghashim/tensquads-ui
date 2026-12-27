import { createElement, Fragment, type ReactNode } from "react";

/**
 * Renders the children of a container with the name of each statement as its key, not its place. A field then stays
 * the same field, with what the reader typed, when a child arrives before it. An inline child has only its place.
 */
export function renderKeyed(
	children: unknown[],
	render: (child: unknown) => ReactNode,
	wrap: (node: ReactNode, child: unknown) => ReactNode = (node) => node,
): ReactNode[] {
	const counts = new Map<string, number>();
	return children.map((child, index) => {
		const id = String((child as { statementId?: string } | null)?.statementId ?? index);
		const count = counts.get(id) ?? 0;
		counts.set(id, count + 1);
		return createElement(Fragment, { key: `${count}:${id}` }, wrap(render(child), child));
	});
}
