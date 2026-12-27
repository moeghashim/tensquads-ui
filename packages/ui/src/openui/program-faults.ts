import { type ASTNode, walkAST } from "@openuidev/lang-core";
import type { Statement } from "./program-text.js";

const NOT_ELEMENTS = new Set(["Action", "Query", "Mutation"]);

export function inspect(
	statements: Statement[],
	/** For each argument of a component, whether it is required. */
	required: (component: string) => boolean[],
) {
	const parsed = new Map<string, ASTNode>();
	const names = new Set(statements.map(({ name }) => name));
	let lost = false;
	for (const { name, ast: node } of statements) {
		if (!node) {
			lost = true;
			continue;
		}
		parsed.set(name, node);
		walkAST(node, (part) => {
			if (part.k === "Ref" && !names.has(part.n)) lost = true;
		});
	}

	const targets = new Map<string, ASTNode | undefined>();
	/** The node that a chain of names ends at, or undefined when nothing defines it. */
	function follow(node: ASTNode): ASTNode | undefined {
		if (node.k !== "Ref") return node;
		if (targets.has(node.n)) return targets.get(node.n);
		targets.set(node.n, undefined);
		const next = parsed.get(node.n);
		const target = next && follow(next);
		targets.set(node.n, target);
		return target;
	}

	const undefinedNames = new Set<string>();
	const visited = new Set<string>();
	function visit(node: ASTNode) {
		switch (node.k) {
			case "Ref": {
				if (visited.has(node.n)) return;
				visited.add(node.n);
				const target = parsed.get(node.n);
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

	const entry = parsed.has("root") ? "root" : statements[0]?.name;
	if (entry) visit({ k: "Ref", n: entry });
	return { lost, undefinedNames: [...undefinedNames] };
}
