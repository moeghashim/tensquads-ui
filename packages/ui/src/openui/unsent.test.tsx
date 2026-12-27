import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "./TensquadsRenderer.js";

afterEach(cleanup);
beforeAll(() => {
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

describe("a program that stopped early sends nothing", () => {
	it.each(SENDERS)("%s", async (_, program) => {
		const complete = vi.fn(() => false);
		const whole = render(<TensquadsRenderer stream={program} onAction={complete} />);
		await pressAll(whole.container);
		expect(complete).toHaveBeenCalled();
		whole.unmount();

		for (const [, cut] of CUTS) {
			for (const props of [{ isStreaming: false }, {}]) {
				const onAction = vi.fn();
				const view = render(<TensquadsRenderer stream={program + cut} onAction={onAction} {...props} />);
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

	it("does not send a menu action", async () => {
		const sent = vi.fn();
		document.addEventListener("tensquads:menu-action", sent);
		render(<TensquadsRenderer stream={`${fixture("Menu")}\nzz = Card(`} isStreaming={false} />);
		await settle();
		expect(screen.getAllByRole("button")[0]).toBeDisabled();
		document.removeEventListener("tensquads:menu-action", sent);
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
	])("is one with %s, and the others still send", async (_, children, rest) => {
		const onAction = vi.fn();
		const stream = `root = Card("t", null, null, [f, g])\nf = Form("F", ${children}, "Save", {type:"S"})\ng = Form("G", [Input("B")], "Go", {type:"G"})\n${rest}`;
		render(<TensquadsRenderer stream={stream} isStreaming={false} onAction={onAction} />);
		await settle();
		expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
		expect(screen.getByRole("button", { name: "Save" })).toHaveAccessibleDescription(lines.en[0]);
		await waitFor(() => expect(screen.getByRole("button", { name: "Go" })).toBeEnabled());
		fireEvent.click(screen.getByRole("button", { name: "Go" }));
		expect(onAction).toHaveBeenCalledTimes(1);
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

const LISTS = [
	["LiveRuns", "root = LiveRuns([a, b])"],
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
