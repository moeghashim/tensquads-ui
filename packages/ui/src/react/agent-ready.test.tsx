import { cleanup, fireEvent, render } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import type { WorkflowGraph } from "../schemas/workflow.js";
import { ApprovalCard } from "./ApprovalCard/ApprovalCard.js";
import { Button } from "./Button/Button.js";
import { Canvas } from "./Canvas/Canvas.js";
import { Chat, ChatComposer } from "./Chat/Chat.js";
import { Inspector } from "./Inspector/Inspector.js";
import { OwnerMessageView } from "./OwnerMessage/OwnerMessage.js";
import { DEFAULT_PALETTE_SECTIONS, Palette } from "./Palette/Palette.js";
import { RecordTable } from "./RecordTable/RecordTable.js";
import { WorkflowCard } from "./WorkflowCard/WorkflowCard.js";

let allowDecision = false;
const seenSteps: Array<{ ref: string; action: string; confirm?: string }> = [];

const agent = createAgent({
	allow: (step) => {
		seenSteps.push({ ref: step.ref, action: step.action, confirm: step.confirm });
		return !step.confirm || allowDecision;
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
	seenSteps.length = 0;
	cleanup();
});

describe("With allow, step.confirm carries the confirmation sentence", () => {
	it.each(["en", "ar"] as const)("ApprovalCard passes localized confirm sentence in %s", async (locale) => {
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
		const approveLabel = locale === "ar" ? "موافقة" : "Approve";
		const res = await agent.act({ steps: [{ ref: approveLabel, action: "press" }] });
		expect(res.ok, res.error?.message).toBe(true);
		expect(onDecision).toHaveBeenCalledTimes(1);
		const step = seenSteps.find((s) => s.action === "press");
		expect(step?.confirm).toContain("T-1042");
		expect(step?.confirm).toContain(locale === "ar" ? "إصدار استرداد" : "Issue refund");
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
				{ ref: "Support flow", action: "select", args: [["finish"]] },
				{ ref: "Support flow", action: "move", args: ["finish", 520, 40] },
				{ ref: "Support flow", action: "connect", args: ["n2", "finish"] },
			],
		});
		expect(actRes.ok, actRes.error?.message).toBe(true);
		expect(onSelectionChange).toHaveBeenCalledWith({ nodes: ["n4"], edges: [] }, expect.anything());
		expect(onNodeMove).toHaveBeenCalledWith("n4", { x: 520, y: 40 }, expect.anything());
		expect(onConnect).toHaveBeenCalledWith({ from: "n2", to: "n4" }, expect.anything());

		// Ambiguous title ("review" matches both "Review order" and "Order review") is refused
		const ambig = await agent.act({
			steps: [{ ref: "Support flow", action: "move", args: ["review", 300, 50] }],
		});
		expect(ambig.ok).toBe(false);
		expect(ambig.error?.message).toContain("matches 2 nodes");

		// Remove carries confirm sentence and resolves title
		allowDecision = true;
		const rem = await agent.act({
			steps: [{ ref: "Delete from Support flow", action: "remove", args: [["Finish"]] }],
		});
		expect(rem.ok, rem.error?.message).toBe(true);
		expect(seenSteps.at(-1)?.confirm).toBe("Delete Finish from Support flow");
		expect(onDelete).toHaveBeenCalledWith({ nodes: ["n4"], edges: [] }, expect.anything());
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
				{ ref: "Node palette", action: "insert", args: ["If / else"] },
			],
		});
		expect(res.ok, res.error?.message).toBe(true);
		expect(onInsert).toHaveBeenNthCalledWith(1, "agent", { source: "agent" });
		expect(onInsert).toHaveBeenNthCalledWith(2, "if-else", { source: "agent" });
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
