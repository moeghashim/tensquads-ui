import { createElement, Fragment, type ReactNode } from "react";

type Child = {
	statementId?: string;
	typeName?: string;
	props?: { name?: unknown; label?: unknown; children?: unknown };
} | null;

/** The name of a statement, or for an inline control its type and field name or label, or else only its place. */
function identity(child: Child, index: number): string {
	if (child?.statementId) return child.statementId;
	const field = child?.props?.name || child?.props?.label;
	if (child?.typeName && typeof field === "string" && !child.props?.children) return `${child.typeName}:${field}`;
	return String(index);
}

/**
 * Renders the children of a container keyed by what they are, not by their place. A field then stays the same field,
 * with what the reader typed, when a child arrives before it.
 */
export function renderKeyed(
	children: unknown[],
	render: (child: unknown) => ReactNode,
	wrap: (node: ReactNode, child: unknown) => ReactNode = (node) => node,
): ReactNode[] {
	const counts = new Map<string, number>();
	return children.map((child, index) => {
		const id = identity(child as Child, index);
		const count = counts.get(id) ?? 0;
		counts.set(id, count + 1);
		return createElement(Fragment, { key: `${count}:${id}` }, wrap(render(child), child));
	});
}
