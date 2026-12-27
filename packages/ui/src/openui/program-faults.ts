// What a finished program lost: forms without all their children, and calls whose content nothing defines. The parser
// drops these without a trace in what it draws, so this compares the text of the program with the parsed result.

import { type ASTNode, parseExpression, tokenize } from "@openuidev/lang-core";
import type { Statement } from "./program-text.js";

const NOT_ELEMENTS = new Set(["Action", "Query", "Mutation"]);

type Element = { type: "element"; typeName: string; props: Record<string, unknown> };

const isElement = (value: unknown): value is Element => (value as Element | null)?.type === "element";

export function inspect(
	source: string,
	statements: Statement[],
	root: unknown,
	/** For each argument of a component, whether it is required. */
	required: (component: string) => boolean[],
) {
	const named = new Map(statements.map((statement) => [statement.name, statement]));
	const parsed = new Map<string, ASTNode | undefined>();
	function expression(name: string): ASTNode | undefined {
		if (!parsed.has(name)) {
			const statement = named.get(name);
			let node: ASTNode | undefined;
			try {
				if (statement) {
					node = parseExpression(tokenize(source.slice(statement.expression.start, statement.expression.end)));
				}
			} catch {}
			parsed.set(name, node);
		}
		return parsed.get(name);
	}

	/** The node that a chain of names ends at, or undefined when nothing defines it. */
	function follow(node: ASTNode): ASTNode | undefined {
		const seen = new Set<string>();
		let found: ASTNode | undefined = node;
		while (found?.k === "Ref" && !seen.has(found.n)) {
			seen.add(found.n);
			found = expression(found.n);
		}
		return found?.k === "Ref" ? undefined : found;
	}

	const undefinedNames = new Set<string>();
	const forms: { name: string; children: number }[] = [];
	const counts = new Map<string, number>();

	/** The number of components that a node names. A name is counted once, so that repeated names stay cheap. */
	function count(node: ASTNode): number {
		switch (node.k) {
			case "Ref": {
				let found = counts.get(node.n);
				if (found === undefined) {
					counts.set(node.n, 0);
					const target = expression(node.n);
					found = target ? count(target) : 0;
					counts.set(node.n, found);
				}
				return found;
			}
			case "Arr":
				return node.els.reduce((sum, element) => sum + count(element), 0);
			case "Obj":
				return node.entries.reduce((sum, [, value]) => sum + count(value), 0);
			case "Comp": {
				if (node.fn || NOT_ELEMENTS.has(node.name)) return 0;
				const needed = required(node.name);
				for (const [index, argument] of node.args.entries()) {
					const value = follow(argument);
					if (!value) {
						if (needed[index] && argument.k === "Ref") undefinedNames.add(argument.n);
					} else if (value.k === "Arr" && value.els.length && value.els.every((element) => !follow(element))) {
						for (const element of value.els) if (element.k === "Ref") undefinedNames.add(element.n);
					}
				}
				const inner = node.args.map(count);
				const [name, children] = node.args;
				const formName = node.name === "Form" && name ? follow(name) : undefined;
				if (formName?.k === "Str") forms.push({ name: formName.v, children: children ? count(children) : 0 });
				return 1 + inner.reduce((sum, value) => sum + value, 0);
			}
			default:
				return 0;
		}
	}

	const entry = named.has("root") ? "root" : statements[0]?.name;
	if (entry) count({ k: "Ref", n: entry });

	/** For each form of the parsed program, the fewest components that one with its name drew. */
	const drawn = new Map<string, number>();
	function elements(value: unknown): number {
		if (isElement(value)) {
			const inner = elements(Object.values(value.props));
			if (value.typeName === "Form") {
				const name = String(value.props["name"]);
				const children = elements(value.props["children"]);
				drawn.set(name, Math.min(children, drawn.get(name) ?? children));
			}
			return 1 + inner;
		}
		if (Array.isArray(value)) return value.reduce<number>((sum, item) => sum + elements(item), 0);
		return value && typeof value === "object" ? elements(Object.values(value)) : 0;
	}
	elements(root);

	const brokenForms = new Set(
		forms.filter((form) => (drawn.get(form.name) ?? form.children) < form.children).map((form) => form.name),
	);
	return { brokenForms, undefinedNames: [...undefinedNames] };
}
