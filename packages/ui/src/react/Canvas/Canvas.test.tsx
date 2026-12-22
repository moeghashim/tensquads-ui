import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { createAgent } from "@ui-sdk/core/agent";
import { Profiler } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { WorkflowGraph } from "../../schemas/workflow.js";
import { Canvas, type CanvasHandle } from "./Canvas.js";

const graph: WorkflowGraph = {
	nodes: [
		{ id: "start", kind: "start", title: "Start", position: { x: 20, y: 30 } },
		{ id: "end", kind: "end", title: "End", position: { x: 240, y: 30 } },
	],
	edges: [{ id: "edge", from: "start", to: "end" }],
};

afterEach(cleanup);
afterEach(() => vi.unstubAllGlobals());
afterEach(() => Reflect.deleteProperty(document, "elementFromPoint"));

let observers: Array<{ callback: ResizeObserverCallback; targets: Element[] }>;
beforeEach(() => {
	observers = [];
	vi.stubGlobal(
		"ResizeObserver",
		class {
			callback: ResizeObserverCallback;
			targets: Element[] = [];
			constructor(callback: ResizeObserverCallback) {
				this.callback = callback;
				observers.push(this);
			}
			observe(target: Element) {
				this.targets.push(target);
			}
			disconnect() {}
			unobserve() {}
		},
	);
});

describe("Canvas", () => {
	for (const locale of ["en", "ar"] as const) {
		it(`keeps repeated and reserved node titles uniquely named in ${locale}`, () => {
			const end = locale === "en" ? "End" : "النهاية";
			const reserved = locale === "en" ? "End (1)" : "النهاية (١)";
			const { getAllByRole, getByRole } = render(
				<Canvas
					label="Workflow"
					locale={locale}
					graph={{
						nodes: [end, end, reserved].map((title, index) => ({
							id: `end-${index}`,
							kind: "end",
							title,
							position: { x: index * 240, y: 0 },
						})),
						edges: [],
					}}
				/>,
			);
			const expected =
				locale === "en"
					? ["End (2)", "End (3)", `End: ${reserved}`]
					: ["النهاية (٢)", "النهاية (٣)", `النهاية: ${reserved}`];
			for (const name of expected) expect(getByRole("option", { name })).toBeTruthy();
			expect(
				getAllByRole("option").map((option) => option.querySelector("[data-slot=workflow-node]")?.textContent),
			).toEqual([end, end, reserved]);
		});
	}

	it("resolves unique node names and refuses shared titles through the agent bridge", async () => {
		const onSelectionChange = vi.fn();
		render(
			<Canvas
				label="Workflow"
				graph={{
					nodes: ["End", "End", "End (1)"].map((title, index) => ({
						id: `end-${index}`,
						kind: "end",
						title,
						position: { x: index * 240, y: 0 },
					})),
					edges: [],
				}}
				onSelectionChange={onSelectionChange}
			/>,
		);
		const agent = createAgent();
		const ref = agent.snapshot()[0]!.ref;
		const selected = await agent.act({ steps: [{ ref, action: "select", args: [["End (2)"]] }] });
		expect(selected.ok).toBe(true);
		expect(onSelectionChange).toHaveBeenCalledWith(
			{ nodes: ["end-0"], edges: [] },
			expect.objectContaining({ source: "agent" }),
		);
		onSelectionChange.mockClear();
		const ambiguous = await agent.act({ steps: [{ ref, action: "select", args: [["End"]] }] });
		expect(ambiguous.ok).toBe(false);
		expect(ambiguous.error?.message).toContain('"End" matches 3 nodes');
		expect(ambiguous.error?.message).toContain("End (2) (end-0)");
		expect(ambiguous.error?.message).toContain("End (3) (end-1)");
		expect(ambiguous.error?.message).toContain("End (1) (end-2)");
		expect(onSelectionChange).not.toHaveBeenCalled();
	});

	it("maps points through the live viewport and rejects outside and overlay points", () => {
		const handle = { current: null as CanvasHandle | null };
		const { container, rerender } = render(<Canvas ref={handle} graph={graph} label="Workflow" />);
		const root = container.querySelector("[data-slot='workflow-canvas']") as HTMLElement;
		vi.spyOn(root, "getBoundingClientRect").mockReturnValue({
			x: 10,
			y: 20,
			left: 10,
			top: 20,
			right: 210,
			bottom: 120,
			width: 200,
			height: 100,
			toJSON() {},
		});
		const hit = vi.fn((): Element | null => document.body);
		Object.defineProperty(root.ownerDocument, "elementFromPoint", { configurable: true, value: hit });
		expect(handle.current?.pointAt(9, 30)).toBeNull();
		hit.mockReturnValue(null);
		expect(handle.current?.pointAt(-1, 30)).toBeNull();
		hit.mockReturnValue(root);
		expect(handle.current?.pointAt(30, 40)).toEqual({ x: 20, y: 20 });
		// The host does not control this viewport, so a pan reaches it only through the canvas's own state.
		fireEvent.wheel(root, { deltaX: 0, deltaY: 15 });
		expect(handle.current?.pointAt(30, 40)).toEqual({ x: 20, y: 35 });
		rerender(<Canvas ref={handle} graph={graph} label="Workflow" viewport={{ x: 5, y: 6, zoom: 2 }} />);
		expect(handle.current?.pointAt(30, 40)).toEqual({ x: 8, y: 7 });
		const overlay = document.createElement("div");
		overlay.dataset.canvasOverlay = "";
		root.append(overlay);
		hit.mockReturnValue(overlay);
		expect(handle.current?.pointAt(30, 40)).toBeNull();
	});

	it("mirrors pointAt positions in RTL", () => {
		const handle = { current: null as CanvasHandle | null };
		const { container } = render(<Canvas ref={handle} graph={graph} label="Workflow" dir="rtl" />);
		const root = container.querySelector("[data-slot='workflow-canvas']") as HTMLElement;
		vi.spyOn(root, "getBoundingClientRect").mockReturnValue({
			x: 0,
			y: 0,
			left: 0,
			top: 0,
			right: 200,
			bottom: 100,
			width: 200,
			height: 100,
			toJSON() {},
		});
		Object.defineProperty(root.ownerDocument, "elementFromPoint", { configurable: true, value: vi.fn(() => root) });
		expect(handle.current?.pointAt(22, 8)).toEqual({ x: 178, y: 8 });
	});

	it("exposes agent selection, movement, and connection actions with cancellation", async () => {
		const onSelectionChange = vi.fn();
		const onNodeMove = vi.fn((_id: string, _position: { x: number; y: number }, details: { cancel(): void }) =>
			details.cancel(),
		);
		const onConnect = vi.fn((_connection: unknown, details: { cancel(): void }) => details.cancel());
		render(
			<Canvas
				graph={{ ...graph, edges: [] }}
				label="Workflow"
				onSelectionChange={onSelectionChange}
				onNodeMove={onNodeMove}
				onConnect={onConnect}
			/>,
		);
		const agent = createAgent();
		const [component] = agent.snapshot();
		expect(component?.actions).toEqual(["select", "move", "connect"]);
		const selected = await agent.act({
			steps: [{ ref: component!.ref, action: "select", args: [["start", "missing"], ["edge"]] }],
		});
		expect(selected.ok).toBe(true);
		expect(onSelectionChange).toHaveBeenCalledWith(
			{ nodes: ["start"], edges: [] },
			expect.objectContaining({ reason: "imperative", source: "agent" }),
		);
		// Core beta.25 (4e83354): custom actions that return false and change nothing fail the step.
		const moved = await agent.act({ steps: [{ ref: component!.ref, action: "move", args: ["start", 1.7, 2.2] }] });
		expect(moved.ok).toBe(false);
		expect(moved.error?.message).toContain("changed nothing");
		expect(onNodeMove).toHaveBeenCalledWith("start", { x: 2, y: 2 }, expect.objectContaining({ source: "agent" }));
		const connected = await agent.act({
			steps: [{ ref: component!.ref, action: "connect", args: ["start", "end"] }],
		});
		expect(connected.ok).toBe(false);
		expect(connected.error?.message).toContain("changed nothing");
		expect(onConnect).toHaveBeenCalledWith(
			{ from: "start", to: "end" },
			expect.objectContaining({ source: "agent" }),
		);
	});

	const invalidAgentGraph: WorkflowGraph = {
		nodes: [
			{ id: "start", kind: "start", title: "Start", position: { x: 0, y: 0 } },
			{ id: "branch", kind: "classify", title: "Branch", branches: ["A", "B"], position: { x: 200, y: 0 } },
			{ id: "end", kind: "end", title: "End", position: { x: 400, y: 0 } },
		],
		edges: [{ id: "edge", from: "start", to: "end" }],
	};

	it.each([
		["move missing node", "move", ["missing", 1, 1]],
		["move with NaN", "move", ["start", Number.NaN, 1]],
		["connect duplicate edge", "connect", ["start", "end"]],
		["connect from end node", "connect", ["end", "branch"]],
		["connect branch without port", "connect", ["branch", "end"]],
		["connect branch out-of-range port", "connect", ["branch", "end", 2]],
		["connect branch fractional port", "connect", ["branch", "end", 0.5]],
		["connect non-branch with port", "connect", ["start", "branch", 0]],
	] as const)("refuses invalid agent %s without calling the host", async (_label, action, args) => {
		const onNodeMove = vi.fn();
		const onConnect = vi.fn();
		render(
			<Canvas graph={invalidAgentGraph} label="Workflow" mode="pan" onNodeMove={onNodeMove} onConnect={onConnect} />,
		);
		const agent = createAgent();
		const outcome = await agent.act({ steps: [{ ref: agent.snapshot()[0]!.ref, action, args: [...args] }] });
		// Core beta.25 (4e83354): custom actions that return false and change nothing fail the step.
		expect(outcome.ok).toBe(false);
		expect(outcome.error?.message).toContain("changed nothing");
		expect(onNodeMove).not.toHaveBeenCalled();
		expect(onConnect).not.toHaveBeenCalled();
	});

	it("accepts valid agent calls and refuses calls without host callbacks", async () => {
		const onNodeMove = vi.fn();
		const onConnect = vi.fn();
		const { rerender } = render(
			<Canvas graph={invalidAgentGraph} label="Workflow" mode="pan" onNodeMove={onNodeMove} onConnect={onConnect} />,
		);
		const agent = createAgent();
		const run = (action: string, args: unknown[]) =>
			agent.act({ steps: [{ ref: agent.snapshot()[0]!.ref, action, args }] });
		// Idempotent action names like `select` still resolve with `result: false` (core beta.25, 4e83354).
		const badSelect = await run("select", ["start"]);
		expect(badSelect.ok).toBe(true);
		expect(badSelect.steps[0]?.result).toBe(false);

		const moved = await run("move", ["start", -0.2, 40.6]);
		expect(moved.ok).toBe(true);
		expect(moved.steps[0]?.result).toBeUndefined();
		expect(onNodeMove).toHaveBeenCalledWith("start", { x: 0, y: 41 }, expect.objectContaining({ source: "agent" }));
		const connected = await run("connect", ["branch", "end", 1]);
		expect(connected.ok).toBe(true);
		expect(connected.steps[0]?.result).toBeUndefined();
		expect(onConnect).toHaveBeenCalledWith(
			{ from: "branch", fromPort: 1, to: "end" },
			expect.objectContaining({ reason: "imperative", source: "agent" }),
		);

		rerender(<Canvas graph={invalidAgentGraph} label="Workflow" />);
		const refusedMove = await run("move", ["start", 5, 5]);
		expect(refusedMove.ok).toBe(false);
		expect(refusedMove.error?.message).toContain("changed nothing");
		const refusedConnect = await run("connect", ["branch", "end", 1]);
		expect(refusedConnect.ok).toBe(false);
		expect(refusedConnect.error?.message).toContain("changed nothing");
	});

	it("gives the first selected node the single server tab stop", () => {
		for (const selection of [undefined, { nodes: ["end"], edges: [] }]) {
			const markup = renderToStaticMarkup(<Canvas graph={graph} label="Workflow" selection={selection} />);
			expect(markup.match(/tabindex="0"/g)).toHaveLength(1);
			expect(markup).toContain(`data-node-id="${selection?.nodes[0] ?? "start"}"`);
		}
	});

	it("chooses and toggles focused nodes once per key, including in pan mode", () => {
		const onSelectionChange = vi.fn();
		const { getByRole, rerender } = render(
			<Canvas graph={graph} label="Workflow" onSelectionChange={onSelectionChange} />,
		);
		const start = getByRole("option", { name: "Start" });
		fireEvent.keyDown(start, { key: "Enter" });
		expect(onSelectionChange).toHaveBeenCalledTimes(1);
		expect(onSelectionChange).toHaveBeenLastCalledWith(
			{ nodes: ["start"], edges: [] },
			expect.objectContaining({ reason: "item-press" }),
		);
		expect(onSelectionChange.mock.calls[0]?.[1].event.defaultPrevented).toBe(true);
		fireEvent.keyDown(start, { key: " ", shiftKey: true });
		expect(onSelectionChange).toHaveBeenCalledTimes(2);
		expect(onSelectionChange).toHaveBeenLastCalledWith(
			{ nodes: [], edges: [] },
			expect.objectContaining({ reason: "item-press" }),
		);
		rerender(<Canvas graph={graph} label="Workflow" mode="pan" onSelectionChange={onSelectionChange} />);
		fireEvent.keyDown(getByRole("option", { name: "End" }), { key: "Enter" });
		expect(onSelectionChange).toHaveBeenCalledTimes(3);
	});

	it("clears selection once on Escape and does not prevent an empty Escape", () => {
		const onSelectionChange = vi.fn();
		const { getByRole } = render(<Canvas graph={graph} label="Workflow" onSelectionChange={onSelectionChange} />);
		fireEvent.click(getByRole("option", { name: "Start" }));
		onSelectionChange.mockClear();
		expect(fireEvent.keyDown(getByRole("region"), { key: "Escape" })).toBe(false);
		expect(onSelectionChange).toHaveBeenCalledTimes(1);
		expect(onSelectionChange).toHaveBeenLastCalledWith(
			{ nodes: [], edges: [] },
			expect.objectContaining({ reason: "escape-key" }),
		);
		expect(fireEvent.keyDown(getByRole("region"), { key: "Escape" })).toBe(true);
		expect(onSelectionChange).toHaveBeenCalledTimes(1);
	});

	it.each(["Delete", "Backspace"])("requests deletion with %s", (key) => {
		const onDelete = vi.fn();
		const { getByRole } = render(
			<Canvas
				graph={graph}
				label="Workflow"
				selection={{ nodes: ["start"], edges: ["edge"] }}
				onDelete={onDelete}
			/>,
		);
		const node = getByRole("option", { name: "Start" });
		node.focus();
		expect(fireEvent.keyDown(node, { key })).toBe(false);
		expect(onDelete).toHaveBeenCalledTimes(1);
		expect(onDelete).toHaveBeenCalledWith(
			{ nodes: ["start"], edges: ["edge"] },
			expect.objectContaining({ reason: "delete-key" }),
		);
	});

	it("ignores deletion without a selection, callback, or eligible key press", () => {
		const onDelete = vi.fn();
		const { getByRole, rerender } = render(<Canvas graph={graph} label="Workflow" onDelete={onDelete} />);
		const root = getByRole("region");
		root.focus();
		expect(fireEvent.keyDown(root, { key: "Delete" })).toBe(true);
		rerender(
			<Canvas graph={graph} label="Workflow" selection={{ nodes: ["start"], edges: [] }} onDelete={onDelete} />,
		);
		fireEvent.keyDown(root, { key: "Backspace", ctrlKey: true });
		fireEvent.keyDown(root, { key: "Backspace", metaKey: true });
		fireEvent.keyDown(root, { key: "Backspace", altKey: true });
		fireEvent.keyDown(root, { key: "Backspace", repeat: true });
		expect(onDelete).not.toHaveBeenCalled();
		rerender(<Canvas graph={graph} label="Workflow" selection={{ nodes: ["start"], edges: [] }} />);
		root.focus();
		expect(fireEvent.keyDown(root, { key: "Delete" })).toBe(true);
	});

	it("does not delete from overlays", () => {
		const onDelete = vi.fn();
		const { getByText } = render(
			<Canvas graph={graph} label="Workflow" selection={{ nodes: ["start"], edges: [] }} onDelete={onDelete}>
				<button type="button">Overlay</button>
			</Canvas>,
		);
		const overlay = getByText("Overlay");
		overlay.focus();
		fireEvent.keyDown(overlay, { key: "Delete" });
		expect(onDelete).not.toHaveBeenCalled();
	});

	it("passes focus on when the host removes the focused node, however late", async () => {
		const { getByRole, rerender } = render(
			<Canvas graph={graph} label="Workflow" selection={{ nodes: ["start"], edges: [] }} onDelete={vi.fn()} />,
		);
		const start = getByRole("option", { name: "Start" });
		start.focus();
		fireEvent.keyDown(start, { key: "Delete" });
		expect(start).toHaveFocus();
		await act(async () => {
			rerender(<Canvas graph={{ nodes: [graph.nodes[1]!], edges: [] }} label="Workflow" onDelete={vi.fn()} />);
		});
		expect(getByRole("option", { name: "End" })).toHaveFocus();
		await act(async () => {
			rerender(<Canvas graph={{ nodes: [], edges: [] }} label="Workflow" onDelete={vi.fn()} />);
		});
		expect(getByRole("region")).toHaveFocus();
	});

	it("leaves focus alone when a removed node did not hold it", async () => {
		const { rerender, getByRole } = render(
			<>
				<button type="button">Elsewhere</button>
				<Canvas graph={graph} label="Workflow" />
			</>,
		);
		getByRole("button").focus();
		await act(async () => {
			rerender(
				<>
					<button type="button">Elsewhere</button>
					<Canvas graph={{ nodes: [graph.nodes[1]!], edges: [] }} label="Workflow" />
				</>,
			);
		});
		expect(getByRole("button")).toHaveFocus();
	});

	it("makes an empty canvas root the tab stop", () => {
		const markup = renderToStaticMarkup(<Canvas graph={{ nodes: [], edges: [] }} label="Workflow" />);
		expect(markup).toContain('tabindex="0"');
	});

	it.each(["ltr", "rtl"] as const)("moves focused nodes by physical keyboard direction in %s", (dir) => {
		const onNodeMove = vi.fn();
		const { getByRole } = render(<Canvas graph={graph} label="Workflow" dir={dir} onNodeMove={onNodeMove} />);
		const start = getByRole("option", { name: "Start" });
		start.focus();
		fireEvent.keyDown(start, { key: "ArrowRight", shiftKey: true });
		const x = dir === "rtl" ? 0 : 40;
		expect(onNodeMove).toHaveBeenCalledTimes(1);
		expect(onNodeMove).toHaveBeenCalledWith("start", { x, y: 30 }, expect.objectContaining({ reason: "move-key" }));
		fireEvent.keyDown(start, { key: "ArrowRight", shiftKey: true });
		expect(onNodeMove).toHaveBeenCalledTimes(2);
	});

	it("moves every selected node and leaves a host-controlled graph untouched", () => {
		const frozen: WorkflowGraph = {
			nodes: graph.nodes.map((node) => ({ ...node, position: { ...node.position } })),
			edges: graph.edges.map((edge) => ({ ...edge })),
		};
		for (const node of frozen.nodes) {
			Object.freeze(node.position);
			Object.freeze(node);
		}
		for (const edge of frozen.edges) Object.freeze(edge);
		Object.freeze(frozen.nodes);
		Object.freeze(frozen.edges);
		Object.freeze(frozen);
		const onNodeMove = vi.fn();
		const { getByRole } = render(
			<Canvas
				graph={frozen}
				label="Workflow"
				selection={{ nodes: ["start", "end"], edges: [] }}
				onNodeMove={onNodeMove}
			/>,
		);
		fireEvent.keyDown(getByRole("option", { name: "Start" }), { key: "ArrowDown", shiftKey: true });
		expect(onNodeMove).toHaveBeenCalledTimes(2);
		expect(frozen.nodes[0]?.position).toEqual({ x: 20, y: 30 });
		expect(frozen.nodes[1]?.position).toEqual({ x: 240, y: 30 });
	});

	it("keeps nodes fixed without a move callback and includes server path data", () => {
		const markup = renderToStaticMarkup(<Canvas graph={graph} label="Workflow" />);
		expect(markup).toContain("inset-inline-start:20px");
		expect(markup).toContain('d="M200,');
	});

	it("ignores presses that are not the primary button", () => {
		const onSelectionChange = vi.fn();
		const { getByRole } = render(
			<Canvas graph={graph} label="Workflow" onSelectionChange={onSelectionChange} onNodeMove={vi.fn()} />,
		);
		fireEvent.pointerDown(getByRole("option", { name: "Start" }), { button: 2 });
		expect(onSelectionChange).not.toHaveBeenCalled();
	});

	it("selects from a virtual click after a drag whose click never came", () => {
		const { getByRole } = render(<Canvas graph={graph} label="Workflow" onNodeMove={vi.fn()} />);
		const start = getByRole("option", { name: "Start" });
		fireEvent.pointerDown(start, { button: 0, isPrimary: true, clientX: 10, clientY: 10 });
		fireEvent.pointerUp(document, { button: 0, isPrimary: true, clientX: 10, clientY: 10 });
		fireEvent.click(getByRole("region"), { clientX: 10, clientY: 10 });
		expect(start).toHaveAttribute("aria-selected", "false");
		act(() => start.click());
		expect(start).toHaveAttribute("aria-selected", "true");
	});

	it("does not move without a move callback", () => {
		const { getByRole } = render(<Canvas graph={graph} label="Workflow" />);
		const start = getByRole("option", { name: "Start" });
		start.focus();
		fireEvent.keyDown(start, { key: "ArrowRight", shiftKey: true });
		expect(start).toHaveFocus();
		expect(start).toHaveStyle({ insetInlineStart: "20px" });
		expect(getByRole("region")).toHaveAttribute("data-movable", "false");
	});

	it("connects branch outputs to node bodies without selecting nodes or rendering during the drag", () => {
		const connectGraph: WorkflowGraph = {
			nodes: [
				{ id: "branch", kind: "classify", title: "Branch", branches: ["A", "B"], position: { x: 0, y: 0 } },
				{ id: "target", kind: "note", title: "Target", position: { x: 200, y: 0 } },
			],
			edges: [],
		};
		const onConnect = vi.fn();
		let renders = 0;
		const { container, getByRole } = render(
			<Profiler id="canvas" onRender={() => (renders += 1)}>
				<Canvas graph={connectGraph} label="Workflow" onConnect={onConnect} />
			</Profiler>,
		);
		const source = getByRole("option", { name: "Classify: Branch A B" });
		const target = getByRole("option", { name: "Note: Target" });
		vi.spyOn(source, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 120, 90));
		vi.spyOn(target, "getBoundingClientRect").mockReturnValue(new DOMRect(200, 0, 120, 90));
		const out = source.querySelector<HTMLElement>('[data-port="out"][data-port-index="1"]')!;
		vi.spyOn(out, "getBoundingClientRect").mockReturnValue(new DOMRect(116, 35, 8, 8));
		const input = target.querySelector<HTMLElement>('[data-port="in"]')!;
		vi.spyOn(input, "getBoundingClientRect").mockReturnValue(new DOMRect(196, 35, 8, 8));
		const initialRenders = renders;
		fireEvent.pointerDown(out, {
			pointerId: 1,
			button: 0,
			isPrimary: true,
			pointerType: "mouse",
			clientX: 120,
			clientY: 39,
		});
		fireEvent.pointerMove(document, { pointerId: 1, pointerType: "mouse", buttons: 1, clientX: 220, clientY: 45 });
		expect(renders).toBe(initialRenders);
		fireEvent.pointerUp(document, { pointerId: 1, pointerType: "mouse", button: 0, clientX: 220, clientY: 45 });
		expect(onConnect).toHaveBeenCalledTimes(1);
		expect(onConnect).toHaveBeenCalledWith(
			{ from: "branch", fromPort: 1, to: "target" },
			expect.objectContaining({ reason: "drag" }),
		);
		expect(source).toHaveAttribute("aria-selected", "false");
		expect(container.querySelector(".ts-canvas__connection")).toBeTruthy();
	});

	it.each(["ltr", "rtl"] as const)("snaps outside an input port in %s and rejects duplicates", async (dir) => {
		const onConnect = vi.fn();
		const { getByRole, rerender } = render(
			<Canvas dir={dir} graph={{ ...graph, edges: [] }} label="Workflow" onConnect={onConnect} />,
		);
		const source = getByRole("option", { name: "Start" });
		const target = getByRole("option", { name: "End" });
		const input = target.querySelector('[data-port="in"]')!;
		const x = dir === "ltr" ? 200 : 320;
		vi.spyOn(target, "getBoundingClientRect").mockReturnValue(new DOMRect(200, 0, 120, 90));
		vi.spyOn(input, "getBoundingClientRect").mockReturnValue(new DOMRect(x - 4, 35, 8, 8));
		const drag = async () => {
			const pointer = { pointerId: 1, pointerType: "mouse", button: 0, isPrimary: true, clientY: 39 };
			fireEvent.pointerDown(source.querySelector('[data-port="out"]')!, {
				...pointer,
				clientX: dir === "ltr" ? 100 : 420,
			});
			const near = { ...pointer, clientX: x + (dir === "ltr" ? -18 : 18) };
			fireEvent.pointerMove(document, { ...near, buttons: 1 });
			await act(async () => new Promise((resolve) => requestAnimationFrame(() => resolve(undefined))));
			const snapped = target.getAttribute("data-connect");
			fireEvent.pointerUp(document, near);
			return snapped;
		};
		expect(await drag()).toBe("target");
		expect(onConnect).toHaveBeenCalledTimes(1);
		rerender(<Canvas dir={dir} graph={graph} label="Workflow" onConnect={onConnect} />);
		expect(await drag()).not.toBe("target");
		expect(onConnect).toHaveBeenCalledTimes(1);
	});

	it("neither selects nor connects when an output port is clicked without a drag", () => {
		const onConnect = vi.fn();
		const onSelectionChange = vi.fn();
		const { getByRole } = render(
			<Canvas graph={graph} label="Workflow" onConnect={onConnect} onSelectionChange={onSelectionChange} />,
		);
		const out = getByRole("option", { name: "Start" }).querySelector('[data-port="out"]')!;
		const press = { pointerId: 1, button: 0, isPrimary: true, pointerType: "mouse", clientX: 5, clientY: 5 };
		fireEvent.pointerDown(out, press);
		fireEvent.pointerUp(document, press);
		fireEvent.click(out, { clientX: 5, clientY: 5, detail: 1 });
		expect(onConnect).not.toHaveBeenCalled();
		expect(onSelectionChange).not.toHaveBeenCalled();
	});

	it("selects an output node on press when connecting is unavailable", () => {
		const onSelectionChange = vi.fn();
		const { getByRole } = render(<Canvas graph={graph} label="Workflow" onSelectionChange={onSelectionChange} />);
		fireEvent.pointerDown(getByRole("option", { name: "Start" }).querySelector('[data-port="out"]')!, { button: 0 });
		expect(onSelectionChange).toHaveBeenCalledTimes(1);
	});

	it("omits fromPort for a node with one output", () => {
		const plainGraph: WorkflowGraph = {
			nodes: [
				{ id: "source", kind: "start", title: "Source", position: { x: 0, y: 0 } },
				{ id: "target", kind: "note", title: "Target", position: { x: 200, y: 0 } },
			],
			edges: [],
		};
		const onConnect = vi.fn();
		const { getByRole } = render(<Canvas graph={plainGraph} label="Workflow" onConnect={onConnect} />);
		const source = getByRole("option", { name: "Start: Source" });
		const target = getByRole("option", { name: "Note: Target" });
		vi.spyOn(source, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 120, 90));
		vi.spyOn(target, "getBoundingClientRect").mockReturnValue(new DOMRect(200, 0, 120, 90));
		const out = source.querySelector<HTMLElement>('[data-port="out"]')!;
		vi.spyOn(out, "getBoundingClientRect").mockReturnValue(new DOMRect(116, 35, 8, 8));
		fireEvent.pointerDown(out, {
			pointerId: 1,
			button: 0,
			isPrimary: true,
			pointerType: "mouse",
			clientX: 120,
			clientY: 39,
		});
		fireEvent.pointerMove(document, { pointerId: 1, pointerType: "mouse", buttons: 1, clientX: 220, clientY: 45 });
		fireEvent.pointerUp(document, { pointerId: 1, pointerType: "mouse", button: 0, clientX: 220, clientY: 45 });
		expect(onConnect).toHaveBeenCalledWith(
			{ from: "source", to: "target" },
			expect.objectContaining({ reason: "drag" }),
		);
	});

	it("draws a drag without rendering and waits for the host graph", async () => {
		const onNodeMove = vi.fn();
		let renders = 0;
		const { getByRole } = render(
			<Profiler
				id="canvas"
				onRender={() => {
					renders += 1;
				}}
			>
				<Canvas
					graph={graph}
					label="Workflow"
					selection={{ nodes: ["start"], edges: [] }}
					onNodeMove={onNodeMove}
				/>
			</Profiler>,
		);
		const start = getByRole("option", { name: "Start" });
		const initialRenders = renders;
		fireEvent.pointerDown(start, {
			pointerId: 1,
			button: 0,
			isPrimary: true,
			pointerType: "mouse",
			clientX: 10,
			clientY: 10,
		});
		fireEvent.pointerMove(document, { pointerId: 1, pointerType: "mouse", buttons: 1, clientX: 30, clientY: 30 });
		await act(async () => new Promise((resolve) => requestAnimationFrame(() => resolve(undefined))));
		expect(renders).toBe(initialRenders);
		fireEvent.pointerUp(document, { pointerId: 1, pointerType: "mouse", button: 0, clientX: 30, clientY: 30 });
		expect(onNodeMove).toHaveBeenCalledTimes(1);
		fireEvent.click(start);
		expect(start).toHaveStyle({ insetInlineStart: "20px", insetBlockStart: "30px" });
	});

	it.each(["ltr", "rtl"] as const)("reveals a focused node at the place it goes to, not where it is, in %s", (dir) => {
		const onViewportChange = vi.fn();
		const far: WorkflowGraph = {
			nodes: [{ id: "far", kind: "end", title: "Far", position: { x: 2000, y: 30 } }],
			edges: [],
		};
		const { container } = render(
			<Canvas graph={far} label="Workflow" dir={dir} onViewportChange={onViewportChange} />,
		);
		const root = container.querySelector<HTMLElement>('[data-slot="workflow-canvas"]')!;
		const node = container.querySelector<HTMLElement>('[data-node-id="far"]')!;
		vi.spyOn(root, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 500, 300));
		Object.defineProperty(root, "clientWidth", { value: 500 });
		// A camera in motion: the node is still drawn far from the place that the viewport state gives it.
		const focused = node.closest<HTMLElement>('[role="option"]')!;
		vi.spyOn(focused, "getBoundingClientRect").mockReturnValue(new DOMRect(-4000, 30, 0, 0));
		act(() => focused.focus());
		expect(onViewportChange.mock.lastCall?.[0]).toMatchObject({ x: -1524, y: 0 });
	});

	it.each(["ltr", "rtl"] as const)("keeps the newly focused node in view after a queued move in %s", async (dir) => {
		const onViewportChange = vi.fn();
		const onNodeMove = vi.fn();
		const distant: WorkflowGraph = {
			nodes: [
				{ id: "start", kind: "start", title: "Start", position: { x: 100, y: 30 } },
				{ id: "end", kind: "end", title: "End", position: { x: 2000, y: 30 } },
			],
			edges: [],
		};
		const { container, getByRole } = render(
			<Canvas
				graph={distant}
				label="Workflow"
				dir={dir}
				onNodeMove={onNodeMove}
				onViewportChange={onViewportChange}
			/>,
		);
		const root = container.querySelector<HTMLElement>('[data-slot="workflow-canvas"]')!;
		vi.spyOn(root, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 500, 300));
		Object.defineProperty(root, "clientWidth", { value: 500 });
		const end = getByRole("option", { name: "End" });
		const start = getByRole("option", { name: "Start" });
		act(() => end.focus());
		fireEvent.keyDown(end, { key: "ArrowDown", shiftKey: true });
		expect(onNodeMove).toHaveBeenCalledOnce();
		act(() => start.focus());
		await act(async () => new Promise((resolve) => requestAnimationFrame(() => resolve(undefined))));
		expect(start).toHaveFocus();
		expect(onViewportChange.mock.lastCall?.[0]).toMatchObject({ x: -76, y: 0 });
	});

	it.each(["ltr", "rtl"] as const)("renders nodes and edges on the server in %s", (dir) => {
		const markup = renderToStaticMarkup(<Canvas graph={graph} label="Workflow" dir={dir} />);
		expect(markup).toContain('role="listbox"');
		expect(markup).toContain('role="option"');
		expect(markup).toContain("Start");
		expect(markup).toContain("End");
		expect(markup).toContain('data-canvas-edge-layer=""');
		expect(markup).toContain("M200,");
		if (dir === "rtl") expect(markup).toContain('transform="scale(-1 1)"');
	});

	it.each([
		{ locale: "en" as const, canvasName: "Workflow", firstName: "Start", firstDescription: "Connects to End" },
		{ locale: "ar" as const, canvasName: "سير العمل", firstName: "البداية: Start", firstDescription: "يتصل بـ: End" },
	])("names the listbox and its options in $locale", ({ locale, canvasName, firstName, firstDescription }) => {
		const { getByRole } = render(<Canvas graph={graph} label={canvasName} locale={locale} />);
		const listbox = getByRole("listbox", { name: canvasName });
		const option = getByRole("option", { name: firstName });
		expect(listbox).toHaveAttribute("aria-multiselectable", "true");
		expect(option).toHaveAttribute("aria-description", firstDescription);
		expect(option).toHaveAttribute("aria-selected", "false");
	});

	it("places the world from the inline-start edge without a measured width", () => {
		const ltr = renderToStaticMarkup(
			<Canvas graph={graph} label="Workflow" defaultViewport={{ x: 18, y: 9, zoom: 1.2 }} />,
		);
		expect(ltr).toContain("translate(18px, 9px) scale(1.2)");
		const rtl = renderToStaticMarkup(
			<Canvas graph={graph} label="Workflow" dir="rtl" viewport={{ x: 18, y: 9, zoom: 1.2 }} />,
		);
		expect(rtl).toContain("translate(-18px, 9px) scale(1.2)");
		expect(rtl).toContain("left:100%");
	});

	it("reports a logical viewport in RTL", () => {
		const onViewportChange = vi.fn();
		const { getByRole } = render(
			<Canvas
				graph={graph}
				label="Workflow"
				dir="rtl"
				viewport={{ x: 40, y: 5, zoom: 1 }}
				onViewportChange={onViewportChange}
			/>,
		);
		const root = getByRole("region");
		vi.spyOn(root, "getBoundingClientRect").mockReturnValue(new DOMRect(100, 0, 500, 300));
		// The wheel moves the graph 20px to the left, which is further from the right edge.
		fireEvent.wheel(root, { deltaX: 20, deltaY: 0, deltaMode: 0 });
		expect(onViewportChange).toHaveBeenCalledWith(
			{ x: 60, y: 5, zoom: 1 },
			expect.objectContaining({ reason: "wheel" }),
		);
	});

	it("updates an uncontrolled viewport and reports logical controlled changes", () => {
		const uncontrolled = render(<Canvas graph={graph} label="Workflow" defaultViewport={{ x: 10, y: 5, zoom: 1 }} />);
		const uncontrolledRoot = uncontrolled.getByRole("region");
		fireEvent.wheel(uncontrolledRoot, { deltaY: -20, deltaX: 0, deltaMode: 0, clientX: 0, clientY: 0 });
		expect(uncontrolled.container.querySelector(".ts-canvas__world")).toHaveStyle({
			transform: "translate(10px, 25px) scale(1)",
		});
		uncontrolled.unmount();

		const onViewportChange = vi.fn();
		const controlled = render(
			<Canvas
				graph={graph}
				label="Workflow"
				viewport={{ x: 10, y: 5, zoom: 1 }}
				onViewportChange={onViewportChange}
			/>,
		);
		fireEvent.wheel(controlled.getByRole("region"), { deltaY: -20, deltaX: 0, deltaMode: 0, clientX: 0, clientY: 0 });
		expect(onViewportChange).toHaveBeenCalledWith(
			{ x: 10, y: 25, zoom: 1 },
			expect.objectContaining({ reason: "wheel" }),
		);
		expect(controlled.container.querySelector(".ts-canvas__world")).toHaveStyle({
			transform: "translate(10px, 5px) scale(1)",
		});
	});

	it("does not render nodes while panning", () => {
		const onRender = vi.fn();
		const { getByRole, container } = render(
			<Profiler id="canvas" onRender={onRender}>
				<Canvas graph={graph} label="Workflow" />
			</Profiler>,
		);
		onRender.mockClear();
		fireEvent.wheel(getByRole("region"), { deltaY: -20, deltaX: 0, deltaMode: 0 });
		expect(container.querySelector(".ts-canvas__world")).toHaveStyle({ transform: "translate(0px, 20px) scale(1)" });
		expect(onRender).not.toHaveBeenCalled();
	});

	it("chooses nodes, toggles with Shift, and reports item presses", () => {
		const onSelectionChange = vi.fn();
		const { getByRole } = render(<Canvas graph={graph} label="Workflow" onSelectionChange={onSelectionChange} />);
		const start = getByRole("option", { name: "Start" });
		const end = getByRole("option", { name: "End" });
		fireEvent.click(start);
		expect(onSelectionChange).toHaveBeenCalled();
		expect(start).toHaveAttribute("aria-selected", "true");
		expect(onSelectionChange).toHaveBeenLastCalledWith(
			{ nodes: ["start"], edges: [] },
			expect.objectContaining({ reason: "item-press" }),
		);
		fireEvent.click(end, { shiftKey: true });
		expect(start).toHaveAttribute("aria-selected", "true");
		expect(end).toHaveAttribute("aria-selected", "true");
		fireEvent.click(start, { shiftKey: true });
		expect(start).toHaveAttribute("aria-selected", "false");
		expect(end).toHaveAttribute("aria-selected", "true");
	});

	it("selects a node from a virtual element click", () => {
		const { getByRole } = render(<Canvas graph={graph} label="Workflow" />);
		const start = getByRole("option", { name: "Start" });
		act(() => start.click());
		expect(start).toHaveAttribute("aria-selected", "true");
	});

	it("toggles an edge with Shift", () => {
		const onSelectionChange = vi.fn();
		const { container } = render(<Canvas graph={graph} label="Workflow" onSelectionChange={onSelectionChange} />);
		const hitPath = container.querySelector(".ts-canvas__edge-hit")!;
		const edge = container.querySelector("[data-edge-id='edge']");
		fireEvent.click(hitPath);
		expect(edge).toHaveAttribute("data-selected", "true");
		fireEvent.click(hitPath, { shiftKey: true });
		expect(edge).not.toHaveAttribute("data-selected", "true");
		expect(onSelectionChange).toHaveBeenLastCalledWith(
			{ nodes: [], edges: [] },
			expect.objectContaining({ reason: "item-press" }),
		);
	});

	it("chooses an edge and clears the selection once from the ground", () => {
		const onSelectionChange = vi.fn();
		const { getByRole, container } = render(
			<Canvas graph={graph} label="Workflow" onSelectionChange={onSelectionChange} />,
		);
		fireEvent.click(getByRole("option", { name: "Start" }));
		fireEvent.click(container.querySelector(".ts-canvas__edge-hit")!);
		expect(getByRole("option", { name: "Start" })).toHaveAttribute("aria-selected", "false");
		expect(container.querySelector("[data-edge-id='edge']")).toHaveAttribute("data-selected", "true");
		expect(onSelectionChange).toHaveBeenLastCalledWith(
			{ nodes: [], edges: ["edge"] },
			expect.objectContaining({ reason: "item-press" }),
		);
		const root = getByRole("region");
		fireEvent.click(root);
		expect(onSelectionChange).toHaveBeenCalledTimes(3);
		expect(onSelectionChange).toHaveBeenLastCalledWith(
			{ nodes: [], edges: [] },
			expect.objectContaining({ reason: "clear-press" }),
		);
		fireEvent.click(root);
		expect(onSelectionChange).toHaveBeenCalledTimes(3);
	});

	it("does not change selection from ground drags or in pan mode", () => {
		const onSelectionChange = vi.fn();
		const { getByRole, rerender } = render(
			<Canvas graph={graph} label="Workflow" onSelectionChange={onSelectionChange} />,
		);
		const root = getByRole("region");
		fireEvent.click(getByRole("option", { name: "Start" }));
		onSelectionChange.mockClear();
		fireEvent.pointerDown(root, { clientX: 10, clientY: 10 });
		fireEvent.pointerMove(root, { clientX: 20, clientY: 10 });
		fireEvent.click(root, { clientX: 20, clientY: 10 });
		expect(getByRole("option", { name: "Start" })).toHaveAttribute("aria-selected", "true");
		expect(onSelectionChange).not.toHaveBeenCalled();
		rerender(<Canvas graph={graph} label="Workflow" mode="pan" onSelectionChange={onSelectionChange} />);
		fireEvent.click(getByRole("option", { name: "End" }));
		fireEvent.click(root);
		expect(getByRole("option", { name: "Start" })).toHaveAttribute("aria-selected", "true");
		expect(onSelectionChange).not.toHaveBeenCalled();
	});

	it("keeps controlled selection when the host refuses a request", () => {
		const onSelectionChange = vi.fn();
		const { getByRole } = render(
			<Canvas
				graph={graph}
				label="Workflow"
				selection={{ nodes: ["start"], edges: [] }}
				onSelectionChange={onSelectionChange}
			/>,
		);
		fireEvent.click(getByRole("option", { name: "End" }));
		expect(onSelectionChange).toHaveBeenCalledWith(
			{ nodes: ["end"], edges: [] },
			expect.objectContaining({ reason: "item-press" }),
		);
		expect(getByRole("option", { name: "Start" })).toHaveAttribute("aria-selected", "true");
		expect(getByRole("option", { name: "End" })).toHaveAttribute("aria-selected", "false");
	});

	it("keeps its own selection when the host cancels the change", () => {
		const { getByRole } = render(
			<Canvas graph={graph} label="Workflow" onSelectionChange={(_selection, details) => details.cancel()} />,
		);
		fireEvent.click(getByRole("option", { name: "Start" }));
		expect(getByRole("option", { name: "Start" })).toHaveAttribute("aria-selected", "false");
	});

	it("does not report a clear when only missing ids were selected", () => {
		const onSelectionChange = vi.fn();
		const { getByRole } = render(
			<Canvas
				graph={graph}
				label="Workflow"
				selection={{ nodes: ["missing"], edges: [] }}
				onSelectionChange={onSelectionChange}
			/>,
		);
		fireEvent.click(getByRole("region"));
		expect(onSelectionChange).not.toHaveBeenCalled();
	});

	it("round-trips ids with colons and ignores selections missing from the graph", () => {
		const colonGraph: WorkflowGraph = {
			nodes: [{ id: "start:one", kind: "start", title: "Colon node", position: { x: 20, y: 30 } }],
			edges: [],
		};
		const onSelectionChange = vi.fn();
		const { getByRole, rerender } = render(
			<Canvas graph={colonGraph} label="Workflow" onSelectionChange={onSelectionChange} />,
		);
		fireEvent.click(getByRole("option", { name: "Start: Colon node" }));
		expect(onSelectionChange).toHaveBeenCalledWith({ nodes: ["start:one"], edges: [] }, expect.anything());
		rerender(<Canvas graph={graph} label="Workflow" selection={{ nodes: ["missing"], edges: ["missing-edge"] }} />);
		expect(getByRole("option", { name: "Start" })).toHaveAttribute("aria-selected", "false");
	});

	it("returns a copy of node sizes and prunes removed nodes", () => {
		const ref = { current: null } as React.RefObject<CanvasHandle | null>;
		const { rerender } = render(<Canvas ref={ref} graph={graph} label="Workflow" />);
		act(() => {
			for (const observer of observers) {
				const entries = observer.targets
					.filter((target) => target.classList.contains("ts-canvas__node"))
					.map(
						(target) =>
							({
								target,
								borderBoxSize: [{ inlineSize: 180, blockSize: 80 }],
							}) as unknown as ResizeObserverEntry,
					);
				if (entries.length) observer.callback(entries, {} as ResizeObserver);
			}
		});
		const measured = ref.current?.getNodeSizes();
		expect(measured?.start).toEqual({ width: 180, height: 80 });
		if (measured) measured.start = { width: 1, height: 1 };
		expect(ref.current?.getNodeSizes().start).toEqual({ width: 180, height: 80 });
		rerender(<Canvas ref={ref} graph={{ nodes: [graph.nodes[1]!], edges: [] }} label="Workflow" />);
		expect(ref.current?.getNodeSizes()).not.toHaveProperty("start");
	});

	it("keeps existing markup unchanged when flow props are omitted", () => {
		const html = renderToStaticMarkup(<Canvas graph={graph} label="Workflow" />);
		expect(html).not.toContain("data-path=");
		expect(html).not.toContain("data-dim=");
		expect(html).not.toContain("data-paused=");
		expect(html).not.toContain("data-state=");
		expect(html).not.toContain("data-flow-dot");
		expect(html).not.toContain("data-node-state-badge");
	});

	it("highlights the full upstream and downstream path on selection and keyboard selection", () => {
		const branching: WorkflowGraph = {
			nodes: [
				{ id: "start", kind: "start", title: "Start", position: { x: 20, y: 100 } },
				{
					id: "classify",
					kind: "classify",
					title: "Classify",
					position: { x: 220, y: 100 },
					branches: ["Refund", "FAQ", "Approval"],
				},
				{ id: "refund", kind: "agent", title: "Refund", position: { x: 420, y: 20 } },
				{ id: "faq", kind: "agent", title: "FAQ", position: { x: 420, y: 100 } },
				{ id: "approval", kind: "user-approval", title: "Ask Moe", position: { x: 420, y: 180 } },
				{ id: "end", kind: "end", title: "End", position: { x: 620, y: 100 } },
			],
			edges: [
				{ id: "e-sc", from: "start", to: "classify" },
				{ id: "e-cr", from: "classify", fromPort: 0, to: "refund" },
				{ id: "e-cf", from: "classify", fromPort: 1, to: "faq" },
				{ id: "e-ca", from: "classify", fromPort: 2, to: "approval" },
				{ id: "e-re", from: "refund", to: "end" },
				{ id: "e-fe", from: "faq", to: "end" },
				{ id: "e-ae", from: "approval", to: "end" },
			],
		};
		const { container, getByRole } = render(
			<Canvas
				graph={branching}
				label="Workflow"
				highlightPath
				nodeStates={{ refund: "running", approval: "needs-you" }}
			/>,
		);
		const nodeEl = (id: string) => container.querySelector(`[data-node-id="${id}"]`) as HTMLElement;
		const edgeEl = (id: string) => container.querySelector(`[data-edge-id="${id}"]`) as SVGGElement;

		// Before selection, nothing is highlighted or dimmed.
		expect(nodeEl("start")).not.toHaveAttribute("data-path");
		expect(nodeEl("faq")).not.toHaveAttribute("data-dim");

		// Select refund via keyboard Enter.
		nodeEl("refund").focus();
		fireEvent.keyDown(nodeEl("refund"), { key: "Enter" });
		expect(nodeEl("refund")).toHaveAttribute("aria-selected", "true");
		for (const id of ["start", "classify", "refund", "end"]) {
			expect(nodeEl(id)).toHaveAttribute("data-path", "true");
			expect(nodeEl(id)).not.toHaveAttribute("data-dim");
		}
		expect(nodeEl("faq")).toHaveAttribute("data-dim", "true");
		// Needs-you node stays undimmed and announces Needs you in its accessible name.
		expect(nodeEl("approval")).not.toHaveAttribute("data-dim");
		expect(nodeEl("approval")).toHaveAttribute("data-state", "needs-you");
		expect(getByRole("option", { name: /Needs you.*Ask Moe/i })).toBe(nodeEl("approval"));

		for (const id of ["e-sc", "e-cr", "e-re"]) {
			expect(edgeEl(id)).toHaveAttribute("data-path", "true");
		}
		for (const id of ["e-cf", "e-fe", "e-ca", "e-ae"]) {
			expect(edgeEl(id)).toHaveAttribute("data-dim", "true");
		}

		// Select faq via Space; path switches to start -> classify -> faq -> end.
		nodeEl("faq").focus();
		fireEvent.keyDown(nodeEl("faq"), { key: " " });
		expect(nodeEl("faq")).toHaveAttribute("data-path", "true");
		expect(nodeEl("refund")).toHaveAttribute("data-dim", "true");
		expect(edgeEl("e-cf")).toHaveAttribute("data-path", "true");
		expect(edgeEl("e-cr")).toHaveAttribute("data-dim", "true");
	});

	for (const dir of ["ltr", "rtl"] as const) {
		for (const nodes of [["start"], ["end"], ["start", "end"]]) {
			it(`keeps busy dots aligned during ${dir} drag of ${nodes.join(", ")}`, async () => {
				const onNodeMove = vi.fn();
				const { container, getByRole } = render(
					<Canvas
						graph={graph}
						label="Workflow"
						dir={dir}
						paused
						selection={{ nodes, edges: [] }}
						onNodeMove={onNodeMove}
						edgeActivity={{ edge: 24 }}
					/>,
				);
				const node = getByRole("option", { name: nodes[0] === "start" ? "Start" : "End" });
				const path = container.querySelector(".ts-canvas__edge")!;
				const before = path.getAttribute("d");
				const assertAligned = () => {
					const dots = container.querySelectorAll<SVGElement>("[data-flow-dot]");
					expect(dots).toHaveLength(2);
					for (const dot of dots) {
						expect(dot.style.getPropertyValue("--ts-flow-path")).toBe(`path("${path.getAttribute("d")}")`);
						expect(dot.style.getPropertyValue("--ts-flow-duration")).toBe("2.4s");
					}
				};
				assertAligned();
				fireEvent.pointerDown(node, {
					pointerId: 1,
					button: 0,
					isPrimary: true,
					pointerType: "mouse",
					clientX: 10,
					clientY: 10,
				});
				fireEvent.pointerMove(document, {
					pointerId: 1,
					pointerType: "mouse",
					buttons: 1,
					clientX: 40,
					clientY: 50,
				});
				await act(async () => new Promise((resolve) => requestAnimationFrame(() => resolve(undefined))));
				expect(path.getAttribute("d")).not.toBe(before);
				expect(onNodeMove).not.toHaveBeenCalled();
				assertAligned();
				fireEvent.keyDown(node, { key: "Escape" });
				expect(path.getAttribute("d")).toBe(before);
				assertAligned();
			});
		}
	}

	it("renders travelling dots from calls per minute and pauses cleanly in LTR and RTL", () => {
		const { container, rerender, getByRole } = render(
			<Canvas
				graph={graph}
				label="Workflow"
				selection={{ nodes: ["start"], edges: [] }}
				highlightPath
				edgeActivity={{ edge: 24 }}
				nodeStates={{ end: "needs-you" }}
				locale="ar"
			/>,
		);
		const root = container.querySelector('[data-slot="workflow-canvas"]') as HTMLElement;
		expect(root).toHaveAttribute("dir", "rtl");
		expect(container.querySelector("svg g")?.getAttribute("transform")).toBe("scale(-1 1)");
		expect(container.querySelectorAll('[data-edge-dot="edge"]')).toHaveLength(2);
		expect(getByRole("option", { name: /بانتظارك/ })).toBeTruthy();

		rerender(
			<Canvas
				graph={graph}
				label="Workflow"
				selection={{ nodes: ["start"], edges: [] }}
				highlightPath
				edgeActivity={{ edge: 24 }}
				nodeStates={{ end: "needs-you" }}
				paused
				locale="ar"
			/>,
		);
		expect(root).toHaveAttribute("data-paused", "true");
		expect(container.querySelector('[data-edge-id="edge"]')).toHaveAttribute("data-paused", "true");
		expect(container.querySelector('[data-edge-id="edge"]')).not.toHaveAttribute("data-path");
		expect(container.querySelectorAll('[data-edge-dot="edge"][data-paused="true"]')).toHaveLength(2);
	});
});
