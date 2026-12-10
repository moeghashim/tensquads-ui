import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import "../openui/registry.js";
import { TensquadsRenderer } from "../openui/TensquadsRenderer.js";
import type { WorkflowGraph } from "../schemas/workflow.js";
import { ApprovalCard } from "./ApprovalCard/ApprovalCard.js";
import { BulkGeneration } from "./BulkGeneration/BulkGeneration.js";
import { Button } from "./Button/Button.js";
import { Canvas } from "./Canvas/Canvas.js";
import { Chat, ChatComposer } from "./Chat/Chat.js";
import { Inspector } from "./Inspector/Inspector.js";
import { MenuItem } from "./Menu/Menu.js";
import { OwnerMessageView } from "./OwnerMessage/OwnerMessage.js";
import { DEFAULT_PALETTE_SECTIONS, Palette } from "./Palette/Palette.js";
import { RecordTable } from "./RecordTable/RecordTable.js";
import { WorkflowCard } from "./WorkflowCard/WorkflowCard.js";

let allowDecision = false;
let approvalWait: Promise<boolean> | undefined;
const seenSteps: Array<{ ref: string; action: string; confirm?: string }> = [];

const agent = createAgent({
	allow: (step) => {
		seenSteps.push({ ref: step.ref, action: step.action, confirm: step.confirm });
		return step.confirm && approvalWait ? approvalWait : !step.confirm || allowDecision;
	},
});

const originalResizeObserver = globalThis.ResizeObserver;
const popoverStyle = document.createElement("style");

beforeAll(() => {
	popoverStyle.textContent = "[popover] { display: block !important; }";
	document.head.append(popoverStyle);
	Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { configurable: true, value: vi.fn() });
	Object.defineProperty(Element.prototype, "getAnimations", { configurable: true, value: () => [] });
	if (!globalThis.ResizeObserver) {
		globalThis.ResizeObserver = class ResizeObserver {
			observe() {}
			unobserve() {}
			disconnect() {}
		};
	}
});

afterAll(() => {
	popoverStyle.remove();
	globalThis.ResizeObserver = originalResizeObserver;
});

afterEach(() => {
	allowDecision = false;
	approvalWait = undefined;
	seenSteps.length = 0;
	cleanup();
});

describe("With allow, step.confirm carries the confirmation sentence", () => {
	it.each([
		{ locale: "en", decision: "approve" },
		{ locale: "en", decision: "reject" },
		{ locale: "ar", decision: "approve" },
		{ locale: "ar", decision: "reject" },
	] as const)("ApprovalCard confirms $decision in $locale", async ({ locale, decision }) => {
		const onDecision = vi.fn();
		render(
			<ApprovalCard
				locale={locale}
				request={{
					approvalId: "ap-1",
					action: "refund",
					content: locale === "ar" ? "استرداد الطلب ١٠٤٢" : "Refund order #1042",
					contentHash: "hash-1",
					rule: "refund_limit",
					limit: 100_000_000,
					amount: 42_000_000,
					bot: "bot-1",
					taskId: "T-1042",
				}}
				actionLabels={{ refund: locale === "ar" ? "إصدار استرداد" : "Issue refund" }}
				onDecision={onDecision}
			/>,
		);

		allowDecision = true;
		const actionLabel =
			decision === "approve" ? (locale === "ar" ? "موافقة" : "Approve") : locale === "ar" ? "رفض" : "Decline";
		const res = await agent.act({ steps: [{ ref: actionLabel, action: "press" }] });
		expect(res.ok, res.error?.message).toBe(true);
		expect(onDecision).toHaveBeenCalledTimes(1);
		expect(onDecision.mock.calls[0]?.[0]).toEqual(expect.objectContaining({ decision }));
		const sentences = {
			en: {
				approve: "Approve Issue refund ($42.00), Task T-1042",
				reject: "Decline Issue refund ($42.00), Task T-1042",
			},
			ar: {
				approve: "الموافقة على إصدار استرداد (‏٤٢٫٠٠ US$), المهمة T-1042",
				reject: "رفض إصدار استرداد (‏٤٢٫٠٠ US$), المهمة T-1042",
			},
		};
		expect(seenSteps.at(-1)?.confirm).toBe(sentences[locale][decision]);
	});

	it.each(["row", "bulk"] as const)("RecordTable %s delete carries its exact sentence", async (target) => {
		const onDelete = vi.fn();
		render(
			<RecordTable
				aria-label="Catalog"
				data={[{ id: "p1", name: "Leather Jacket" }]}
				getRowId={(row) => row.id}
				columns={[{ id: "name", header: "Product", type: "text", accessor: (row) => row.name }]}
				defaultSelection={["p1"]}
				selectionBar={({ rowIds }) => (
					<Button data-agent-confirm="Delete 1 products" onClick={() => onDelete(rowIds)}>
						Delete selected
					</Button>
				)}
				rowMenu={({ rowIds }) => (
					<MenuItem data-agent-confirm="Delete 1 product" onSelect={() => onDelete(rowIds)}>
						Delete product
					</MenuItem>
				)}
			/>,
		);
		allowDecision = true;
		if (target === "row") {
			fireEvent.contextMenu(screen.getByRole("gridcell", { name: "Leather Jacket" }));
			await screen.findByRole("menuitem", { name: "Delete product" });
		}
		const rowMenu = agent.snapshot().find((entry) => !entry.offPage && entry.component === "menu" && entry.open);
		if (target === "row") expect(rowMenu).toBeDefined();
		const result = await agent.act({
			steps: [
				target === "row"
					? { ref: rowMenu!.ref, action: "press", args: ["Delete product"] }
					: { ref: "Delete selected", action: "press" },
			],
		});
		expect(result.ok, result.error?.message).toBe(true);
		expect(seenSteps.at(-1)?.confirm).toBe(target === "row" ? "Delete 1 product" : "Delete 1 products");
		expect(onDelete).toHaveBeenCalledWith(["p1"]);
	});

	it("OpenUI Menu carries the sentence and dispatches the approved action", async () => {
		const onAction = vi.fn();
		document.addEventListener("tensquads:menu-action", onAction);
		try {
			render(
				<TensquadsRenderer
					stream={'root = Menu("Row actions", [{ label: "Archive", value: "archive", danger: true }])'}
				/>,
			);
			await screen.findByRole("button", { name: "Row actions" });
			allowDecision = true;
			const result = await agent.act({ steps: [{ ref: "Row actions", action: "press", args: ["Archive"] }] });
			expect(result.ok, result.error?.message).toBe(true);
			expect(seenSteps.at(-1)?.confirm).toBe("Archive");
			expect(onAction).toHaveBeenCalledWith(expect.objectContaining({ detail: { value: "archive" } }));
		} finally {
			document.removeEventListener("tensquads:menu-action", onAction);
		}
	});

	it("OpenUI Dialog carries the sentence and closes after approval", async () => {
		render(
			<TensquadsRenderer
				stream={
					'root = Dialog("Review", "Delete draft", "Review this draft.", "This cannot be undone.", "Cancel", "Delete forever", true)'
				}
			/>,
		);
		await screen.findByRole("button", { name: "Review" });
		allowDecision = true;
		const result = await agent.act({ steps: [{ ref: "Review", action: "press", args: ["Delete forever"] }] });
		expect(result.ok, result.error?.message).toBe(true);
		expect(seenSteps.at(-1)?.confirm).toBe("Delete draft");
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
	});

	it("BulkGeneration Apply carries the exact sentence and applies rows", async () => {
		const onApply = vi.fn();
		render(
			<BulkGeneration
				title="Product descriptions"
				instruction="Two short sentences."
				agent="rio"
				defaultStatus="review"
				rows={[{ id: "r1", name: "Jacket", status: "done" }]}
				onApply={onApply}
			/>,
		);
		allowDecision = true;
		const result = await agent.act({ steps: [{ ref: "Apply 1", action: "press" }] });
		expect(result.ok, result.error?.message).toBe(true);
		expect(seenSteps.at(-1)?.confirm).toBe('Apply 1 change for "Product descriptions"');
		expect(onApply).toHaveBeenCalledTimes(1);
	});

	it("Inspector delete passes confirm sentence naming the inspected node", async () => {
		const onDelete = vi.fn();
		render(<Inspector title="Review order" description="Agent step" fields={[]} onDelete={onDelete} />);
		allowDecision = true;
		const res = await agent.act({ steps: [{ ref: "Delete", action: "press" }] });
		expect(res.ok, res.error?.message).toBe(true);
		expect(onDelete).toHaveBeenCalledTimes(1);
		expect(seenSteps.at(-1)?.confirm).toBe('Delete "Review order"');
	});

	it("WorkflowCard Unpublish and Delete pass confirm sentences naming the workflow", async () => {
		const onAction = vi.fn();
		render(
			<WorkflowCard
				name="Order review"
				status="live"
				meta="Updated today"
				stats={[
					{ label: "Runs", value: "120" },
					{ label: "Pass", value: "98%" },
					{ label: "Last", value: "2m" },
				]}
				graph={{
					nodes: [{ id: "n1", kind: "start", title: "Start", position: { x: 0, y: 0 } }],
					edges: [],
				}}
				href="/nodes/order-review"
				onAction={onAction}
			/>,
		);

		allowDecision = true;
		const unpub = await agent.act({
			steps: [{ ref: "Actions for Order review", action: "press", args: ["Unpublish"] }],
		});
		expect(unpub.ok, unpub.error?.message).toBe(true);
		expect(seenSteps.some((s) => s.confirm?.includes("Order review"))).toBe(true);

		seenSteps.length = 0;
		const del = await agent.act({
			steps: [{ ref: "Actions for Order review", action: "press", args: ["Delete"] }],
		});
		expect(del.ok, del.error?.message).toBe(true);
		expect(seenSteps.some((s) => s.confirm?.includes("Order review"))).toBe(true);
		expect(onAction).toHaveBeenCalledWith("unpublish");
		expect(onAction).toHaveBeenCalledWith("delete");
	});

	it("RecordTable currency edit carries confirm while text edit needs no confirm", async () => {
		const onCellCommit = vi.fn();
		render(
			<RecordTable
				aria-label="Catalog"
				data={[{ id: "p1", name: "Leather Jacket", price: 420 }]}
				getRowId={(r) => r.id}
				columns={[
					{ id: "name", header: "Product", type: "text", accessor: (r) => r.name, editable: true },
					{
						id: "price",
						header: "Price",
						type: "currency",
						currency: "SAR",
						accessor: (r) => r.price,
						editable: true,
					},
				]}
				onCellCommit={onCellCommit}
			/>,
		);

		// Ordinary text column edit succeeds even with allowDecision = false.
		const nameCell = document.querySelector<HTMLElement>('[data-col="name"]');
		expect(nameCell).not.toBeNull();
		fireEvent.click(nameCell!);
		const textRes = await agent.act({
			steps: [{ ref: "Product for Leather Jacket", action: "setValue", args: ["Wool Coat"] }],
		});
		expect(textRes.ok, textRes.error?.message).toBe(true);
		expect(seenSteps.at(-1)?.confirm).toBeUndefined();

		// Currency column edit carries step.confirm.
		seenSteps.length = 0;
		allowDecision = true;
		const priceCell = document.querySelector<HTMLElement>('[data-col="price"]');
		expect(priceCell).not.toBeNull();
		fireEvent.click(priceCell!);
		const priceRes = await agent.act({
			steps: [{ ref: "Price for Leather Jacket", action: "setValue", args: ["199"] }],
		});
		expect(priceRes.ok, priceRes.error?.message).toBe(true);
		expect(seenSteps.at(-1)?.confirm).toBe("Edit Price for Leather Jacket");
	});
});

describe("Canvas and Palette agent actions and readable snapshots", () => {
	const graph: WorkflowGraph = {
		nodes: [
			{ id: "n1", kind: "start", title: "Start", position: { x: 0, y: 0 } },
			{ id: "n2", kind: "agent", title: "Review order", position: { x: 240, y: 0 } },
			{ id: "n3", kind: "agent", title: "Order review", position: { x: 240, y: 120 } },
			{ id: "n4", kind: "end", title: "Finish", position: { x: 480, y: 0 } },
		],
		edges: [{ id: "e1", from: "n1", to: "n2" }],
	};

	it("lists node titles and connections in snapshot and resolves titles, ids, and ambiguity", async () => {
		const onSelectionChange = vi.fn();
		const onNodeMove = vi.fn();
		const onConnect = vi.fn();
		const onDelete = vi.fn();
		render(
			<Canvas
				graph={graph}
				label="Support flow"
				onSelectionChange={onSelectionChange}
				onNodeMove={onNodeMove}
				onConnect={onConnect}
				onDelete={onDelete}
			/>,
		);

		const snap = agent.snapshot().find((entry) => !entry.offPage && entry.component === "workflow-canvas");
		expect(snap?.label).toBe("Support flow");
		expect(snap?.nodes).toEqual([
			{ id: "n1", title: "Start", kind: "start", x: 0, y: 0 },
			{ id: "n2", title: "Review order", kind: "agent", x: 240, y: 0 },
			{ id: "n3", title: "Order review", kind: "agent", x: 240, y: 120 },
			{ id: "n4", title: "Finish", kind: "end", x: 480, y: 0 },
		]);
		expect(snap?.connections).toEqual([{ id: "e1", from: "Start", to: "Review order" }]);

		// Select, move, connect by title (case-insensitive)
		const actRes = await agent.act({
			steps: [
				{ ref: snap!.ref, action: "select", args: [["finish"]] },
				{ ref: snap!.ref, action: "move", args: ["finish", 520, 40] },
				{ ref: snap!.ref, action: "connect", args: ["n2", "finish"] },
			],
		});
		expect(actRes.ok, actRes.error?.message).toBe(true);
		expect(onSelectionChange).toHaveBeenCalledWith({ nodes: ["n4"], edges: [] }, expect.anything());
		expect(onNodeMove).toHaveBeenCalledWith("n4", { x: 520, y: 40 }, expect.anything());
		expect(onConnect).toHaveBeenCalledWith({ from: "n2", to: "n4" }, expect.anything());

		// Ambiguous title ("review" matches both "Review order" and "Order review") is refused
		const ambig = await agent.act({
			steps: [{ ref: snap!.ref, action: "move", args: ["review", 300, 50] }],
		});
		expect(ambig.ok).toBe(false);
		expect(ambig.error?.message).toContain("matches 2 nodes");

		allowDecision = true;
		const rem = await agent.act({
			steps: [{ ref: "Delete from Support flow", action: "remove" }],
		});
		expect(rem.ok, rem.error?.message).toBe(true);
		expect(seenSteps.at(-1)?.confirm).toBe("Delete Finish from Support flow");
		expect(onDelete).toHaveBeenCalledWith({ nodes: ["n4"], edges: [] }, expect.anything());
	});

	it.each([
		{ locale: "en", nodes: ["Start"], edges: [], sentence: "Delete Start from Support flow", ids: ["n1"] },
		{ locale: "en", nodes: [], edges: ["e1"], sentence: "Delete 1 connection from Support flow", ids: [] },
		{ locale: "ar", nodes: [], edges: ["e1"], sentence: "حذف اتصال واحد من Support flow", ids: [] },
		{
			locale: "en",
			nodes: ["n1", "n2", "n4"],
			edges: [],
			sentence: "Delete Start, Review order and Finish from Support flow",
			ids: ["n1", "n2", "n4"],
		},
		{
			locale: "ar",
			nodes: ["n1", "n2", "n4"],
			edges: [],
			sentence: "حذف Start وReview order وFinish من Support flow",
			ids: ["n1", "n2", "n4"],
		},
		{
			locale: "en",
			nodes: ["Start", "Finish"],
			edges: [],
			sentence: "Delete Start and Finish from Support flow",
			ids: ["n1", "n4"],
		},
		{
			locale: "en",
			nodes: ["Start"],
			edges: ["e1"],
			sentence: "Delete Start and 1 connection from Support flow",
			ids: ["n1"],
		},
		{
			locale: "ar",
			nodes: ["Start"],
			edges: ["e1"],
			sentence: "حذف Start واتصال واحد من Support flow",
			ids: ["n1"],
		},
		{
			locale: "ar",
			nodes: ["Start", "Finish"],
			edges: [],
			sentence: "حذف Start وFinish من Support flow",
			ids: ["n1", "n4"],
		},
	] satisfies Array<{ locale: "en" | "ar"; nodes: string[]; edges: string[]; sentence: string; ids: string[] }>)(
		"confirms the selected nodes and edges: $sentence",
		async ({ locale, nodes, edges, sentence, ids }) => {
			const onDelete = vi.fn();
			render(<Canvas graph={graph} label="Support flow" locale={locale} onDelete={onDelete} />);
			const canvas = agent.snapshot().find((entry) => !entry.offPage && entry.component === "workflow-canvas");
			expect(canvas).toBeDefined();
			const selected = await agent.act({ steps: [{ ref: canvas!.ref, action: "select", args: [nodes, edges] }] });
			expect(selected.ok, selected.error?.message).toBe(true);
			allowDecision = true;
			const removed = await agent.act({
				steps: [{ ref: locale === "ar" ? "حذف من Support flow" : "Delete from Support flow", action: "remove" }],
			});
			expect(removed.ok, removed.error?.message).toBe(true);
			expect(seenSteps.at(-1)?.confirm).toBe(sentence);
			expect(onDelete).toHaveBeenCalledExactlyOnceWith({ nodes: ids, edges }, expect.anything());
		},
	);

	it.each([
		{ locale: "en", nodes: [], edges: ["e1", "e2"], sentence: "Delete 2 connections from Support flow" },
		{ locale: "ar", nodes: [], edges: ["e1", "e2"], sentence: "حذف اتصالين من Support flow" },
		{ locale: "ar", nodes: ["n1"], edges: ["e1", "e2"], sentence: "حذف Start واتصالين من Support flow" },
		{ locale: "ar", nodes: ["n1"], edges: ["e1", "e2", "e3"], sentence: "حذف Start و٣ اتصالات من Support flow" },
		{ locale: "ar", nodes: [], edges: ["e1", "e2", "e3"], sentence: "حذف ٣ اتصالات من Support flow" },
	] satisfies Array<{ locale: "en" | "ar"; nodes: string[]; edges: string[]; sentence: string }>)(
		"counts multiple selected connections: $sentence",
		async ({ locale, nodes, edges, sentence }) => {
			const onDelete = vi.fn();
			const connectedGraph: WorkflowGraph = {
				...graph,
				edges: [...graph.edges, { id: "e2", from: "n2", to: "n4" }, { id: "e3", from: "n3", to: "n4" }],
			};
			render(<Canvas graph={connectedGraph} label="Support flow" locale={locale} onDelete={onDelete} />);
			const canvas = agent.snapshot().find((entry) => !entry.offPage && entry.component === "workflow-canvas");
			expect(canvas).toBeDefined();
			const selected = await agent.act({
				steps: [{ ref: canvas!.ref, action: "select", args: [nodes, edges] }],
			});
			expect(selected.ok, selected.error?.message).toBe(true);
			allowDecision = true;
			const removed = await agent.act({
				steps: [{ ref: locale === "ar" ? "حذف من Support flow" : "Delete from Support flow", action: "remove" }],
			});
			expect(removed.ok, removed.error?.message).toBe(true);
			expect(seenSteps.at(-1)?.confirm).toBe(sentence);
			expect(onDelete).toHaveBeenCalledExactlyOnceWith({ nodes, edges }, expect.anything());
		},
	);

	it.each([
		{ count: 10, sentence: "حذف ١٠ اتصالات من Support flow" },
		{ count: 11, sentence: "حذف ١١ اتصالًا من Support flow" },
	])("uses Arabic connection count grammar: $sentence", async ({ count, sentence }) => {
		const onDelete = vi.fn();
		const nodes: WorkflowGraph["nodes"] = Array.from({ length: count }, (_, index) => ({
			id: `target-${index}`,
			kind: "agent",
			title: `Target ${index}`,
			position: { x: 240, y: index * 120 },
		}));
		const edges = nodes.map((node, index) => ({ id: `edge-${index}`, from: "n1", to: node.id }));
		const edgeIds = edges.map((edge) => edge.id);
		render(
			<Canvas
				graph={{ nodes: [graph.nodes[0]!, ...nodes], edges }}
				label="Support flow"
				locale="ar"
				selection={{ nodes: [], edges: edgeIds }}
				onDelete={onDelete}
			/>,
		);
		allowDecision = true;
		const removed = await agent.act({ steps: [{ ref: "حذف من Support flow", action: "remove" }] });
		expect(removed.ok, removed.error?.message).toBe(true);
		expect(seenSteps.at(-1)?.confirm).toBe(sentence);
		expect(onDelete).toHaveBeenCalledExactlyOnceWith({ nodes: [], edges: edgeIds }, expect.anything());
	});

	it.each([{ args: ["Finish"] }, { args: [undefined] }, { args: [[], ["e1"]] }])(
		"refuses removal arguments $args without deleting another target",
		async ({ args }) => {
			const onDelete = vi.fn();
			render(
				<Canvas graph={graph} label="Support flow" selection={{ nodes: ["n1"], edges: [] }} onDelete={onDelete} />,
			);
			allowDecision = true;
			const removed = await agent.act({ steps: [{ ref: "Delete from Support flow", action: "remove", args }] });
			expect(removed.ok).toBe(false);
			expect(removed.error?.message).toContain(
				"remove() deletes the current selection. Select the steps or connections first with select(nodes, edges), then call remove().",
			);
			expect(onDelete).not.toHaveBeenCalled();
		},
	);

	it.each(["en", "ar"] as const)("guides selection without deleting when empty in %s", async (locale) => {
		const onDelete = vi.fn();
		render(<Canvas graph={graph} label="Support flow" locale={locale} onDelete={onDelete} />);
		allowDecision = true;
		await agent.act({
			steps: [{ ref: locale === "ar" ? "حذف من Support flow" : "Delete from Support flow", action: "remove" }],
		});
		expect(seenSteps.at(-1)?.confirm).toBe(
			locale === "ar" ? "حدّد خطوات لحذفها من Support flow" : "Select steps to delete from Support flow",
		);
		expect(onDelete).not.toHaveBeenCalled();
	});

	it("never deletes a new selection while approval of the old selection is pending", async () => {
		const onDelete = vi.fn();
		const view = render(
			<Canvas graph={graph} label="Support flow" selection={{ nodes: ["n1"], edges: [] }} onDelete={onDelete} />,
		);
		let approve!: (value: boolean) => void;
		approvalWait = new Promise<boolean>((resolve) => {
			approve = resolve;
		});
		const removal = agent.act({ steps: [{ ref: "Delete from Support flow", action: "remove" }] });
		await waitFor(() => expect(seenSteps.at(-1)?.confirm).toBe("Delete Start from Support flow"));
		view.rerender(
			<Canvas graph={graph} label="Support flow" selection={{ nodes: ["n4"], edges: [] }} onDelete={onDelete} />,
		);
		const replacement = agent
			.snapshot()
			.find((entry) => !entry.offPage && entry.component === "workflow-canvas-remove");
		expect(replacement?.confirm).toBe("Delete Finish from Support flow");
		approve(true);
		await removal;
		for (const [target] of onDelete.mock.calls) {
			expect(target).toEqual({ nodes: ["n1"], edges: [] });
		}
	});

	it("Palette exposes insert(kind) and lists available kinds in snapshot", async () => {
		const onInsert = vi.fn();
		render(<Palette label="Node palette" sections={DEFAULT_PALETTE_SECTIONS.en} onInsert={onInsert} />);

		const snap = agent.snapshot().find((entry) => !entry.offPage && entry.component === "workflow-palette");
		expect(snap?.label).toBe("Node palette");
		expect(snap?.actions).toEqual(["insert"]);
		expect(snap?.more).toBe(12);
		const queried = await agent.query({ within: "Node palette" });
		expect(Array.isArray(queried)).toBe(true);
		if (Array.isArray(queried)) {
			expect(queried[0]?.items?.some((item) => item.value === "agent")).toBe(true);
		}

		const res = await agent.act({
			steps: [
				{ ref: "Node palette", action: "insert", args: ["agent"] },
				{ ref: "Node palette", action: "insert", args: ["if-else"] },
			],
		});
		expect(res.ok, res.error?.message).toBe(true);
		expect(onInsert).toHaveBeenNthCalledWith(1, "agent", { source: "agent" });
		expect(onInsert).toHaveBeenNthCalledWith(2, "if-else", { source: "agent" });
		const unknown = await agent.act({ steps: [{ ref: "Node palette", action: "insert", args: ["If / else"] }] });
		expect(unknown.ok).toBe(false);
		expect(unknown.error?.message).toContain('No node kind "If / else"');
		expect(unknown.error?.message).toContain("Available kinds:");
		expect(unknown.error?.message).toContain("if-else");
		expect(onInsert).toHaveBeenCalledTimes(2);
	});
});

describe("Chat composer and OwnerMessage answers stay ordinary actions without confirm", () => {
	it("runs ChatComposer and OwnerMessage question answers with allow: (step) => !step.confirm", async () => {
		const onSend = vi.fn();
		const onCommand = vi.fn();
		render(
			<Chat aria-label="Squad chat">
				<OwnerMessageView
					messages={[
						{
							seq: 1,
							at: "2026-12-09T12:00:00Z",
							type: "question",
							questionId: "q-9",
							text: "Choose a shipping partner",
							options: ["Aramex", "SMSA"],
						},
					]}
					onCommand={onCommand}
				/>
				<ChatComposer onSend={onSend} />
				<Button onClick={vi.fn()}>Help</Button>
			</Chat>,
		);

		// allowDecision is false, so any step with step.confirm would be refused.
		const res = await agent.act({
			steps: [
				{ ref: "Aramex", action: "press" },
				{ ref: "Message", action: "setValue", args: ["Ship express orders first"] },
				{ ref: "Send", action: "press" },
			],
		});
		expect(res.ok, res.error?.message).toBe(true);
		expect(seenSteps.every((step) => step.confirm === undefined)).toBe(true);
		expect(onCommand).toHaveBeenCalledWith(
			expect.objectContaining({ type: "OwnerAnswer", questionId: "q-9", text: "Aramex" }),
		);
		expect(onSend).toHaveBeenCalledWith("Ship express orders first");
	});
});
