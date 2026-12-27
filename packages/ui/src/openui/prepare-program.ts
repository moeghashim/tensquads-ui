// The text step before the parser: it cuts a program that streams in to its complete parts, and it reads a call with
// skipped optional arguments in the one way that fits. It only drops an unfinished end and inserts `null`.
// It never changes a value or an order. The parser is the judge of what fits: each question to it is one small program.

import {
	type ASTNode,
	createStreamingParser,
	type LibraryJSONSchema,
	parseExpression,
	tokenize,
} from "@openuidev/lang-core";
import { blankComments, type Item, type Node, readStatements, type Statement } from "./program-text.js";

export type PrepareOptions = { streaming?: boolean };

type Schema = { [key: string]: unknown };
type Param = { name: string; schema: Schema; skippable: boolean };
type Component = { params: Param[]; control: boolean };

const CACHE_LIMIT = 4000;
/** A value that is only known when the program runs. The parser does not check it. */
const RUNTIME = "$__runtime";

function readComponents(schema: LibraryJSONSchema): Map<string, Component> {
	const components = new Map<string, Component>();
	for (const [name, definition] of Object.entries(schema.$defs ?? {})) {
		if (schema.properties && !(name in schema.properties)) continue;
		const properties = (definition.properties ?? {}) as Record<string, Schema>;
		const required = definition.required ?? [];
		components.set(name, {
			params: Object.entries(properties).map(([key, property]) => ({
				name: key,
				schema: property,
				skippable: !required.includes(key) || property["default"] !== undefined,
			})),
			// A control registers a form field under its name or label, so it needs its whole call.
			control: "name" in properties && !("children" in properties),
		});
	}
	return components;
}

/** A small component that is always valid, to stand for any component in a question to the parser. */
function stubCall(components: Map<string, Component>): string {
	for (const [name, { params }] of components) {
		const required = params.filter((param) => !param.skippable);
		const strings = required.every((param) => param.schema["type"] === "string" && !param.schema["enum"]);
		if (strings && required.every((param, index) => params[index] === param)) {
			return `${name}(${required.map(() => '"x"').join(", ")})`;
		}
	}
	return RUNTIME;
}

function matchesType(option: Schema, value: ASTNode): boolean {
	const literals = "const" in option ? [option["const"]] : (option["enum"] as unknown[] | undefined);
	if (literals) return (value.k === "Str" || value.k === "Num" || value.k === "Bool") && literals.includes(value.v);
	const kinds: Record<string, ASTNode["k"]> = {
		string: "Str",
		number: "Num",
		integer: "Num",
		boolean: "Bool",
		array: "Arr",
		object: "Obj",
	};
	const kind = kinds[option["type"] as string];
	return !kind || kind === value.k;
}

/** The types of a slot, with nested unions flattened. */
function options(schema: Schema): Schema[] {
	const union = (schema["anyOf"] ?? schema["oneOf"]) as Schema[] | undefined;
	return union ? union.flatMap(options) : [schema];
}

/**
 * The parser does not check a slot with a union of types, so a moved value must have one of its types.
 * When a free text is one of several types, a moved text fits only "maybe".
 */
function movedFit(schema: Schema, value: ASTNode): boolean | "maybe" {
	if (!(schema["anyOf"] ?? schema["oneOf"]) || value.k === "StateRef") return true;
	const typed = options(schema).filter((option) => option["type"] !== "null");
	if (typed.every((option) => "const" in option)) return typed.some((option) => matchesType(option, value));
	if (typed.length === 1) return matchesType(typed[0]!, value);
	const matches = typed.filter((option) => matchesType(option, value));
	// A free text among several types says nothing about what the text means.
	return matches.every((option) => option["type"] === "string" && !option["enum"])
		? matches.length > 0 && "maybe"
		: true;
}

function parseSource(source: string): ASTNode | undefined {
	try {
		return parseExpression(tokenize(source));
	} catch {
		return undefined;
	}
}

function createPreparer(schema: LibraryJSONSchema) {
	const components = readComponents(schema);
	const stub = stubCall(components);
	const parser = createStreamingParser(schema);
	const answers = new Map<string, boolean>();
	const stats = { questions: 0 };

	/** Asks the parser whether a value fits one argument. An open value is one that still streams in. */
	function ask(component: string, index: number, value: string, open: boolean): boolean {
		const key = `${component}\n${index}\n${open}\n${value}`;
		let answer = answers.get(key);
		if (answer === undefined) {
			const path = `/${components.get(component)!.params[index]!.name}`;
			const program = `root = ${component}(${"null, ".repeat(index)}${value}${open ? "" : ")"}`;
			stats.questions += 1;
			const { errors } = parser.set(program, !open).meta;
			answer = !errors.some(
				(error) =>
					error.statementId === "root" &&
					error.component === component &&
					(error.path === path || error.path.startsWith(`${path}/`)),
			);
			if (answers.size >= CACHE_LIMIT) answers.clear();
			answers.set(key, answer);
		}
		return answer;
	}

	/** The number of places to insert `null` before each argument, when exactly one smallest way fits. */
	function place(
		params: Param[],
		count: number,
		open: boolean,
		fit: (argument: number, param: number) => boolean,
	): number[] | "none" | "several" {
		let ways: number[] = [];
		const back: number[][] = [];
		for (let argument = 0; argument < count; argument += 1) {
			const next: number[] = params.map(() => 0);
			const from: number[] = [];
			for (let param = argument; param < params.length; param += 1) {
				if (!fit(argument, param)) continue;
				if (argument === 0) {
					next[param] = params.slice(0, param).every((skipped) => skipped.skippable) ? 1 : 0;
					continue;
				}
				for (let previous = param - 1; previous >= argument - 1; previous -= 1) {
					if (ways[previous]) {
						next[param] = Math.min(2, next[param]! + ways[previous]!);
						from[param] = previous;
					}
					if (!params[previous]!.skippable) break;
				}
			}
			ways = next;
			back.push(from);
		}
		for (let last = count - 1; last < params.length; last += 1) {
			if (!ways[last] || (!open && !params.slice(last + 1).every((param) => param.skippable))) continue;
			if (ways[last]! > 1) return "several";
			const places = [last];
			for (let argument = count - 1; argument > 0; argument -= 1) places.unshift(back[argument]![places[0]!]!);
			return places.map((param, argument) => param - (argument ? places[argument - 1]! + 1 : 0));
		}
		return "none";
	}

	/** Offsets and texts to insert, for all calls of a program. */
	function repair(source: string, statements: Statement[], cutCall: Node | undefined): [number, number][] {
		const named = new Map(statements.map((statement) => [statement.name, statement]));
		const printed = new Map<string, string | undefined>();
		const insertions: [number, number][] = [];

		function print(node: ASTNode, seen: Set<string>): string | undefined {
			switch (node.k) {
				case "Str":
					return JSON.stringify(node.v);
				case "Num":
				case "Bool":
					return String(node.v);
				case "Null":
					return "null";
				case "Arr":
					return `[${node.els.flatMap((element) => print(element, seen) ?? []).join(", ")}]`;
				case "Obj":
					return `{${node.entries.map(([key, value]) => `${JSON.stringify(key)}: ${print(value, seen) ?? "null"}`).join(", ")}}`;
				case "Comp":
					return node.fn || node.name === "Action" ? RUNTIME : stub;
				case "Ref":
					return printName(node.n, seen);
				default:
					return RUNTIME;
			}
		}

		/** What a name points to, or undefined while nothing defines it. */
		function printName(name: string, seen: Set<string>): string | undefined {
			const statement = named.get(name);
			if (!statement || seen.has(name)) return undefined;
			if (printed.has(name)) return printed.get(name);
			const { start, end } = statement.expression;
			const node = parseSource(source.slice(start, end));
			let text: string | undefined;
			if (node?.k === "Comp" && (node.name === "Query" || node.name === "Mutation")) text = RUNTIME;
			else if (node) text = print(node, new Set(seen).add(name));
			printed.set(name, text);
			return text;
		}

		function visit(call: Node) {
			const component = components.get(call.name!);
			const open = call.end === undefined || call === cutCall;
			if (!component) return;
			const values: { item: Item; node: ASTNode; text: string; open: boolean }[] = [];
			for (const [index, item] of call.items.entries()) {
				const raw = source.slice(item.start, item.end);
				const streaming = !item.complete && call.end === undefined && index === call.items.length - 1;
				const node = parseSource(raw);
				// A half name or number can still become something else.
				if (streaming && !item.node && !raw.startsWith('"')) continue;
				if (!node) return;
				const text = streaming ? raw : print(node, new Set());
				if (text === undefined) return;
				values.push({ item, node, text, open: streaming });
			}
			const { params } = component;
			const count = values.length;
			if (!count || count > params.length) return;
			const asked = (argument: number, param: number) =>
				ask(call.name!, param, values[argument]!.text, values[argument]!.open);
			const faulty =
				values.some((_, argument) => !asked(argument, argument)) ||
				(!open && !params.slice(count).every((param) => param.skippable));
			if (!faulty) return;
			const fit = (maybe: boolean) => (argument: number, param: number) => {
				if (!asked(argument, param)) return false;
				if (param === argument) return true;
				const moved = movedFit(params[param]!.schema, values[argument]!.node);
				return moved === "maybe" ? maybe : moved;
			};
			const sure = place(params, count, open, fit(false));
			const possible = place(params, count, open, fit(true));
			if (typeof sure === "string" || String(sure) !== String(possible)) return;
			for (const [argument, nulls] of sure.entries()) {
				if (nulls) insertions.push([values[argument]!.item.start, nulls]);
			}
		}

		function walk(nodes: Node[]) {
			for (const node of nodes) {
				for (const item of node.items) walk(item.nodes);
				if (node.kind === "call") visit(node);
			}
		}

		for (const statement of statements) walk(statement.expression.nodes);
		return insertions.sort((left, right) => left[0] - right[0]);
	}

	/** The unfinished last statement cut back to its complete parts, or nothing when no part can show yet. */
	function cut(program: string, statement: Statement): string {
		const { node } = statement.expression;
		if (!node || (node.kind !== "call" && node.kind !== "list")) return "";
		// The last item can still grow, except a closed one and the words that cannot become longer.
		const whole = (item: Item) => item.complete || /^(?:null|true|false)$/.test(program.slice(item.start, item.end));
		const complete = (items: Item[]) => items.filter((item, index) => index < items.length - 1 || whole(item));
		/** A list grows by whole items. */
		const list = (value: Node) => {
			const items = complete(value.items);
			return items.length ? `${program.slice(value.open, items.at(-1)!.end)}]` : "";
		};
		const head = program.slice(statement.start, node.open);
		if (node.kind === "list") {
			const items = list(node);
			return items ? head + items : "";
		}
		if (components.get(node.name!)?.control) return "";
		const items = complete(node.items);
		const parts = items.length ? [program.slice(items[0]!.start, items.at(-1)!.end)] : [];
		const last = node.items.at(-1);
		if (last && !items.includes(last) && last.node?.kind === "list") {
			const open = list(last.node);
			if (open) parts.push(open);
			// Without it, a call with no argument could mean "everything", as for the places of a map.
			else if (!parts.length) parts.push("[]");
		}
		// A call with no parts yet stays, so that a component that keeps its last good state is not removed.
		return `${head}(${parts.join(", ")})`;
	}

	function prepare(text: string, { streaming = false }: PrepareOptions = {}): string {
		let program = text;
		let source = blankComments(program);
		let statements = readStatements(source);
		let cutCall: Node | undefined;
		const last = statements.at(-1);
		if (streaming && last && !last.terminated && !last.expression.complete) {
			const kept = cut(program, last);
			program = program.slice(0, last.start) + kept;
			source = blankComments(program);
			statements = readStatements(source);
			if (kept) cutCall = statements.at(-1)?.expression.node;
		}
		let repaired = "";
		let copied = 0;
		for (const [offset, nulls] of repair(source, statements, cutCall)) {
			repaired += program.slice(copied, offset) + "null, ".repeat(nulls);
			copied = offset;
		}
		return repaired + program.slice(copied);
	}

	return { prepare, stats };
}

const preparers = new WeakMap<LibraryJSONSchema, ReturnType<typeof createPreparer>>();

export function preparer(schema: LibraryJSONSchema) {
	let found = preparers.get(schema);
	if (!found) {
		found = createPreparer(schema);
		preparers.set(schema, found);
	}
	return found;
}

/** The same program, ready for the parser. It depends only on its arguments. */
export function prepareProgram(text: string, schema: LibraryJSONSchema, options?: PrepareOptions): string {
	return preparer(schema).prepare(text, options);
}
