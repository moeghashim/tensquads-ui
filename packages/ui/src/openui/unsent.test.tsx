import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { multiline } from "../../test/program-layout.js";
import { ChatReply } from "../react/ChatReply/ChatReply.js";
import { TensquadsRenderer as Renderer, type TensquadsRendererProps } from "./TensquadsRenderer.js";

afterEach(cleanup);
beforeAll(() => {
	Object.defineProperty(Element.prototype, "getAnimations", { configurable: true, value: () => [] });
	Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { configurable: true, value: vi.fn() });
});

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
const fixture = (name: string) =>
	readFileSync(join(import.meta.dirname, `../react/${name}/${name}.fixture.en.txt`), "utf8").trim();

/** Every component that sends an action, with a complete program that offers one. */
const SENDERS: [string, string][] = [
	...[
		"AgentRun",
		"AlertBanner",
		"ApprovalCard",
		"BulkGeneration",
		"Form",
		"GoalCard",
		"InsightCard",
		"LiveRuns",
		"RunWaterfall",
		"SplitButton",
		"StarterCards",
		"Suggestions",
		"TaskQueue",
	].map((name): [string, string] => [name, fixture(name)]),
	[
		"GenerationQueue",
		'root = GenerationQueue("Studio", [{id: "g1", type: "image", prompt: "Kettle", status: "failed", meta: "SKU-1"}])',
	],
	["Button", 'root = Button("Pay", "solid", "md", false, false, {type: "Pay", params: {order: "1"}})'],
];

/** Presses every enabled button, one after the other. */
async function pressAll(container: HTMLElement) {
	await settle();
	for (const button of [...container.querySelectorAll("button")].reverse()) {
		if (button.isConnected && !button.disabled) {
			fireEvent.click(button);
			await settle();
		}
	}
}

const CUTS = [
	["an open text", '\nzz = Input("'],
	["an open call", "\nzz = Card("],
] as const;

describe.each(["original", "multiline"])("%s programs", (layout) => {
	const format = (text: string) => (layout === "multiline" ? multiline(text) : text);
	function TensquadsRenderer({ stream, ...props }: TensquadsRendererProps) {
		return <Renderer {...props} stream={stream && format(stream)} />;
	}

	describe("a program that stopped early sends nothing", () => {
		it.each(SENDERS)("%s", async (name, program) => {
			const complete = vi.fn(() => false);
			const whole = render(<TensquadsRenderer stream={program} onAction={complete} />);
			await pressAll(whole.container);
			expect(complete).toHaveBeenCalled();
			whole.unmount();

			for (const [, cut] of CUTS) {
				for (const props of [{ isStreaming: false }, {}]) {
					const onAction = vi.fn();
					const view = render(<TensquadsRenderer stream={program + cut} onAction={onAction} {...props} />);
					if (name !== "Form" && name !== "ApprovalCard") {
						expect(screen.getByText("This part is not complete. Ask for it again.")).toBeInTheDocument();
					}
					await pressAll(view.container);
					expect(onAction, cut).not.toHaveBeenCalled();
					view.unmount();
				}
			}
		});

		it.each([
			['root = ApprovalCard("id", "Refund", "Note", "hash", "partial', "Approve"],
			['root = Button("Pay", "solid", "md", false, false, {type: "Pay", params: {order: "12', "Pay"],
		])("disables the control of %s", async (program, name) => {
			const onAction = vi.fn();
			render(<TensquadsRenderer stream={program} isStreaming={false} onAction={onAction} />);
			await settle();
			expect(screen.getByRole("button", { name })).toBeDisabled();
			fireEvent.click(screen.getByRole("button", { name }));
			expect(onAction).not.toHaveBeenCalled();
		});

		it.each(["streaming", "locked", "damaged"] as const)("blocks an open menu when %s", (state) => {
			const sent = vi.fn();
			document.addEventListener("tensquads:menu-action", sent);
			try {
				const program = fixture("Menu");
				const reply = (tail = "") => ["```openui", format(program + tail), "```"].join("\n");
				const { rerender } = render(<ChatReply reply={reply()} />);
				const trigger = () => screen.getByRole("button", { name: "Actions" });
				fireEvent.click(trigger());
				rerender(
					<ChatReply
						reply={reply(state === "locked" ? "" : "\nzz = Card(")}
						locked={state === "locked"}
						isStreaming={state === "streaming"}
					/>,
				);
				expect(trigger()).toBeDisabled();
				fireEvent.click(screen.getByText("Open project"));
				expect(sent).not.toHaveBeenCalled();
				cleanup();
				render(<ChatReply reply={reply()} />);
				fireEvent.click(trigger());
				fireEvent.click(screen.getByText("Open project"));
				expect(sent).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ detail: { value: "open" } }));
			} finally {
				document.removeEventListener("tensquads:menu-action", sent);
			}
		});
	});

	describe("a form that cannot be sent", () => {
		const lines = {
			en: ["This form is not complete. Ask for it again.", "This request is not complete. Ask for it again."],
			ar: ["هذا النموذج غير مكتمل. اطلبه مرة أخرى.", "هذا الطلب غير مكتمل. اطلبه مرة أخرى."],
		} as const;

		it.each(["en", "ar"] as const)("says why beside the disabled button (%s)", async (locale) => {
			const [form, request] = lines[locale];
			const stream = 'root = Form("F", [Input("A")], "Save", {type:"S"})\nzz = Card(';
			const { rerender } = render(<TensquadsRenderer stream={stream} locale={locale} isStreaming />);
			expect(screen.queryByText(form)).toBeNull();
			rerender(<TensquadsRenderer stream={stream} locale={locale} isStreaming={false} />);
			await waitFor(() => expect(screen.getByRole("button", { name: "Save" })).toHaveAccessibleDescription(form));
			rerender(
				<TensquadsRenderer
					stream='root = ApprovalCard("id", "Refund", "Note", "hash", "partial'
					locale={locale}
					isStreaming={false}
				/>,
			);
			await settle();
			for (const button of screen.getAllByRole("button")) expect(button).toHaveAccessibleDescription(request);
		});

		it.each([
			["an inline field with a wrong value", '[Input("A"), Input({x:1})]', ""],
			["a named call of an unknown component", "[a, b]", 'a = Input("A")\nb = Unknown("Fee")\n'],
			["a named field with a wrong value", "[a, b]", 'a = Input("A")\nb = Input({x:1})\n'],
			["a field lost inside a container", '[Input("A"), c]', 'c = Card("x", null, null, [Unknown("Fee")])\n'],
			["an invalid selection", '[Input("A"), Select("Size", ["S"], "XL")]', ""],
			["a number outside its bounds", '[Input("A"), NumberInput("Count", 9, 1, 5)]', ""],
		])("holds every form after losing %s", async (_, children, rest) => {
			const onAction = vi.fn();
			const stream = `root = Card("t", null, null, [f, g])\nf = Form("F", ${children}, "Save", {type:"S"})\ng = Form("G", [Input("B")], "Go", {type:"G"})\n${rest}`;
			render(<TensquadsRenderer stream={stream} isStreaming={false} onAction={onAction} />);
			await settle();
			expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
			expect(screen.getByRole("button", { name: "Save" })).toHaveAccessibleDescription(lines.en[0]);
			expect(screen.getByRole("button", { name: "Go" })).toBeDisabled();
			fireEvent.click(screen.getByRole("button", { name: "Go" }));
			expect(onAction).not.toHaveBeenCalled();
		});
	});

	describe("actions in a damaged program", () => {
		const pay = 'Button("Pay", "solid", "md", false, false, {type:"Pay"})';
		const line = "This part is not complete. Ask for it again.";

		it.each([
			'Form("F", [Input("Name"), {label:"Fee"}], "Save", {type:"Save"})',
			'Card("Fees", null, null, [fee])\nfee = {label:"Fee"}',
			'Card("Fees", null, null, [[{label:"Fee"}]], null, false, "default", "stat-grid")',
		])("holds actions when a child cannot render in %s", (body) => {
			const onAction = vi.fn();
			const stream = `root = Card("Order", null, null, [body, ${pay}])\nbody = ${body}`;
			render(<TensquadsRenderer stream={stream} onAction={onAction} />);
			expect(screen.getByRole("button", { name: "Pay" })).toBeDisabled();
			if (body.startsWith("Form")) expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
			for (const button of screen.getAllByRole("button")) fireEvent.click(button);
			expect(onAction).not.toHaveBeenCalled();
		});

		it("accepts text children and action data", () => {
			const stream = 'root = Form("F", ["Details", Input("Name")], "Save", {type:"Save", params:{label:"Fee"}})';
			render(<TensquadsRenderer stream={stream} />);
			expect(screen.getByText("Details")).toBeVisible();
			expect(screen.getByRole("button", { name: "Save" })).toBeEnabled();
		});

		it.each(["fee = missing", 'Input("Fee")', "other"])("holds Pay after ignored text %s", (tail) => {
			const onAction = vi.fn();
			render(<TensquadsRenderer stream={`root = ${pay} ${tail}`} onAction={onAction} />);
			const button = screen.getByRole("button", { name: "Pay" });
			expect(button).toBeDisabled();
			fireEvent.click(button);
			expect(onAction).not.toHaveBeenCalled();
		});

		it.each(["missing", "[missing]", "{fee: missing}", "Input(missing)", "alias\nalias = missing"])(
			"holds Pay for an unused statement referencing %s",
			(value) => {
				const stream = `root = ${pay}\nfee = ${value}`;
				const { rerender } = render(<TensquadsRenderer stream={stream} />);
				expect(screen.getByRole("button", { name: "Pay" })).toBeDisabled();
				rerender(<TensquadsRenderer stream={stream + '\nmissing = "Fee"'} />);
				expect(screen.getByRole("button", { name: "Pay" })).toBeEnabled();
			},
		);

		it.each([{}, { isStreaming: false }])("holds Pay until its fence closes with %j", (props) => {
			const reply = ["```openui", format(`root = ${pay}`)].join("\n");
			const onAction = vi.fn();
			const { rerender } = render(<ChatReply reply={reply} onAction={onAction} {...props} />);
			const button = screen.getByRole("button", { name: "Pay" });
			expect(button).toBeDisabled();
			expect(button).toHaveAccessibleDescription(line);
			fireEvent.click(button);
			expect(onAction).not.toHaveBeenCalled();
			rerender(<ChatReply reply={reply + "\n```"} onAction={onAction} {...props} />);
			expect(screen.getByRole("button", { name: "Pay" })).toBeEnabled();
			expect(screen.queryByText(line)).toBeNull();
		});

		it.each(['Form("F", [], "Refund", action)', 'Button("Refund", "solid", "md", false, false, action)'])(
			"holds inline and named refunds with a missing amount in %s",
			(call) => {
				for (const key of ["amount:", "amount", '"amount"', '"amount:due"']) {
					const action = `{type:"Refund", params:{${key}, order:1042}}`;
					for (const stream of [
						`root = ${call.replace("action", action)}`,
						`root = ${call}\naction = ${action}`,
					]) {
						const onAction = vi.fn();
						const view = render(<TensquadsRenderer stream={stream} onAction={onAction} />);
						const refund = screen.getByRole("button", { name: "Refund" });
						expect(refund).toBeDisabled();
						fireEvent.click(refund);
						expect(onAction).not.toHaveBeenCalled();
						view.rerender(<TensquadsRenderer stream={stream.replace(key, "amount:50")} onAction={onAction} />);
						expect(screen.getByRole("button", { name: "Refund" })).toBeEnabled();
						view.unmount();
					}
				}
			},
		);

		it.each([
			"[1,,2]",
			"{a:1,,b:2}",
			'Input("Fee",,"5")',
			"{a:{amount:}}",
			"Card(]",
			"[1}",
			"{a:1]",
			"(1}",
			"Card([1})",
			'Card("ok"))',
			"Card(])",
			"",
			'\nInput("Fee")',
		])("holds Pay when the next expression is %j", (tail) => {
			const onAction = vi.fn();
			render(<TensquadsRenderer stream={`root = ${pay}\nzz = ${tail}`} onAction={onAction} />);
			const button = screen.getByRole("button", { name: "Pay" });
			expect(button).toBeDisabled();
			expect(button).toHaveAccessibleDescription(line);
			fireEvent.click(button);
			expect(onAction).not.toHaveBeenCalled();
		});

		it.each(["en", "ar"] as const)("explains a lost input once for both actions in %s", (locale) => {
			const message = locale === "en" ? line : "هذا الجزء غير مكتمل. اطلبه مرة أخرى.";
			const stream = `root = Card("Order", null, null, [Input({x:1}), ${pay}, ${pay}])`;
			const { rerender } = render(<TensquadsRenderer stream={stream} locale={locale} />);
			expect(screen.getByText(message)).toBeInTheDocument();
			for (const button of screen.getAllByRole("button", { name: "Pay" })) {
				expect(button).toBeDisabled();
				expect(button).toHaveAccessibleDescription(message);
			}
			rerender(<TensquadsRenderer stream={'root = Button("View")\nzz = Card('} locale={locale} />);
			expect(screen.queryByText(message)).toBeNull();
		});

		it("holds a sibling action when the parser omits a named null in a list", () => {
			const stream = `root = Card("Order", null, null, [field, ${pay}])\nfield = null`;
			render(<TensquadsRenderer stream={stream} />);
			expect(screen.getByRole("button", { name: "Pay" })).toBeDisabled();
		});

		it("uses the existing form note when another action is held", () => {
			const stream = `root = Card("Order", null, null, [${pay}, Form("F", [Input("A")], "Save", {type:"S"})])\nzz = Card(`;
			render(<TensquadsRenderer stream={stream} />);
			expect(screen.getByText("This form is not complete. Ask for it again.")).toBeInTheDocument();
			expect(screen.queryByText(line)).toBeNull();
		});

		it.each(['StatTile(missing, "1")', 'StatTile("Ok", "1", null, null, null, null, [missing])'])(
			"keeps healthy siblings beside %s",
			(tile) => {
				const stream = `root = Card("Summary", null, null, [Badge("Ready"), ${tile}, ${pay}])`;
				render(<TensquadsRenderer stream={stream} />);
				expect(screen.getByText("Ready")).toBeVisible();
				const button = screen.getByRole("button", { name: "Pay" });
				expect(button).toBeDisabled();
				expect(button).toHaveAccessibleDescription(line);
			},
		);

		it("holds Pay when the parser drops a trailing argument after repair", () => {
			const onAction = vi.fn();
			const stream = `root = Card("Order", [${pay.slice(0, -1)}, "extra")])`;
			render(<TensquadsRenderer stream={stream} onAction={onAction} />);
			const button = screen.getByRole("button", { name: "Pay" });
			expect(button).toBeDisabled();
			fireEvent.click(button);
			expect(onAction).not.toHaveBeenCalled();
		});
	});

	describe("an inline field", () => {
		it("keeps the typed text when an earlier reference resolves", () => {
			const head = 'root = Form("F", [a, Input("B", null, "Bee")], "Save", {type:"S"})\n';
			const { rerender } = render(<TensquadsRenderer stream={head} />);
			const node = screen.getByRole("textbox", { name: "B" });
			fireEvent.input(node, { target: { value: "typed" } });
			rerender(<TensquadsRenderer stream={`${head}a = Input("A", null, "Aye")\n`} />);
			expect(screen.getByRole("textbox", { name: "B" })).toBe(node);
			expect(node).toHaveValue("typed");
		});
	});

	it.each([
		...["needs", "mine"].map(
			(filter) =>
				[
					`LiveRuns([a,b], null, "${filter}")`,
					'{id:"a",agent:"zurich",title:"First",state:"running"}',
					'{id:"b",agent:"giza",title:"Second",state:"needs",mine:true}',
					"No runs right now",
					"live-runs-item",
				] as const,
		),
		[
			'GenerationQueue("Studio", [a,b], "video")',
			'{id:"a",type:"image",prompt:"First",status:"failed"}',
			'{id:"b",type:"video",prompt:"Second",status:"failed"}',
			"No generations yet",
			"generation-queue-grid",
		] as const,
	])("waits for matching items in %s", (call, first, second, empty, slot) => {
		const stream = `root = ${call}\na = ${first}\n`;
		const { container, rerender } = render(<TensquadsRenderer stream={stream} isStreaming />);
		expect(container.textContent).toBe("");
		rerender(<TensquadsRenderer stream={stream} />);
		expect(container.textContent).toBe("");
		rerender(<TensquadsRenderer stream={stream + "b = " + second} />);
		expect(container.querySelector(`[data-slot="${slot}"]`)).toBeTruthy();
		rerender(<TensquadsRenderer stream={stream.replace("[a,b]", "[a]")} />);
		expect(screen.getByText(empty)).toBeVisible();
	});

	it.each([
		['LiveRuns([{id:"a",agent:"zurich",title:"First",state:"running"}])', /Mine/, "No runs right now"],
		[
			'GenerationQueue("Studio", [{id:"a",type:"image",prompt:"First",status:"failed"}])',
			/Video/,
			"No generations yet",
		],
	] as const)("lets the reader return from an empty filter in %s", (call, filter, empty) => {
		const stream = `root = ${call}\nfee = missing\n`;
		const { rerender } = render(<TensquadsRenderer stream={stream} isStreaming />);
		fireEvent.click(screen.getByRole("radio", { name: filter }));
		expect(screen.getByText(empty)).toBeVisible();
		rerender(<TensquadsRenderer stream={stream} />);
		fireEvent.click(screen.getByRole("radio", { name: /All/ }));
		expect(screen.getByRole("radio", { name: /All/ })).toBeChecked();
		expect(screen.queryByText(empty)).toBeNull();
	});

	const LISTS = [
		["LiveRuns", "root = LiveRuns([a, b])"],
		["a single missing run", "root = LiveRuns([\nmissing\n])"],
		["DataTable", 'root = DataTable("Orders", [{key: "a", label: "A"}], [a, b])'],
		["Timeline", "root = Timeline([a, b])"],
		["Suggestions", "root = Suggestions([a, b])"],
		["an undefined list", "root = LiveRuns(zz)"],
		["a placeholder", "root = LiveRuns([a, b])\na = LiveRuns_placeholder"],
		["a list by name", "root = LiveRuns(list)\nlist = [a, b]"],
		["a child of a card", 'root = Card("t", null, null, [x, LiveRuns([a])])'],
	] as const;

	describe("a block that only names what nothing defines", () => {
		it.each(LISTS)("draws nothing and reports it when finished (%s)", async (_, stream) => {
			const onError = vi.fn();
			const { container } = render(<TensquadsRenderer stream={stream} isStreaming={false} onError={onError} />);
			await settle();
			expect(container.textContent).toBe("");
			expect(onError.mock.calls.at(-1)?.[0].length).toBeGreaterThan(0);
		});

		it.each(LISTS)("shows no empty state while it streams (%s)", async (_, stream) => {
			const { container, rerender } = render(<TensquadsRenderer stream="" isStreaming />);
			for (let end = 1; end <= stream.length; end += 1) {
				rerender(<TensquadsRenderer stream={stream.slice(0, end)} isStreaming />);
				expect(container.textContent, stream.slice(0, end)).not.toMatch(/\bNo\b|nothing|empty/i);
				expect(container.querySelector("table, ol, ul, [class*=empty]"), stream.slice(0, end)).toBeNull();
			}
		});

		it.each(["LiveRuns([", 'LiveRuns([{id:"r"}])', "TaskQueue([", "TaskQueue([])\nfee = missing"])(
			"shows the fault line instead of a false empty state for %s",
			(call) => {
				const reply = ["```openui", format("root = " + call), "```"].join("\n");
				render(<ChatReply reply={reply} />);
				expect(screen.getByText("This part could not be shown.")).toBeInTheDocument();
				expect(screen.queryByText(/no runs|no tasks/i)).toBeNull();
			},
		);

		it.each([{}, { isStreaming: false }])("inspects a locked reply without cutting its content %j", (props) => {
			const block = (text: string) => ["```openui", format("root = " + text), "```"].join("\n");
			const reply = [block('Input("Name"'), block("LiveRuns([])"), block("LiveRuns([missing])")].join("\n\n");
			const onError = vi.fn();
			render(<ChatReply reply={reply} locked onError={onError} {...props} />);
			expect(screen.getByRole("textbox", { name: "Name" })).toBeDisabled();
			expect(screen.getByText(/no runs/i)).toBeInTheDocument();
			expect(screen.getByText("This part could not be shown.")).toBeInTheDocument();
			expect(onError).toHaveBeenCalledWith(
				expect.arrayContaining([expect.objectContaining({ message: expect.stringContaining("missing") })]),
			);
		});

		it("keeps the empty state of a list written as empty", () => {
			render(<TensquadsRenderer stream="root = LiveRuns([])" isStreaming={false} />);
			expect(screen.getByText(/no runs/i)).toBeInTheDocument();
		});

		it("draws the defined items when only some are undefined", () => {
			render(
				<TensquadsRenderer
					stream={'root = Suggestions([a, b])\na = {label: "Top dishes", prompt: "Top dishes"}'}
					isStreaming={false}
				/>,
			);
			expect(screen.getByRole("button", { name: "Top dishes" })).toBeInTheDocument();
		});
	});
});
