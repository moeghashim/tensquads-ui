import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import "../openui/registry.js";
import { TensquadsRenderer } from "../openui/TensquadsRenderer.js";
import type { WorkflowGraph } from "../schemas/workflow.js";
import { ApprovalCard } from "./ApprovalCard/ApprovalCard.js";
import { BulkGeneration } from "./BulkGeneration/BulkGeneration.js";
import { Button } from "./Button/Button.js";
import { Canvas } from "./Canvas/Canvas.js";
import { Inspector } from "./Inspector/Inspector.js";
import { MenuItem } from "./Menu/Menu.js";
import { RecordTable } from "./RecordTable/RecordTable.js";
import { SplitButton } from "./SplitButton/SplitButton.js";
import { WorkflowCard } from "./WorkflowCard/WorkflowCard.js";

const agent = createAgent();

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
	cleanup();
});

const sampleGraph: WorkflowGraph = {
	nodes: [
		{ id: "n1", kind: "start", title: "Start", position: { x: 0, y: 0 } },
		{ id: "n2", kind: "agent", title: "Review order", position: { x: 240, y: 0 } },
	],
	edges: [{ id: "e1", from: "n1", to: "n2" }],
};

describe("Without allow, destructive and money actions fail with UI SDK Needs a person", () => {
	it.each(["en", "ar"] as const)("refuses ApprovalCard approve and decline in %s without allow", async (locale) => {
		const onDecision = vi.fn();
		render(
			<ApprovalCard
				locale={locale}
				request={{
					approvalId: "ap-1",
					action: "refund",
					content: "Refund order #1042",
					contentHash: "hash-1",
					rule: "refund_limit",
					limit: 100_000_000,
					amount: 42_000_000,
					bot: "bot-1",
					taskId: "T-1042",
				}}
				actionLabels={{ refund: "Issue refund" }}
				onDecision={onDecision}
			/>,
		);

		const approveRes = await agent.act({ steps: [{ ref: locale === "ar" ? "موافقة" : "Approve", action: "press" }] });
		expect(approveRes.ok).toBe(false);
		expect(approveRes.error?.message).toMatch(/needs a person/i);
		expect(approveRes.error?.message).toContain("Issue refund");
		expect(approveRes.error?.message).toContain(locale === "ar" ? "٤٢٫٠٠" : "$42.00");
		expect(approveRes.error?.message).toContain("T-1042");

		const declineRes = await agent.act({ steps: [{ ref: locale === "ar" ? "رفض" : "Decline", action: "press" }] });
		expect(declineRes.ok).toBe(false);
		expect(declineRes.error?.message).toMatch(/needs a person/i);
		expect(declineRes.error?.message).toContain("T-1042");
		expect(onDecision).not.toHaveBeenCalled();
	});

	it("refuses Inspector delete without allow", async () => {
		const onDelete = vi.fn();
		render(<Inspector title="Review order" description="Agent step" fields={[]} onDelete={onDelete} />);
		const res = await agent.act({ steps: [{ ref: "Delete", action: "press" }] });
		expect(res.ok).toBe(false);
		expect(res.error?.message).toMatch(/needs a person/i);
		expect(res.error?.message).toContain("Review order");
		expect(onDelete).not.toHaveBeenCalled();
	});

	it("refuses WorkflowCard Delete and Unpublish without allow", async () => {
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
				graph={sampleGraph}
				href="/nodes/order-review"
				onAction={onAction}
			/>,
		);

		const unpublishRes = await agent.act({
			steps: [{ ref: "Actions for Order review", action: "press", args: ["Unpublish"] }],
		});
		expect(unpublishRes.ok).toBe(false);
		expect(unpublishRes.error?.message).toMatch(/needs a person/i);
		expect(unpublishRes.error?.message).toContain("Order review");

		const deleteRes = await agent.act({
			steps: [{ ref: "Actions for Order review", action: "press", args: ["Delete"] }],
		});
		expect(deleteRes.ok).toBe(false);
		expect(deleteRes.error?.message).toMatch(/needs a person/i);
		expect(deleteRes.error?.message).toContain("Order review");
		expect(onAction).not.toHaveBeenCalled();
	});

	it("refuses Canvas remove without allow while select still works", async () => {
		const onDelete = vi.fn();
		const onSelectionChange = vi.fn();
		render(
			<Canvas
				graph={sampleGraph}
				label="Order workflow"
				onSelectionChange={onSelectionChange}
				onDelete={onDelete}
			/>,
		);

		const canvas = agent.snapshot().find((entry) => !entry.offPage && entry.component === "workflow-canvas");
		expect(canvas).toBeDefined();
		const selectRes = await agent.act({
			steps: [{ ref: canvas!.ref, action: "select", args: [["Review order"]] }],
		});
		expect(selectRes.ok, selectRes.error?.message).toBe(true);

		const removeRes = await agent.act({
			steps: [{ ref: "Delete from Order workflow", action: "remove" }],
		});
		expect(removeRes.ok).toBe(false);
		expect(removeRes.error?.message).toMatch(/needs a person/i);
		expect(removeRes.error?.message).toContain("Order workflow");
		expect(onDelete).not.toHaveBeenCalled();
	});

	it("refuses RecordTable currency cell edit, row delete, and bulk delete without allow", async () => {
		const onCellCommit = vi.fn();
		const onDelete = vi.fn();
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
				defaultSelection={["p1"]}
				onCellCommit={onCellCommit}
				selectionBar={({ rowIds }) => (
					<Button
						variant="danger"
						size="sm"
						data-agent-confirm={`Delete ${rowIds.length} products`}
						onClick={() => onDelete(rowIds)}
					>
						Delete selected
					</Button>
				)}
				rowMenu={({ rowIds }) => (
					<MenuItem data-agent-confirm={`Delete ${rowIds.length} product`} onSelect={() => onDelete(rowIds)}>
						Delete product
					</MenuItem>
				)}
			/>,
		);

		fireEvent.contextMenu(screen.getByRole("gridcell", { name: "Leather Jacket" }));
		await screen.findByRole("menuitem", { name: "Delete product" });
		const rowMenu = agent.snapshot().find((entry) => !entry.offPage && entry.component === "menu" && entry.open);
		expect(rowMenu).toBeDefined();
		const rowRes = await agent.act({
			steps: [{ ref: rowMenu!.ref, action: "press", args: ["Delete product"] }],
		});
		expect(rowRes.ok).toBe(false);
		expect(rowRes.error?.message).toMatch(/needs a person/i);
		expect(rowRes.error?.message).toContain("Delete 1 product");
		const remainingItem = screen.queryByRole("menuitem", { name: "Delete product" });
		if (remainingItem) fireEvent.keyDown(remainingItem, { key: "Escape" });

		const bulkRes = await agent.act({ steps: [{ ref: "Delete selected", action: "press" }] });
		expect(bulkRes.ok).toBe(false);
		expect(bulkRes.error?.message).toMatch(/needs a person/i);
		expect(bulkRes.error?.message).toContain("Delete 1 products");

		const priceCell = screen.getByRole("gridcell", { name: /420/ });
		fireEvent.click(priceCell);

		const priceEditRes = await agent.act({
			steps: [{ ref: "Price for Leather Jacket", action: "setValue", args: ["199"] }],
		});
		expect(priceEditRes.ok).toBe(false);
		expect(priceEditRes.error?.message).toMatch(/needs a person/i);
		expect(priceEditRes.error?.message).toContain("Edit Price for Leather Jacket");
		expect(onDelete).not.toHaveBeenCalled();
	});

	it("refuses destructive OpenUI Menu item and SplitButton destructive item without allow", async () => {
		render(
			<div>
				<TensquadsRenderer
					stream={'root = Menu("Row actions", [{ label: "Archive", value: "archive", danger: true }])'}
					locale="en"
				/>
				<SplitButton
					label="Publish"
					menuLabel="Publish options"
					items={[{ value: "delete", label: "Delete draft", destructive: true }]}
				/>
			</div>,
		);
		await act(async () => {
			await Promise.resolve();
		});

		const menuRes = await agent.act({ steps: [{ ref: "Row actions", action: "press", args: ["Archive"] }] });
		expect(menuRes.ok).toBe(false);
		expect(menuRes.error?.message).toMatch(/needs a person/i);

		const splitRes = await agent.act({
			steps: [{ ref: "Publish options", action: "press", args: ["Delete draft"] }],
		});
		expect(splitRes.ok).toBe(false);
		expect(splitRes.error?.message).toMatch(/needs a person/i);
	});

	it("refuses destructive OpenUI Dialog confirmation without allow", async () => {
		render(
			<TensquadsRenderer
				stream={
					'root = Dialog("Review", "Delete draft", "Review this draft.", "This cannot be undone.", "Cancel", "Delete forever", true)'
				}
			/>,
		);
		await screen.findByRole("button", { name: "Review" });
		const result = await agent.act({ steps: [{ ref: "Review", action: "press", args: ["Delete forever"] }] });
		expect(result.ok).toBe(false);
		expect(result.error?.message).toMatch(/needs a person/i);
		expect(result.error?.message).toContain("Delete draft");
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
	});

	it("refuses BulkGeneration Apply without allow", async () => {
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

		const applyRes = await agent.act({ steps: [{ ref: "Apply 1", action: "press" }] });
		expect(applyRes.ok).toBe(false);
		expect(applyRes.error?.message).toMatch(/needs a person/i);
		expect(applyRes.error?.message).toContain("Product descriptions");
		expect(onApply).not.toHaveBeenCalled();
	});
});
