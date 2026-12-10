import { kindLabel } from "@tensquads/ui/react";
import type { WorkflowNode } from "@tensquads/ui/schemas";
import type { WorkflowLocale } from "./copy";

export function nodeAccessibleNames(nodes: readonly WorkflowNode[], locale: WorkflowLocale): Map<string, string> {
	const titled = nodes.map((node) => ({ node, title: node.title.trim() || kindLabel(node.kind, locale) }));
	const totals = new Map<string, number>();
	for (const { title } of titled) totals.set(title, (totals.get(title) ?? 0) + 1);
	const seen = new Map<string, number>();
	const numbers = new Intl.NumberFormat(locale);
	return new Map(
		titled.map(({ node, title }) => {
			const order = (seen.get(title) ?? 0) + 1;
			seen.set(title, order);
			return [node.id, (totals.get(title) ?? 0) > 1 ? `${title} (${numbers.format(order)})` : title];
		}),
	);
}
