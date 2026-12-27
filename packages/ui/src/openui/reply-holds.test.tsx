import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "./TensquadsRenderer.js";

afterEach(cleanup);

const form = (names: string) => `root = Form("F", [${names}], "Save", {type:"Save"})\n`;
const save = () => screen.queryByRole("button", { name: "Save" });
/** Waits for the runtime to settle, then presses Save when there is one. */
async function press(onAction: ReturnType<typeof vi.fn>) {
	await new Promise((resolve) => queueMicrotask(() => resolve(undefined)));
	const button = save();
	if (button) fireEvent.click(button);
	return onAction.mock.calls.at(-1)?.[0].formState.F;
}

describe("a stream that stops in the middle of a field", () => {
	const head = `${form("a, b")}a = Input("A", null, "1")\n`;
	const field = 'b = Input("Fee", null, "2")';

	it.each([
		["ends", { isStreaming: false }],
		["never says that it streams", {}],
	])("submits nothing when the stream %s", async (_, props) => {
		const onAction = vi.fn();
		const { rerender } = render(<TensquadsRenderer stream={head} onAction={onAction} />);
		for (let end = 0; end < field.length; end += 1) {
			rerender(<TensquadsRenderer stream={head + field.slice(0, end)} onAction={onAction} {...props} />);
			await press(onAction);
			expect(onAction, field.slice(0, end)).not.toHaveBeenCalled();
		}
		rerender(<TensquadsRenderer stream={head + field} onAction={onAction} {...props} />);
		await waitFor(() => expect(save()).toBeEnabled());
		expect(Object.keys(await press(onAction))).toEqual(["A", "Fee"]);
	});
});

describe("the fields of a submitted form", () => {
	it.each([form(""), 'root = Button("Save", "solid", "md", false, false, {type:"Save"})'])(
		"omits store bindings for %s",
		async (stream) => {
			const onAction = vi.fn();
			const initialState = {
				$draft: "private note",
				$tags: ["private"],
				Other: { B: { value: "hidden", componentType: "Input" } },
			};
			render(<TensquadsRenderer stream={stream} initialState={initialState} onAction={onAction} />);
			await press(onAction);
			expect(onAction).toHaveBeenCalledWith(expect.objectContaining({ formState: {} }));
		},
	);

	it("keeps an edited field with its own form when other actions use the store snapshot", async () => {
		const onAction = vi.fn(() => false);
		const stream =
			'root = Card("Order", null, null, [Form("F", [], "Save", {type:"Save"}), Form("G", [Input("B")], "Send", {type:"Send"}), Button("Pay", "solid", "md", false, false, {type:"Pay"})])';
		render(<TensquadsRenderer stream={stream} onAction={onAction} />);
		fireEvent.input(screen.getByRole("textbox", { name: "B" }), { target: { value: "edited" } });
		await press(onAction);
		for (const name of ["Pay", "Send"]) fireEvent.click(screen.getByRole("button", { name }));
		expect(onAction).toHaveBeenNthCalledWith(1, expect.objectContaining({ formState: {} }));
		expect(onAction).toHaveBeenNthCalledWith(2, expect.objectContaining({ formState: {} }));
		expect(onAction).toHaveBeenNthCalledWith(
			3,
			expect.objectContaining({ formState: { G: { B: expect.objectContaining({ value: "edited" }) } } }),
		);
	});

	it("omits a restored field that was never on the page", async () => {
		const onAction = vi.fn();
		const initialState = {
			F: { A: { value: "visible", componentType: "Input" }, B: { value: "hidden", componentType: "Input" } },
		};
		render(<TensquadsRenderer stream={form('Input("A")')} initialState={initialState} onAction={onAction} />);
		expect(Object.keys(await press(onAction))).toEqual(["A"]);
	});

	it("leaves out a field that is gone, without a streaming flag", async () => {
		const onAction = vi.fn();
		const program = (names: string) => `${form(names)}a = Input("A", null, "1")\nb = Input("B", null, "2")\n`;
		const { rerender } = render(<TensquadsRenderer stream={program("a, b")} onAction={onAction} />);
		rerender(<TensquadsRenderer stream={program("a")} onAction={onAction} />);
		expect(Object.keys(await press(onAction))).toEqual(["A"]);
	});

	it.each([
		["after", 'b = Input("B", null, "Bee")\n', 'a = Input("A", null, "Aye")\n'],
		["before", 'a = Input("A", null, "Aye")\n', 'b = Input("B", null, "Bee")\n'],
	])("keeps the typed text when the other field arrives %s it", async (_, first, second) => {
		const onAction = vi.fn();
		const typed = first.startsWith("a") ? "A" : "B";
		const { rerender } = render(<TensquadsRenderer stream={form("a, b") + first} onAction={onAction} />);
		fireEvent.input(screen.getByRole("textbox", { name: typed }), { target: { value: "typed" } });
		const node = screen.getByRole("textbox", { name: typed });
		rerender(<TensquadsRenderer stream={form("a, b") + first + second} onAction={onAction} />);
		expect(screen.getByRole("textbox", { name: typed })).toBe(node);
		expect(node).toHaveValue("typed");
		expect((await press(onAction))[typed].value).toBe("typed");
	});
});

describe("the bars while the highlight streams in", () => {
	it("keeps the focused column when the caption arrives", () => {
		const start = 'root = BarChart([{label:"Mon",value:1}], [], null, "Ord';
		const { rerender } = render(<TensquadsRenderer stream={start} isStreaming />);
		const column = screen.getByRole("button", { name: "Mon: 1" });
		column.focus();
		rerender(<TensquadsRenderer stream={start + 'ers")'} isStreaming />);
		expect(screen.getByText("Orders")).toBeInTheDocument();
		expect(column).toHaveFocus();
	});

	it("highlights nothing until the range is complete", () => {
		const points = '[{label:"Mon",value:1},{label:"Tue",value:2},{label:"Wed",value:3}]';
		const program = `root = BarChart(${points}, [], [0, 1])`;
		const { container, rerender } = render(<TensquadsRenderer stream="" isStreaming />);
		const strong = () => container.querySelectorAll(".ts-bar-chart__segment--strong").length;
		for (let end = 1; end < program.length - 1; end += 1) {
			rerender(<TensquadsRenderer stream={program.slice(0, end)} isStreaming />);
			expect(strong(), program.slice(0, end)).toBe(0);
		}
		rerender(<TensquadsRenderer stream={program} isStreaming />);
		expect(strong()).toBe(2);
	});
});

describe("the title and the badge of bars", () => {
	it("shows the chart label as a caption that is read one time", () => {
		render(<TensquadsRenderer stream='root = BarChart([{label:"Mon",value:1}], [], null, "Orders per day")' />);
		expect(screen.getByText("Orders per day", { selector: "figcaption, span" })).toHaveAttribute(
			"aria-hidden",
			"true",
		);
		expect(screen.getAllByRole("region", { name: "Orders per day" })).toHaveLength(1);
	});

	it("shows no badge and no legend when the badge repeats the row name", () => {
		const { container } = render(
			<TensquadsRenderer stream='root = Bars([{label:"Smash",value:2,display:"2",highlight:true}], null, "", null, " Smash ")' />,
		);
		expect(container.textContent!.match(/Smash/g)).toHaveLength(1);
	});
});
