// The text step before the parser: it cuts an unfinished program to its complete parts, and it reads a call with
// skipped optional arguments in the one way that fits.
// It never changes a value or an order. The parser says that a call is at fault, and a value moves to another
// argument only when the schema of that argument proves that it fits. A wrong repair is worse than none.

import { type ASTNode, createStreamingParser, type LibraryJSONSchema, walkAST } from "@openuidev/lang-core";
import { inspect } from "./program-faults.js";
import { blankComments, type Item, type Node, readStatements, type Statement } from "./program-text.js";

export type PrepareOptions = { streaming?: boolean };

type Schema = { [key: string]: unknown };
type Param = { name: string; schema: Schema; list: boolean; skippable: boolean };
type Component = { params: Param[]; control: boolean };

const CACHE_LIMIT = 4000;
/** The longest argument, with its names written out, that the repair reads. Names that repeat grow without bound. */
const VALUE_LIMIT = 5000;
/** A value that is only known when the program runs. The parser does not check it. */
const RUNTIME = "$__runtime";
const UNKNOWN: ASTNode = { k: "StateRef", n: RUNTIME };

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
				list: options(property).some((option) => option["type"] === "array"),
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

/** The types of a slot, with nested unions flattened. */
function options(schema: Schema): Schema[] {
	const union = (schema["anyOf"] ?? schema["oneOf"]) as Schema[] | undefined;
	return union ? union.flatMap(options) : [schema];
}

/** True only when the value certainly has the type of the schema. */
function proves(value: ASTNode, schema: Schema, possible = false): boolean {
	if (!possible && ("pattern" in schema || "format" in schema || "multipleOf" in schema)) return false;
	if (
		value.k === "Str" &&
		(value.v.length < Number(schema["minLength"] ?? 0) || value.v.length > Number(schema["maxLength"] ?? Infinity))
	)
		return false;
	if (
		value.k === "Num" &&
		(value.v < Number(schema["minimum"] ?? -Infinity) ||
			value.v > Number(schema["maximum"] ?? Infinity) ||
			value.v <= Number(schema["exclusiveMinimum"] ?? -Infinity) ||
			value.v >= Number(schema["exclusiveMaximum"] ?? Infinity))
	)
		return false;
	const union = (schema["anyOf"] ?? schema["oneOf"]) as Schema[] | undefined;
	if (union) return union.some((option) => proves(value, option, possible));
	if (typeof schema["$ref"] === "string") return value.k === "Comp" && schema["$ref"].endsWith(`/${value.name}`);
	const literals = "const" in schema ? [schema["const"]] : (schema["enum"] as unknown[] | undefined);
	if (literals) return (value.k === "Str" || value.k === "Num" || value.k === "Bool") && literals.includes(value.v);
	switch (schema["type"]) {
		case undefined:
			return true;
		case "null":
			return value.k === "Null";
		case "string":
			return value.k === "Str";
		case "number":
			return value.k === "Num";
		case "integer":
			return value.k === "Num" && Number.isInteger(value.v);
		case "boolean":
			return value.k === "Bool";
		case "array": {
			if (value.k !== "Arr") return false;
			const { length } = value.els;
			if (length < Number(schema["minItems"] ?? 0) || length > Number(schema["maxItems"] ?? length)) return false;
			const prefix = (schema["prefixItems"] ?? []) as Schema[];
			return value.els.every((element, index) => {
				const slot = prefix[index] ?? (schema["items"] as Schema | false | undefined);
				return slot === undefined || (slot !== false && proves(element, slot, possible));
			});
		}
		case "object": {
			if (value.k !== "Obj") return false;
			const properties = (schema["properties"] ?? {}) as Record<string, Schema>;
			const others = schema["additionalProperties"] as Schema | boolean | undefined;
			const keys = new Set(value.entries.map(([key]) => key));
			return (
				((schema["required"] ?? []) as string[]).every((key) => keys.has(key)) &&
				value.entries.every(([key, entry]) => {
					const slot = properties[key] ?? others;
					return typeof slot === "object" ? proves(entry, slot, possible) : slot !== false;
				})
			);
		}
		default:
			return false;
	}
}

/**
 * Whether a value can move to an argument. When a free text is one of several types of the argument, a moved text
 * fits only "maybe": it says nothing about what the text means.
 */
function movedFit(schema: Schema, value: ASTNode): boolean | "maybe" {
	if (!proves(value, schema)) return proves(value, schema, true) ? "maybe" : false;
	const typed = options(schema).filter((option) => option["type"] !== "null");
	const freeText = (option: Schema) => option["type"] === "string" && !option["enum"] && !("const" in option);
	return typed.length > 1 && typed.filter((option) => proves(value, option)).every(freeText) ? "maybe" : true;
}

function createPreparer(schema: LibraryJSONSchema) {
	const components = readComponents(schema);
	const stub = stubCall(components);
	const parser = createStreamingParser(schema);
	const answers = new Map<string, boolean>();
	/** For tests: the questions to the parser, and the characters of the values that were written out. */
	const stats = { questions: 0, work: 0, resolved: 0 };

	/** Asks the parser whether a value fits one argument. */
	function ask(component: string, index: number, value: string): boolean {
		const key = `${component}\n${index}\n${value}`;
		let answer = answers.get(key);
		if (answer === undefined) {
			const path = `/${components.get(component)!.params[index]!.name}`;
			stats.questions += 1;
			const { errors } = parser.set(`root = ${component}(${"null, ".repeat(index)}${value})`, true).meta;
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
		/** The call can still get arguments, so a required one can be missing. */
		open: boolean,
		fit: (argument: number, param: number) => boolean,
		isNull: (argument: number) => boolean,
	): number[] | "none" | "several" {
		let ways: number[] = [];
		const back: number[][] = [];
		for (let argument = 0; argument < count; argument += 1) {
			const next: number[] = params.map(() => 0);
			const from: number[] = [];
			// A null that is inserted before an explicit null gives the same call as one after it. Count only the second.
			const gap = !isNull(argument);
			for (let param = argument; param < params.length; param += 1) {
				if (!fit(argument, param)) continue;
				if (argument === 0) {
					next[param] = (gap || !param) && params.slice(0, param).every((skipped) => skipped.skippable) ? 1 : 0;
					continue;
				}
				for (let previous = param - 1; previous >= argument - 1; previous -= 1) {
					if (ways[previous] && (gap || previous === param - 1)) {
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

	function repair(statements: Statement[], cutCall: Node | undefined, streaming: boolean) {
		const named = new Map(statements.map((statement) => [statement.name, statement]));
		const resolvedNames = new Map<string, ASTNode | undefined>();
		const written = new Map<ASTNode, string | undefined>();
		const edits: [start: number, end: number, text: string][] = [];

		/** The node with its names replaced by what they point to. The nodes of a name are shared, not copied. */
		function resolve(node: ASTNode): ASTNode | undefined {
			switch (node.k) {
				case "Str":
				case "Num":
				case "Bool":
				case "Null":
					return node;
				case "Arr":
					return { k: "Arr", els: node.els.map((element) => resolve(element) ?? UNKNOWN) };
				case "Obj":
					return {
						k: "Obj",
						entries: node.entries.map(([key, value]) => [key, resolve(value) ?? UNKNOWN]),
					};
				case "Comp":
					return node.fn || ["Action", "Query", "Mutation"].includes(node.name) ? UNKNOWN : node;
				case "Ref":
					return resolveName(node.n);
				default:
					return UNKNOWN;
			}
		}

		/** What a name points to, or undefined while nothing defines it. */
		function resolveName(name: string): ASTNode | undefined {
			if (resolvedNames.has(name)) return resolvedNames.get(name);
			resolvedNames.set(name, undefined);
			stats.resolved += 1;
			const node = named.get(name)?.ast;
			const resolved = node && resolve(node);
			resolvedNames.set(name, resolved);
			return resolved;
		}

		/** The text of a resolved node for a question to the parser, or undefined when it is too long. */
		function write(node: ASTNode): string | undefined {
			if (written.has(node)) return written.get(node);
			let length = 0;
			const inner = (child: ASTNode) => {
				const text = length > VALUE_LIMIT ? undefined : write(child);
				length += text?.length ?? VALUE_LIMIT + 1;
				return text;
			};
			let text: string;
			if (node.k === "Str") text = JSON.stringify(node.v);
			else if (node.k === "Num" || node.k === "Bool") text = String(node.v);
			else if (node.k === "Null") text = "null";
			else if (node.k === "Arr") text = `[${node.els.map(inner).join(", ")}]`;
			else if (node.k === "Obj") {
				text = `{${node.entries.map(([key, value]) => `${JSON.stringify(key)}: ${inner(value)}`).join(", ")}}`;
			} else text = node.k === "Comp" ? stub : RUNTIME;
			const whole = length > VALUE_LIMIT || text.length > VALUE_LIMIT ? undefined : text;
			stats.work += whole?.length ?? 0;
			written.set(node, whole);
			return whole;
		}

		function visit(call: Node, args: ASTNode[]) {
			const component = components.get(call.name!);
			if (!component) return;
			const values: { item: Item; node: ASTNode; text: string }[] = [];
			for (const [index, item] of call.items.entries()) {
				const arg = args[index]!;
				const node = resolve(arg);
				if (!node) {
					const first = component.params[0];
					if (streaming && index === 0 && arg.k === "Ref" && first?.skippable && first.list) {
						edits.push([item.start, item.end, "[]"]);
					}
					return;
				}
				const text = write(node);
				if (text === undefined) return;
				values.push({ item, node, text });
			}
			const { params } = component;
			const count = values.length;
			if (!count || count > params.length) return;
			const open = call.end === undefined || call === cutCall;
			const asked = (argument: number, param: number) => ask(call.name!, param, values[argument]!.text);
			const faulty =
				values.some((_, argument) => !asked(argument, argument)) ||
				(!open && !params.slice(count).every((param) => param.skippable));
			if (!faulty) return;
			const fit = (maybe: boolean) => (argument: number, param: number) => {
				if (!asked(argument, param)) return false;
				if (param === argument) return true;
				const slot = params[param]!;
				const value = values[argument]!.node;
				if (value.k === "Null" && slot.skippable) return true;
				const moved = movedFit(slot.schema, value);
				return moved === "maybe" ? maybe : moved;
			};
			const isNull = (argument: number) => values[argument]!.node.k === "Null";
			const sure = place(params, count, open, fit(false), isNull);
			const possible = place(params, count, open, fit(true), isNull);
			if (typeof sure === "string" || String(sure) !== String(possible)) return;
			for (let argument = sure.length - 1; argument >= 0; argument--) {
				const nulls = sure[argument]!;
				if (!nulls) continue;
				const offset = values[argument]!.item.start;
				edits.push([offset, offset, "null, ".repeat(nulls)]);
				args.splice(argument, 0, ...Array<ASTNode>(nulls).fill({ k: "Null" }));
			}
		}

		function collect(nodes: Node[], calls: Node[]) {
			for (const node of nodes) {
				if (node.kind === "call") calls.push(node);
				for (const item of node.items) collect(item.nodes, calls);
			}
		}

		for (const { expression, ast } of statements) {
			if (!ast) continue;
			const calls: Node[] = [];
			collect(expression.nodes, calls);
			let index = 0;
			walkAST(ast, (node) => {
				if (node.k !== "Comp") return;
				const call = calls[index++];
				if (call?.name === node.name && call.items.length === node.args.length) visit(call, node.args);
			});
		}
		return edits.sort((left, right) => left[0] - right[0]);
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
		const component = components.get(node.name!);
		if (component?.control) return "";
		const items = complete(node.items);
		const parts = items.length ? [program.slice(items[0]!.start, items.at(-1)!.end)] : [];
		const last = node.items.at(-1);
		if (last && !items.includes(last) && last.node?.kind === "list") {
			const open = list(last.node);
			if (open) parts.push(open);
		}
		if (!parts.length && component?.params[0]?.list) parts.push("[]");
		// A call with no parts yet stays, so that a component that keeps its last good state is not removed.
		return `${head}(${parts.join(", ")})`;
	}

	function read(text: string, { streaming = false }: PrepareOptions = {}) {
		let program = text;
		let source = blankComments(program);
		const scanned = readStatements(source);
		let { statements } = scanned;
		let cutCall: Node | undefined;
		const last = statements.at(-1);
		// An open bracket or quote at the end means that the program stopped early.
		const open =
			!!last &&
			(last.expression.nodes.some((node) => node.end === undefined) ||
				(!last.expression.complete && /^["']/.test(source.slice(last.expression.start))));
		if (last && streaming && (open || (!last.terminated && !last.expression.complete))) {
			const kept = cut(program, last);
			program = program.slice(0, last.start) + kept;
			source = blankComments(program);
			statements = readStatements(source).statements;
			if (kept) cutCall = statements.at(-1)?.expression.node;
		}
		let repaired = "";
		let copied = 0;
		for (const [start, end, replacement] of repair(statements, cutCall, streaming)) {
			repaired += program.slice(copied, start) + replacement;
			copied = end;
		}
		const prepared = repaired + program.slice(copied);
		if (streaming) return { program: prepared, damaged: false, undefinedNames: [], root: null };
		const { root, meta } = parser.set(prepared, true);
		const { lost, undefinedNames } = inspect(statements, (name) =>
			(components.get(name)?.params ?? []).map((param) => !param.skippable && param.list),
		);
		return {
			program: prepared,
			damaged:
				scanned.damaged || lost || open || meta.incomplete || meta.unresolved.length > 0 || meta.errors.length > 0,
			undefinedNames,
			root,
		};
	}

	const prepare = (text: string, options?: PrepareOptions) => read(text, options).program;

	return { read, prepare, stats };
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
