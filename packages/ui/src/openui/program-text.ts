// Where the statements, calls and arguments of an OpenUI Lang program are in its text.
// The parser gives no positions for arguments, so this reads them. It knows strings, comments and brackets only;
// the meaning of an argument comes from the parser.

import { type ASTNode, parseExpression, split, tokenize } from "@openuidev/lang-core";

function parseSource(source: string): ASTNode | undefined {
	try {
		const [statement, extra] = split(tokenize(`value = ${source}`));
		if (!statement || extra) return undefined;
		const { tokens } = statement;
		let reachedEnd = false;
		// parseExpression returns no cursor, so the getter detects whether it reached the end.
		Object.defineProperty(tokens, tokens.length, {
			get() {
				reachedEnd = true;
				return undefined;
			},
		});
		const node = parseExpression(tokens);
		return reachedEnd ? node : undefined;
	} catch {
		return undefined;
	}
}

export type Item = {
	start: number;
	end: number;
	/** The text after the item ends it (a comma or a closing bracket), or the item ends with its own bracket or quote. */
	complete: boolean;
	/** The bracketed node when the whole item is one: a call, a list or an object. */
	node?: Node;
	/** The outermost bracketed nodes inside the item. */
	nodes: Node[];
};

export type Node = {
	kind: "call" | "list" | "object" | "group";
	name?: string;
	/** Offset of the opening bracket. */
	open: number;
	/** Offset after the closing bracket, or undefined while the node is open. */
	end?: number;
	items: Item[];
	damaged?: boolean;
};

export type Statement = {
	name: string;
	start: number;
	expression: Item;
	ast: ASTNode | undefined;
	/** A newline ends the statement. Without one, more text can follow. */
	terminated: boolean;
};

const STATEMENT = /[ \t\r]*(\$?[A-Za-z_]\w*)[ \t]*=(?!=)/y;
const CLOSERS: Record<string, string> = { "(": ")", "[": "]", "{": "}" };

/** Replaces comments with spaces, so offsets stay the same. */
export function blankComments(text: string): string {
	let out = "";
	let quote = "";
	let copied = 0;
	for (let index = 0; index < text.length; index += 1) {
		const character = text[index]!;
		if (quote) {
			if (character === "\\") index += 1;
			else if (character === quote || character === "\n") quote = "";
			continue;
		}
		if (character === '"' || character === "'") quote = character;
		else if (character === "#" || (character === "/" && text[index + 1] === "/")) {
			let end = text.indexOf("\n", index);
			if (end < 0) end = text.length;
			out += text.slice(copied, index) + " ".repeat(end - index);
			copied = end;
			index = end - 1;
		}
	}
	return out + text.slice(copied);
}

export function readStatements(text: string): { statements: Statement[]; damaged: boolean } {
	const statements: Statement[] = [];
	let line = 0;
	let fenced = false;
	let damaged = false;
	while (line < text.length) {
		STATEMENT.lastIndex = line;
		const match = STATEMENT.exec(text);
		if (!match) {
			const next = text.indexOf("\n", line);
			const rest = text.slice(line, next < 0 ? text.length : next).trim();
			if (/^```(?:openui)?$/i.test(rest)) fenced = !fenced;
			else if (rest) damaged = true;
			line = next < 0 ? text.length : next + 1;
			continue;
		}
		const expression = readItem(text, STATEMENT.lastIndex);
		const end = expression.stop;
		if (expression.item.start === expression.item.end || expression.damaged) damaged = true;
		const ast = parseSource(text.slice(expression.item.start, expression.item.end));
		statements.push({
			name: match[1]!,
			start: line,
			expression: expression.item,
			ast,
			terminated: text[end] === "\n",
		});
		line = end + 1;
	}
	return { statements, damaged: damaged || fenced };
}

const WORD = /[$@\w.-]+/y;
const BEFORE_BRACKET = /[ \t]*\(/y;

/** Reads one expression up to a comma or closing bracket or, at the top level, a newline. */
function readItem(text: string, from: number, parent?: Node["kind"]): { item: Item; stop: number; damaged: boolean } {
	const top = parent === undefined;
	let start = -1;
	let end = from;
	let index = from;
	let parts = 0;
	let closed = false;
	let damaged = false;
	let callName = "";
	const nodes: Node[] = [];
	for (; index < text.length; index += 1) {
		const character = text[index]!;
		if (character === " " || character === "\t" || character === "\r") continue;
		if (character === "\n") {
			if (top) break;
			continue;
		}
		if (!top && (character === "," || character === ")" || character === "]" || character === "}")) break;
		if (top && ")]}".includes(character)) damaged = true;
		if (start < 0) start = index;
		closed = false;
		if (character === '"' || character === "'") {
			let cursor = index + 1;
			while (cursor < text.length && text[cursor] !== character) cursor += text[cursor] === "\\" ? 2 : 1;
			closed = cursor < text.length;
			if (!closed) damaged = true;
			index = Math.min(cursor, text.length - 1);
			parts += 1;
		} else if (CLOSERS[character]) {
			const node = readNode(text, index, callName);
			nodes.push(node);
			if (node.damaged) damaged = true;
			closed = node.end !== undefined;
			index = (node.end ?? text.length) - 1;
			parts += 1;
		} else {
			WORD.lastIndex = index;
			const word = WORD.exec(text)?.[0];
			index += (word?.length ?? 1) - 1;
			BEFORE_BRACKET.lastIndex = index + 1;
			if (word && BEFORE_BRACKET.test(text)) {
				callName = word;
				end = index + 1;
				continue;
			}
			// An operator makes the item more than one part.
			parts += word ? 1 : 2;
		}
		callName = "";
		end = index + 1;
	}
	const separated = !top && index < text.length;
	const node = parts === 1 && nodes.length === 1 ? nodes[0] : undefined;
	return {
		item: {
			start: start < 0 ? index : start,
			end: start < 0 ? index : end,
			complete: separated || closed,
			node,
			nodes,
		},
		stop: index,
		damaged: damaged || (parent === "object" && (parts === 1 || text[end - 1] === ":")),
	};
}

function readNode(text: string, open: number, callName: string): Node {
	const bracket = text[open]!;
	const kind = bracket === "[" ? "list" : bracket === "{" ? "object" : callName ? "call" : "group";
	const node: Node = { kind, open, items: [], ...(kind === "call" ? { name: callName } : {}) };
	let index = open + 1;
	while (index < text.length) {
		const { item, stop, damaged } = readItem(text, index, kind);
		if (damaged) node.damaged = true;
		if (item.end > item.start) node.items.push(item);
		else if (text[stop] === ",") node.damaged = true;
		if (stop >= text.length) break;
		if (text[stop] === ",") {
			index = stop + 1;
			continue;
		}
		if (text[stop] === CLOSERS[bracket]) node.end = stop + 1;
		break;
	}
	return node;
}
