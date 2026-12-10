import { kindLabel } from "@tensquads/ui/react";
import type { WorkflowNode } from "@tensquads/ui/schemas";
import type { WorkflowLocale } from "./copy";

export function nodeAccessibleNames(nodes: readonly WorkflowNode[], locale: WorkflowLocale): Map<string, string> {
	const titled = nodes.map((node) => ({ node, title: node.title.trim() || kindLabel(node.kind, locale) }));
	const totals = new Map<string, number>();
	for (const { title } of titled) totals.set(title, (totals.get(title) ?? 0) + 1);
	const reserved = new Set(titled.filter(({ title }) => totals.get(title) === 1).map(({ title }) => title));
	const numbers = new Intl.NumberFormat(locale, { numberingSystem: locale === "ar" ? "arab" : "latn" });
	return new Map(
		titled.map(({ node, title }) => {
			if (totals.get(title) === 1) return [node.id, title];
			let order = 1;
			let name = `${title} (${numbers.format(order)})`;
			while (reserved.has(name)) name = `${title} (${numbers.format(++order)})`;
			reserved.add(name);
			return [node.id, name];
		}),
	);
}
