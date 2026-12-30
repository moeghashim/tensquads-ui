import {
	action,
	createLibrary,
	createParser,
	defineAction,
	defineComponent,
	defineFunction,
	type ElementNode,
	isElementNode,
	markReactive,
	steps,
} from "@openuidev/lang-core";
import { render } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod/v4";
import { createTensquadsLibrary } from "../library.js";
import { TensquadsRenderer } from "../TensquadsRenderer.js";
import { buildSystemPrompt } from "./index.js";
import { CHAT_GROUPS } from "./prompt.js";
import { createServerLibrary, getServerComponentSpecs } from "./registry.js";

const locales = ["en", "ar"] as const;
const modes = ["chat", "ui"] as const;
const specs = new Map(getServerComponentSpecs().map((spec) => [spec.name, spec]));
const chatNames = CHAT_GROUPS.flatMap(([, members]) => members.map(([name]) => name));

/** Component lines of the prompt as [name, signature]. */
function signatures(prompt: string): [string, string][] {
	return [...prompt.matchAll(/^([A-Z]\w*)\((.*)\)(?: — .*)?$/gm)].map((match) => [match[1] ?? "", match[2] ?? ""]);
}

function programs(prompt: string, mode: "chat" | "ui"): string[] {
	const section = prompt.split("\n## Examples\n")[1];
	if (section === undefined) return [];
	return section.split(/\n\n(?=[^\n]+:\n)/).map((example) => {
		const body = example.slice(example.indexOf("\n") + 1);
		if (mode === "ui") return body;
		const block = body.match(/^```openui\n([\s\S]*)\n```$/);
		expect(block, example).not.toBeNull();
		return block![1]!;
	});
}

function elements(value: unknown): ElementNode[] {
	if (Array.isArray(value)) return value.flatMap(elements);
	if (isElementNode(value)) return [value, ...elements(Object.values(value.props))];
	if (value && typeof value === "object") return elements(Object.values(value));
	return [];
}

function createCustomLibrary() {
	return createLibrary({
		root: "Dashboard",
		componentGroups: [
			{ name: "Sales", components: ["Price", "Price"] },
			{ name: "Summary", components: ["Price", "Dashboard"] },
		],
		components: [
			defineComponent({ name: "Dashboard", description: "A dashboard.", props: z.object({}), component: null }),
			defineComponent({
				name: "Price",
				description: "A price or a range of prices.",
				props: z.object({
					label: z.string(),
					span: z.union([z.tuple([z.number(), z.number()]), z.string()]).optional(),
				}),
				component: null,
			}),
		],
	});
}

describe("the component list", () => {
	it.each(locales)("lists each component one time and no JSON schema (%s)", (locale) => {
		for (const mode of modes) {
			const prompt = buildSystemPrompt({ locale, mode });
			const names = signatures(prompt).map(([name]) => name);
			expect(new Set(names).size).toBe(names.length);
			expect(prompt).not.toContain("Props schema");
			expect(prompt).not.toContain('"$schema"');
		}
	});

	it("uses the chat set in chat mode and every component in ui mode", () => {
		const chat = signatures(buildSystemPrompt({ locale: "en", mode: "chat" })).map(([name]) => name);
		const ui = signatures(buildSystemPrompt({ locale: "en" })).map(([name]) => name);
		expect(chat).toEqual(chatNames);
		expect(chat).toHaveLength(31);
		expect(chat).toContain("LiveRuns");
		expect(chat).not.toContain("TaskQueue");
		expect([...ui].sort()).toEqual([...specs.keys()].sort());
		expect(
			signatures(buildSystemPrompt({ locale: "en", mode: "chat", components: "all" })).map(([name]) => name),
		).toEqual(ui);
		expect(signatures(buildSystemPrompt({ locale: "en", components: "chat" })).map(([name]) => name)).toEqual(chat);
	});

	it.each(chatNames)("names no component outside a list of %s", (name) => {
		const prompt = buildSystemPrompt({ locale: "en", mode: "chat", components: [name] });
		const part = (title: string) => prompt.split(`\n## ${title}\n`)[1]?.split("\n## ")[0] ?? "";
		const advice = `${part("Reply format")}\n${part("Choose")}\n${part("Rules")}`;
		for (const other of specs.keys()) {
			if (other !== name) expect(advice, other).not.toMatch(new RegExp(`\\b${other}\\b`));
		}
	});

	it("emits recursive children as references to their registered component", () => {
		const props = z.object({
			label: z.string(),
			get children(): z.ZodArray<typeof props> {
				return z.array(props);
			},
		});
		const library = createLibrary({
			components: [defineComponent({ name: "Tree", description: "A tree.", props, component: null })],
		});
		expect(signatures(buildSystemPrompt({ locale: "en", library }))).toEqual([
			["Tree", "label: string, children: Tree[]"],
		]);
	});

	it.each([
		["Squad", "A team."],
		["Team", "A Squad of people."],
	])("does not define an agent enum for a custom %s label", (name, description) => {
		const library = createLibrary({
			components: [defineComponent({ name, description, props: z.object({ label: z.string() }), component: null })],
		});
		const prompt = buildSystemPrompt({ locale: "en", mode: "chat", library });
		expect(signatures(prompt)).toEqual([[name, "label: string"]]);
		expect(prompt).not.toContain("Squad is one of:");
	});

	it("shortens a reused BarChart signature without replacing the library description or notes", () => {
		const { props } = specs.get("BarChart")!;
		const library = createLibrary({
			components: [defineComponent({ name: "BarChart", description: "Weekly demand.", props, component: null })],
			componentGroups: [{ name: "Demand", components: ["BarChart"], notes: ["Use complete weeks."] }],
		});
		const prompt = buildSystemPrompt({ locale: "en", mode: "chat", components: ["BarChart"], library });
		expect(prompt).toContain("label?: string) — Weekly demand.\nUse complete weeks.");
	});

	it("distinguishes callable functions from ordered button steps in the emitted prompt", () => {
		const total = defineFunction({
			name: "PriceTotal",
			description: "Double the price.",
			params: z.object({ price: z.number() }),
			returns: z.number(),
			fn: ({ price }) => price * 2,
		});
		const save = defineAction({ name: "Save", description: "Save the order.", params: z.object({ id: z.string() }) });
		const button = defineComponent({
			name: "Order",
			description: "Order total.",
			component: null,
			props: z.object({ total: z.number(), submit: action() }),
		});
		const library = createLibrary({ components: [button], functions: [total], actions: [save] });
		const prompt = buildSystemPrompt({ locale: "en", library });
		const [functions, actions] = prompt.split("## Action — Button Behavior");
		expect(functions).toContain("## Built-in Functions");
		expect(functions).toContain("@PriceTotal(price: number) → number — Double the price.");
		expect(actions).toContain("- @Save(id: string) — Save the order.");
		const parser = createParser(library.toJSONSchema());
		for (const step of ['@Save("42")', 'Action([@Save("42"), @ToAssistant("Done")])']) {
			const parsed = parser.parse(`root = Order(@PriceTotal(5), ${step})`);
			expect(parsed.meta.errors).toEqual([]);
			expect(parsed.meta.unresolved).toEqual([]);
			expect(parsed.root?.typeName).toBe("Order");
		}
		const price = defineComponent({
			name: "Price",
			description: "Price.",
			component: null,
			props: z.object({ value: z.number() }),
		});
		const functionsOnly = createLibrary({ components: [price, button], functions: [total] });
		const selected = buildSystemPrompt({ locale: "en", library: functionsOnly, components: ["Price"] });
		expect(selected).toContain("@PriceTotal(");
		expect(selected).not.toContain("## Action");
	});

	it("explains restricted steps and two-way bindings for selected custom props", () => {
		const label = z.string();
		markReactive(label);
		const library = createLibrary({
			components: [
				defineComponent({
					name: "Link",
					description: "A link.",
					component: null,
					props: z.object({ label, visit: steps.OpenUrl.ref }),
				}),
			],
		});
		const prompt = buildSystemPrompt({ locale: "en", mode: "chat", library });
		expect(prompt).toContain("label: $binding<string>");
		expect(prompt).toContain("two-way binding");
		expect(prompt).toContain("visit: @OpenUrl");
		expect(prompt).toContain("accept only the steps listed");
	});

	it("omits built-in advice for unrelated components with the same names", () => {
		const custom = ["StatTile", "Card", "ApprovalCard", "Form", "DataTable", "Select"].map((name) =>
			defineComponent({ name, description: "Ours.", props: z.object({ text: z.string() }), component: null }),
		);
		const prompt = buildSystemPrompt({
			locale: "en",
			mode: "chat",
			library: createLibrary({ components: custom }),
		});
		expect(prompt).not.toContain("## Choose");
		expect(prompt).not.toContain("use DataTable");
		expect(prompt).not.toContain("approvalId");
		expect(prompt).not.toContain("Card in a Card");

		for (const name of ["Card", "Form"]) {
			const { description, props } = specs.get(name)!;
			const components = [
				...custom.filter((component) => component.name !== name),
				defineComponent({ name, description, props, component: null }),
			];
			const mixed = buildSystemPrompt({ locale: "en", mode: "chat", library: createLibrary({ components }) });
			expect(mixed).not.toContain("## Choose");
			expect(mixed).not.toContain("Form in a Card");
		}
	});

	it("tells the model to copy approval ids from the data", () => {
		const prompt = buildSystemPrompt({ locale: "en", mode: "chat" });
		expect(prompt).toContain("Copy approvalId and contentHash from the data without change.");
		expect(prompt).toContain("Only when the data has neither");
	});

	it("lists only the named components and their examples", () => {
		const prompt = buildSystemPrompt({ locale: "en", mode: "chat", components: ["StatTile", "Card", "Badge"] });
		expect(signatures(prompt).map(([name]) => name)).toEqual(["StatTile", "Card", "Badge"]);
		expect(programs(prompt, "chat")).toHaveLength(1);
		expect(prompt).not.toContain("BarChart");
		expect(prompt).not.toContain("ApprovalCard");
	});

	it("rejects an unknown name and says which names exist", () => {
		expect(() => buildSystemPrompt({ locale: "en", components: ["Statile"] })).toThrow(
			/Unknown component "Statile".*StatTile/s,
		);
	});

	it.each(["all", "chat"] as const)("never says any except for child components (%s)", (components) => {
		for (const [name, signature] of signatures(buildSystemPrompt({ locale: "en", components }))) {
			expect(signature.replaceAll(/children\??: any\[\]/g, ""), name).not.toMatch(/\bany\b/);
		}
	});

	it.each(locales)("describes the three label and value pairs in the WorkflowCard fixtures (%s)", (locale) => {
		const stat = "{label: string, value: string}";
		for (const mode of modes) {
			const catalogue = new Map(signatures(buildSystemPrompt({ locale, mode, components: "all" })));
			expect(catalogue.get("WorkflowCard")).toContain(`stats: [${stat}, ${stat}, ${stat}]`);
		}
	});

	it("keeps optional fields in nested tuple objects", () => {
		const props = z.object({
			point: z.tuple([z.object({ label: z.string(), extra: z.object({ count: z.number() }).optional() })]),
		});
		const library = createLibrary({
			components: [defineComponent({ name: "Point", description: "A point.", props, component: null })],
		});
		expect(signatures(buildSystemPrompt({ locale: "en", library }))).toEqual([
			["Point", "point: [{label: string, extra?: {count: number}}]"],
		]);
	});

	it("uses the bare value type only for arbitrary Button and Form action parameters", () => {
		const catalogue = signatures(buildSystemPrompt({ locale: "en", mode: "ui" }));
		expect(catalogue).toHaveLength(specs.size);
		for (const [name, signature] of catalogue) {
			const typed =
				name === "Button" || name === "Form" ? signature.replace("params?: {key: value}", "") : signature;
			expect(typed, name).not.toMatch(/\bvalue\b(?!\??:|")/);
		}
	});

	it("types a pair of numbers, names the squad once and keeps limits in the text", () => {
		const prompt = buildSystemPrompt({ locale: "en", mode: "chat" });
		expect(prompt).toContain("highlight?: [number, number]");
		expect(prompt).toContain("squadmate?: Squad");
		expect(prompt.match(/"petra" \| "pisa"/g) ?? []).toHaveLength(0);
		expect(prompt.match(/"petra" "pisa"/g)).toHaveLength(1);
		expect(prompt).toContain("2 to 6 distinct options");
		expect(prompt).toContain("YYYY-MM-DD");
	});

	it.each(locales)("emits schema fields in order and omits only an optional suffix (%s)", (locale) => {
		for (const options of [
			{ mode: "chat" },
			{ mode: "chat", components: chatNames },
			{ mode: "ui", components: "chat" },
		] as const) {
			const emitted = signatures(buildSystemPrompt({ locale, ...options }));
			expect(emitted.map(([name]) => name)).toEqual(chatNames);
			for (const [name, signature] of emitted) {
				const entries = Object.entries(specs.get(name)!.props.shape) as [string, z.ZodType][];
				const fields: string[] = [];
				let depth = 0;
				for (const [token, key] of signature.matchAll(/[{}]|(\w+)\??:/g)) {
					if (token === "{") depth++;
					else if (token === "}") depth--;
					else if (depth === 0 && key) fields.push(key);
				}
				expect(fields, name).toEqual(entries.slice(0, fields.length).map(([key]) => key));
				for (const [key, schema] of entries.slice(fields.length)) {
					expect(schema.safeParse(undefined).success, `${name}.${key}`).toBe(true);
				}
			}
		}
	});

	it("lists each custom component once in its first group", () => {
		const prompt = buildSystemPrompt({ locale: "en", mode: "chat", library: createCustomLibrary() });
		expect(signatures(prompt).map(([name]) => name)).toEqual(["Price", "Dashboard"]);
		expect(prompt).toContain("### Sales\nPrice(");
		expect(prompt).toContain("### Summary\nDashboard(");
		expect(programs(prompt, "chat")).toEqual([]);
		expect(prompt).toContain("span?: [number, number] | string");
	});

	it.each(locales)("keeps only examples rooted at the required Card (%s)", (locale) => {
		const library = createLibrary({
			root: "Card",
			components: getServerComponentSpecs()
				.filter(({ name }) => ["Card", "StatTile", "BarChart"].includes(name))
				.map(({ name, description, props }) => defineComponent({ name, description, props, component: null })),
		});
		const parser = createParser(library.toJSONSchema());
		for (const mode of modes) {
			const examples = programs(buildSystemPrompt({ locale, mode, library }), mode);
			expect(examples).toHaveLength(1);
			const parsed = parser.parse(examples[0]!);
			expect(parsed.meta.errors).toEqual([]);
			expect(parsed.root?.typeName).toBe("Card");
		}
	});

	it.each(modes)("requires the custom library root in %s selections", (mode) => {
		const library = createCustomLibrary();
		const options = { locale: "en" as const, mode, library };
		expect(() => buildSystemPrompt({ ...options, components: ["Price"] })).toThrow(/Add .*Dashboard/);
		const prompt = buildSystemPrompt({ ...options, components: ["Dashboard"] });
		expect(signatures(prompt).map(([name]) => name)).toEqual(["Dashboard"]);
	});
});

describe("the prompt text", () => {
	it.each(locales)("does not call a chat reply code, and names no Example component (%s)", (locale) => {
		expect(buildSystemPrompt({ locale, mode: "chat" })).not.toMatch(/Return only|entire (response|output)/i);
		expect(buildSystemPrompt({ locale, mode: "ui" })).not.toMatch(/\bExample\(/);
	});

	it.each(locales)("tells the model how to answer (%s)", (locale) => {
		const prompt = buildSystemPrompt({ locale, mode: "chat" });
		for (const text of [
			"```openui",
			"write null",
			"Use each name that you define. Define each name that you use. Write the final values at once, never a placeholder.",
			"| The answer is | Use |",
			"Never make up a figure",
			"Card in a Card",
			"No Markdown tables",
		])
			expect(prompt).toContain(text);
		expect(prompt).toContain(locale === "ar" ? "Arabic-Indic digits" : '"SAR 40,310"');
		if (locale === "ar") expect(prompt).toContain("plain digits");
	});

	it.each([
		["en", "Wed"],
		["ar", "الأربعاء"],
	] as const)("highlights the bar that a reply talks about, by its label (%s)", (locale, day) => {
		const prompt = buildSystemPrompt({ locale, mode: "chat" });
		expect(prompt).toContain(`null, "${day}", "`);
		expect(prompt).toContain("| BarChart. Name the bar that your text is about in `highlight` |");
		expect(prompt).toContain("highlight?: [number, number] | number | string");
		expect(prompt).toContain("highlightLabel is a word such as You or Best, not the name of the row");
	});

	it.each(locales)("asks for the line chart below the tiles with the totals (%s)", (locale) => {
		for (const mode of modes) {
			expect(buildSystemPrompt({ locale, mode }).split("\n")).toContain(
				"| More than about 14 points over time, or this period against the last | LineChart, below the tiles when you show totals. Always draw it when you have the daily or weekly values |",
			);
		}
	});

	it("names no tiles when the prompt has a LineChart and no StatTile", () => {
		const prompt = buildSystemPrompt({ locale: "en", mode: "chat", components: ["LineChart"] });
		expect(prompt.split("\n")).toContain(
			"| More than about 14 points over time, or this period against the last | LineChart. Always draw it when you have the daily or weekly values |",
		);
		expect(prompt).not.toMatch(/\btiles\b/);
	});

	it.each(locales)(
		"adds ReportCard to the chat prompt only when it is listed, in under 400 characters (%s)",
		(locale) => {
			const row = "| A full report of the host | One or two sentences, then ReportCard |";
			const without = buildSystemPrompt({ locale, mode: "chat", components: chatNames });
			const listed = buildSystemPrompt({ locale, mode: "chat", components: [...chatNames, "ReportCard"] });
			expect(buildSystemPrompt({ locale, mode: "chat" })).not.toContain("ReportCard");
			expect(without).not.toContain("ReportCard");
			expect(listed.split("\n")).toContain(row);
			expect(listed).toContain("ReportCard(reportId: string)");
			expect(listed.length - without.length).toBeLessThan(400);
		},
	);

	it.each(locales)('reads "chat" in a list as the chat set (%s)', (locale) => {
		for (const mode of modes) {
			const build = (components: "chat" | readonly string[]) => buildSystemPrompt({ locale, mode, components });
			expect(build(["chat"])).toBe(build("chat"));
			const added = build(["chat", "ReportCard"]);
			const row =
				mode === "ui"
					? "| A full report of the host | ReportCard |"
					: "| A full report of the host | One or two sentences, then ReportCard |";
			expect(added.split("\n").filter((line) => line.startsWith("| A full report of the host |"))).toEqual([row]);
			expect(build(["ReportCard", "BarChart", "chat", "chat", "ReportCard"])).toBe(added);
			expect(signatures(added).map(([name]) => name)).toEqual([...chatNames, "ReportCard"]);
			expect(added.replace(/^.*ReportCard.*\n/gm, "").replace("\n\n### More", "")).toBe(build("chat"));
		}
		expect(() => buildSystemPrompt({ locale, components: ["chat", "Nothing"] })).toThrow(
			'Unknown component "Nothing"',
		);
		expect(() => buildSystemPrompt({ locale, components: ["all"] })).toThrow('Unknown component "all"');
	});

	it.each(locales)("keeps the chat prompt at 14 KB or less (%s)", (locale) => {
		expect(new TextEncoder().encode(buildSystemPrompt({ locale, mode: "chat" })).length).toBeLessThanOrEqual(
			14 * 1024,
		);
	});

	it("keeps persona first and extra last", () => {
		const prompt = buildSystemPrompt({ locale: "en", mode: "chat", persona: "You are Petra.", extra: "Be brief." });
		expect(prompt.startsWith("You are Petra.\n\n")).toBe(true);
		expect(prompt.endsWith("\n\nBe brief.")).toBe(true);
	});

	it.each(modes.flatMap((mode) => locales.map((locale) => [mode, locale] as const)))(
		"has only valid examples in %s mode (%s)",
		(mode, locale) => {
			const prompt = buildSystemPrompt({ locale, mode });
			const listed = new Set(signatures(prompt).map(([name]) => name));
			const found = programs(prompt, mode);
			expect(found.length).toBeGreaterThanOrEqual(mode === "ui" ? 5 : 4);
			const parser = createParser(createServerLibrary(locale).toJSONSchema());
			for (const program of found) {
				const parsed = parser.parse(program);
				expect(parsed.meta.errors, program).toEqual([]);
				expect(parsed.meta.unresolved, program).toEqual([]);
				expect(parsed.meta.orphaned, program).toEqual([]);
				const used = elements(parsed.root);
				expect(used.length).toBeGreaterThan(0);
				for (const element of used) {
					expect(listed, element.typeName).toContain(element.typeName);
					const props = Object.fromEntries(Object.entries(element.props).filter(([, value]) => value !== null));
					const result = specs.get(element.typeName)?.props.safeParse(props);
					expect(result?.error, program).toBeUndefined();
				}
				const onError = vi.fn();
				const view = render(createElement(TensquadsRenderer, { stream: program, locale, onError }));
				expect(onError, program).toHaveBeenLastCalledWith([]);
				view.unmount();
			}
		},
	);

	it.each(locales)("builds the same prompt from the client library (%s)", (locale) => {
		for (const mode of modes) {
			expect(buildSystemPrompt({ locale, mode, library: createTensquadsLibrary(locale) })).toBe(
				buildSystemPrompt({ locale, mode }),
			);
		}
	});
});
