import { createParser } from "@openuidev/lang-core";
import { describe, expect, it } from "vitest";
import { multiline } from "../../test/program-layout.js";
import { createTensquadsLibrary } from "./library.js";
import { prepareProgram, preparer } from "./prepare-program.js";

const schema = createTensquadsLibrary("en").toJSONSchema();
function prepare(text: string, streaming = false, library = schema) {
	const output = prepareProgram(text, library, { streaming });
	const expanded = prepareProgram(multiline(text), library, { streaming });
	expect(expanded.replaceAll("\n\t", ""), text).toBe(output);
	return output;
}
const repair = (text: string) => prepare(text);
const stream = (text: string) => prepare(text, true);
const parse = (text: string) => createParser(schema).parse(text);
const stat = 'StatTile("Orders", "612")';

describe("skipped optional arguments", () => {
	it.each([
		['root = Card("Setup", [form])', 'root = Card("Setup", null, null, [form])'],
		[`root = Card("Setup", kids)\nkids = [${stat}]`, `root = Card("Setup", null, null, kids)\nkids = [${stat}]`],
		['root = Card("Setup", [form], "Later")', 'root = Card("Setup", null, null, [form], "Later")'],
		['root = Card("a", null, null, [Card("b", [x])])', 'root = Card("a", null, null, [Card("b", null, null, [x])])'],
		[
			'root = Card("عنوان \\"مقتبس\\"، (أ)", [a, b], "تذييل, ]")',
			'root = Card("عنوان \\"مقتبس\\"، (أ)", null, null, [a, b], "تذييل, ]")',
		],
		['root = Card("Setup", // a note, (\n  [form])', 'root = Card("Setup", // a note, (\n  null, null, [form])'],
	])("reads %s", (input, output) => {
		expect(repair(input)).toBe(output);
	});

	it.each(["null", "footer"])("moves an explicit optional %s along with the children", (value) => {
		const rest = value === "footer" ? "\nfooter = null" : "";
		const args = `[form], ${value}, false, "default", "stat-grid")${rest}`;
		expect(repair(`root = Card("Setup", ${args}`)).toBe(`root = Card("Setup", null, null, ${args}`);
	});

	// A null that is inserted before an explicit null gives the same call as one after it: that is one way.
	it.each([
		[
			'root = Card("T", "S", null, [a], null, null, "stat-grid")',
			'root = Card("T", "S", null, [a], null, null, null, "stat-grid")',
		],
		[
			'root = Card("T", "S", nothing, [a], nothing, nothing, "stat-grid")\nnothing = null',
			'root = Card("T", "S", nothing, [a], nothing, nothing, null, "stat-grid")\nnothing = null',
		],
		// Two nulls too few, after a run of explicit ones.
		[
			'root = Card("T", "S", null, [a], null, "stat-grid")',
			'root = Card("T", "S", null, [a], null, null, null, "stat-grid")',
		],
		// Real replies of Claude Haiku.
		[
			'root = Card("This week", "Sidra Burgers, Riyadh · Sunday 27 December 2026", null, [sales, orders, reviews, busiest], null, null, "stat-grid")',
			'root = Card("This week", "Sidra Burgers, Riyadh · Sunday 27 December 2026", null, [sales, orders, reviews, busiest], null, null, null, "stat-grid")',
		],
		[
			'root = Card("أرقام الأسبوع", "من الاثنين إلى الأحد", null, [total, orders, reviews], null, null, "stat-grid")',
			'root = Card("أرقام الأسبوع", "من الاثنين إلى الأحد", null, [total, orders, reviews], null, null, null, "stat-grid")',
		],
	])("counts the places beside an explicit null once: %s", (input, output) => {
		expect(repair(input)).toBe(output);
	});

	it("leaves a call with an explicit null when two calls fit", () => {
		const text = { type: "string" };
		const properties = { flag: { type: "boolean" }, first: text, second: text, count: { type: "number" } };
		const widgets = { $defs: { Widget: { properties, required: [] } } };
		// The text fits two places before the number.
		const program = 'root = Widget(null, "a", 5)';
		expect(prepare(program, false, widgets)).toBe(program);
	});

	it("repairs two faults in one call", () => {
		const program = 'root = StageTrack([{id: "a", label: "A"}], "a", "Petra · Planning")';
		expect(repair(program)).toBe(program);
		const two = `root = Card("t", [${stat}], "foot")`;
		expect(parse(repair(two)).meta.errors).toEqual([]);
		const chart = 'root = BarChart([{label: "a", value: 1}], [4, 5], "Sales")';
		expect(repair(chart)).toBe('root = BarChart([{label: "a", value: 1}], null, [4, 5], "Sales")');
	});

	it.each([
		// A call without a fault.
		`root = Card("Setup", null, null, [${stat}])`,
		'root = Card("Setup", "Sub", "3", [a])',
		// A real wrong type: no position takes it.
		'root = Card("Setup", null, null, [a], 5)',
		'root = StatTile({a: 1}, "2")',
		'root = BarChart([{label: "a", value: "many"}])',
		// Too many arguments.
		'root = Badge("a", "success", "b", "c", "d", "e")',
		// A name that nothing defines yet.
		'root = Card("Setup", kids)',
		// Two ways fit: a chart label can be the highlight or the label.
		'root = BarChart([{label: "a", value: 1}], "Sales")',
		// Not a program.
		'Here\'s a list: Card("a", [b])',
		'root = @Each(items, "x", Card("a"))',
	])("leaves %s", (program) => {
		expect(repair(program)).toBe(program);
	});

	it("repairs the real reply that lost its form", () => {
		const program = `root = Card("Delivery setup", [form], "You can change any of these later")
form = Form("delivery", [who], "Send answers", {type: "delivery_setup"})
who = Radio("Who will deliver?", ["Our own drivers", "Delivery apps"], null, false, "who")`;
		const repaired = repair(program);
		expect(repaired.split("\n")[0]).toBe(
			'root = Card("Delivery setup", null, null, [form], "You can change any of these later")',
		);
		expect(parse(repaired).meta.errors).toEqual([]);
		expect(parse(program).meta.errors).not.toEqual([]);
	});

	it("keeps the faults that it cannot remove", () => {
		const program = 'root = Card("Setup", null, null, [a], 5)';
		expect(parse(repair(program)).meta.errors.length).toBeGreaterThan(0);
	});

	it("reads fenced programs", () => {
		expect(repair('```openui\nroot = Card("Setup", [a])\n```')).toBe(
			'```openui\nroot = Card("Setup", null, null, [a])\n```',
		);
	});
});

describe("a program that streams in", () => {
	it.each([
		['root = Card("Sal', "root = Card()"],
		['root = Card("Sales", "Last', 'root = Card("Sales")'],
		['a = {label: "x", value: 1', ""],
		['a = "half', ""],
		["a = 12", ""],
		['rows = [r1, r2, {id: "3", cel', "rows = [r1, r2]"],
		["rows = [r1, r2", "rows = [r1]"],
		['chart = BarChart([{label: "Mon", value: 1}, {label: "Tu', 'chart = BarChart([{label: "Mon", value: 1}])'],
		["chart = BarChart([{lab", "chart = BarChart([])"],
		['name = Input("Name", "Your na', ""],
		['who = Radio("Who", ["a", "b"', ""],
		['s = StatTile("Sales", "40,310", "SA', 's = StatTile("Sales", "40,310")'],
		['root = Card("a", null, null, [Card("b", null, null, [x', 'root = Card("a", null, null)'],
		["root = CompetitorMap(places, spot, null", "root = CompetitorMap(places, spot, null)"],
		['a = [x]\nb = StatTile("Or', "a = [x]\nb = StatTile()"],
	])("cuts %j to %j", (input, output) => {
		const result = stream(input);
		expect(result).toBe(output);
	});

	it.each([
		["root = AreaMap(ids)", "ids"],
		['root = Card("Map", null, null, [AreaMap(ids)])\nids = places', "places"],
	])("waits for a named place list in %s only while streaming", (program, name) => {
		const pending = program + "\n";
		const partial = pending + name + ' = ["gri';
		const complete = partial + 'ddle"]';
		expect(stream(partial)).toBe(pending.replace("AreaMap(ids)", "AreaMap([])"));
		expect(stream(complete)).toBe(complete);
		expect(repair(partial)).toBe(partial);
	});

	it("keeps finished statements and closed calls as they are", () => {
		for (const program of [
			"root = AreaMap()",
			"root = AreaMap(null)",
			"root = AreaMap(ids)\nids = null\n",
			"root = LiveRuns(ids)",
			'a = StatTile("a", "1")',
			"a = [x, y]",
			'a = "b"',
			`x = ${stat}\n`,
		]) {
			expect(stream(program)).toBe(program);
		}
	});

	it("shows a repaired list while it streams, and does not move it later", () => {
		expect(stream('root = Card("Setup", [fo')).toBe('root = Card("Setup")');
		expect(stream('root = Card("Setup", [form], "You can')).toBe('root = Card("Setup", null, null, [form])');
		expect(stream('root = Card("Setup", [form], "You can change")\n')).toBe(
			'root = Card("Setup", null, null, [form], "You can change")\n',
		);
	});

	it("does not fail at any point of a program", () => {
		const program = `root = Card("ملخص", [s, c], "تذييل \\"x\\"")
s = StatTile("المبيعات", "40,310", null, "ر.س", null, {text: "+9%", tone: "positive"}, [1, 2])
c = BarChart([{label: "الأحد", value: 5}], null, [0, 0], "يومي")`;
		for (let end = 0; end <= program.length; end += 1) {
			expect(() => stream(program.slice(0, end))).not.toThrow();
			expect(() => repair(program.slice(0, end))).not.toThrow();
		}
		expect(parse(stream(program)).meta.errors).toEqual([]);
	});

	it("asks the parser only about new text when a statement is added", () => {
		const { stats } = preparer(schema);
		const lines = Array.from({ length: 40 }, (_, index) => `s${index} = Card("t${index}", [s0])`);
		repair(lines.slice(0, 39).join("\n"));
		const before = stats.questions;
		repair(lines.join("\n"));
		expect(stats.questions - before).toBeLessThan(12);
	});
});

describe("a repair only when the value is proved to fit", () => {
	const points = '[{label:"Mon",value:1},{label:"Tue",value:2}]';

	it("does not guess a minimum time or field name from an invalid granularity", () => {
		const program = 'root = TimeInput("Cutoff", "12:00", 24, "cutoff")';
		expect(repair(program)).toBe(program);
	});

	it.each([
		[{ type: "string", minLength: 2 }, '"a"'],
		[{ type: "string", maxLength: 2 }, '"abc"'],
		[{ type: "string", format: "email" }, '"x"'],
		[{ type: "integer", minimum: 1 }, "0"],
		[{ type: "number", maximum: 1 }, "2"],
		[{ type: "number", exclusiveMinimum: 1 }, "1"],
		[{ type: "integer", exclusiveMaximum: 1 }, "1"],
		[{ type: "number", multipleOf: 2 }, "3"],
	] as const)("requires proof for nested values with %j", (constraint, value) => {
		const items = { type: "object", properties: { value: constraint } };
		const widget = { properties: { flag: { type: "boolean" }, data: { type: "array", items } }, required: ["data"] };
		const program = `root = Widget([{value: ${value}}])`;
		expect(prepare(program, false, { $defs: { Widget: widget } })).toBe(program);
	});

	it("moves a referenced value to the place of its own type", () => {
		expect(repair(`root = BarChart(${points}, h)\nh = [0,0]`)).toBe(`root = BarChart(${points}, null, h)\nh = [0,0]`);
	});

	it.each(["[true]", '[{key:"x"}]', '["a", "b"]', "[1, 2, 3]", "[0]", "[$x, 1]", "[0, missing, 1]", "[0, missing]"])(
		"leaves a call with %s where keys go",
		(value) => {
			for (const program of [
				`root = BarChart(${points}, ${value})`,
				`root = BarChart(${points}, h)\nh = ${value}`,
			]) {
				expect(repair(program)).toBe(program);
			}
		},
	);

	it("does not turn an unknown object entry into a nullable value", () => {
		const data = { type: "object", properties: { value: { anyOf: [{ type: "number" }, { type: "null" }] } } };
		const widget = { properties: { label: { type: "string" }, data }, required: ["data"] };
		const widgetSchema = { $defs: { Widget: widget } };
		for (const program of ["root = Widget({value: missing})", "root = Widget(d)\nd = {value: missing}"]) {
			expect(prepare(program, false, widgetSchema)).toBe(program);
		}
		expect(prepare("root = Widget({value: null})", false, widgetSchema)).toBe("root = Widget(null, {value: null})");
	});

	it.each([16, 64])("resolves each alias once in %i nested cards", (depth) => {
		const names = Array.from({ length: depth }, (_, i) => `a${i} = a${i + 1}`);
		const cards = (gap: string) => `Card("T", ${gap}[a0, `.repeat(depth) + stat + "])".repeat(depth);
		const program = (gap: string) => [`root = ${cards(gap)}`, ...names, `a${depth} = ${stat}`].join("\n");
		const counted = preparer(schema);
		const before = counted.stats.resolved;
		expect(counted.prepare(program(""))).toBe(program("null, null, "));
		expect(counted.stats.resolved - before).toBe(depth + 1);
	});

	it.each([16, 40])("bounds the work for names that double %i times", (depth) => {
		const names = Array.from({ length: depth }, (_, i) => `x${i + 1} = [x${i}, x${i}]`);
		const program = `root = BarChart(x${depth})\nx0 = ["a"]\n${names.join("\n")}`;
		const counted = preparer(createTensquadsLibrary("en").toJSONSchema());
		expect(counted.prepare(program)).toBe(program);
		expect(counted.prepare(multiline(program))).toBe(multiline(program));
		expect(counted.stats.work).toBeGreaterThan(0);
		expect(counted.stats.work).toBeLessThan(depth * 20_000);
	});
});
