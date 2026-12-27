import { type ASTNode, parseExpression, tokenize } from "@openuidev/lang-core";
import type { Statement } from "./program-text.js";

const NOT_ELEMENTS = new Set(["Action", "Query", "Mutation"]);

export function inspect(
	source: string,
	statements: Statement[],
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
	const visited = new Set<string>();
	let lost = false;
	function visit(node: ASTNode) {
		switch (node.k) {
			case "Ref": {
				if (visited.has(node.n)) return;
				visited.add(node.n);
				const target = expression(node.n);
				if (target) visit(target);
				return;
			}
			case "Arr":
				for (const element of node.els) {
					if (element.k === "Ref" && follow(element)?.k === "Null") lost = true;
					visit(element);
				}
				return;
			case "Obj":
				for (const [, value] of node.entries) visit(value);
				return;
			case "Comp": {
				if (node.fn || NOT_ELEMENTS.has(node.name)) return;
				const needed = required(node.name);
				for (const [index, argument] of node.args.entries()) {
					if (index >= needed.length) break;
					visit(argument);
					const value = follow(argument);
					if (!value) {
						if (needed[index] && argument.k === "Ref") undefinedNames.add(argument.n);
					} else if (value.k === "Arr" && value.els.length && value.els.every((element) => !follow(element))) {
						for (const element of value.els) if (element.k === "Ref") undefinedNames.add(element.n);
					}
				}
			}
		}
	}

	const entry = named.has("root") ? "root" : statements[0]?.name;
	if (entry) visit({ k: "Ref", n: entry });
	return { lost, undefinedNames: [...undefinedNames] };
}
