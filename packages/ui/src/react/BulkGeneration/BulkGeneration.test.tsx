import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import { BulkGeneration, type BulkGenerationRow } from "./BulkGeneration.js";

Object.defineProperty(Element.prototype, "getAnimations", { configurable: true, value: () => [] });

afterEach(cleanup);

const sampleRows: BulkGenerationRow[] = [
	{
		id: "sku-1042",
		meta: "SKU-1042",
		name: "Ceramic pour-over kettle",
		before: "White kettle for coffee.",
		output: "Matte stoneware kettle with a slow-pour gooseneck spout.",
		status: "done",
	},
	{
		id: "sku-1048",
		meta: "SKU-1048",
		name: "Linen table runner",
		before: "Beige linen runner.",
		output: "Washed natural linen runner in warm sand.",
		status: "done",
	},
	{
		id: "sku-1051",
		meta: "SKU-1051",
		name: "Brass spice grinder",
		status: "failed",
		error: "Product dimensions missing from catalog spec.",
	},
	{
		id: "sku-1064",
		meta: "SKU-1064",
		name: "Stoneware espresso cup set",
		output: "Stackable kiln-fired cups…",
		status: "running",
	},
	{
		id: "sku-1070",
		meta: "SKU-1070",
		name: "Walnut serving tray",
		status: "queued",
	},
];

describe("BulkGeneration", () => {
	it("renders cell map states, counts, SAR cost, and polite live region without per-row live regions", () => {
		const { container } = render(
			<BulkGeneration
				title="Product descriptions"
				instruction="Two short sentences per product."
				rows={sampleRows}
				defaultStatus="running"
				costPerRow={0.5}
				agent="rio"
			/>,
		);

		const cells = Array.from(container.querySelectorAll('[data-slot="bulk-generation-cell"]'));
		expect(cells.map((cell) => cell.getAttribute("data-state"))).toEqual([
			"done",
			"done",
			"failed",
			"running",
			"queued",
		]);

		expect(screen.getByText("of 5 done")).toBeInTheDocument();
		expect(screen.getByText("1 failed")).toBeInTheDocument();
		expect(container.querySelector(".ts-bulk-generation__cost-value")).toHaveTextContent(/SAR\s*1\.00/);

		const liveRegions = container.querySelectorAll('[role="status"]');
		expect(liveRegions).toHaveLength(1);
		expect(liveRegions[0]).toHaveAttribute("aria-live", "polite");
		expect(liveRegions[0]).toHaveTextContent("Running: 2 of 5 done, 1 failed");

		for (const row of container.querySelectorAll('[data-slot="bulk-generation-row"]')) {
			expect(row.getAttribute("aria-live")).toBeNull();
			expect(row.querySelector("[aria-live]")).toBeNull();
		}
	});

	it("formats counts and SAR cost with Arabic-Indic digits in Arabic", () => {
		const { container } = render(
			<BulkGeneration
				title="أوصاف المنتجات"
				instruction="جملتان قصيرتان لكل منتج."
				rows={sampleRows}
				defaultStatus="review"
				costPerRow={1.25}
				locale="ar"
			/>,
		);

		expect(screen.getByText("من ٥ مكتمل")).toBeInTheDocument();
		expect(screen.getByText("١ فشل")).toBeInTheDocument();
		expect(container.querySelector(".ts-bulk-generation__cost-value")).toHaveTextContent("٢٫٥٠");
		expect(screen.getByRole("status")).toHaveTextContent("مراجعة: ٢ من ٥ مكتمل، ١ فشل");
	});

	it("supports uncontrolled pause, resume, apply with D31 confirm, and undo", async () => {
		const onPause = vi.fn();
		const onResume = vi.fn();
		const onApply = vi.fn();
		const onUndo = vi.fn();
		const onStatusChange = vi.fn();

		const { rerender } = render(
			<BulkGeneration
				title="Product descriptions"
				instruction="Two short sentences."
				rows={sampleRows}
				defaultStatus="running"
				onPause={onPause}
				onResume={onResume}
				onApply={onApply}
				onUndo={onUndo}
				onStatusChange={onStatusChange}
			/>,
		);

		fireEvent.click(screen.getByRole("button", { name: "Pause" }));
		expect(onPause).toHaveBeenCalledOnce();
		expect(await screen.findByRole("button", { name: "Resume" })).toBeInTheDocument();
		expect(onStatusChange).toHaveBeenLastCalledWith("paused");

		fireEvent.click(screen.getByRole("button", { name: "Resume" }));
		expect(onResume).toHaveBeenCalledOnce();
		expect(await screen.findByRole("button", { name: "Pause" })).toBeInTheDocument();

		rerender(
			<BulkGeneration
				title="Product descriptions"
				instruction="Two short sentences."
				rows={sampleRows.slice(0, 3)}
				defaultStatus="review"
				status={undefined}
				onApply={onApply}
				onUndo={onUndo}
			/>,
		);

		// Fresh mount in review to test include/exclude, D31 confirm, apply, and undo
		cleanup();
		render(
			<BulkGeneration
				title="Product descriptions"
				instruction="Two short sentences."
				rows={sampleRows.slice(0, 3)}
				defaultStatus="review"
				onApply={onApply}
				onUndo={onUndo}
			/>,
		);

		const applyButton = screen.getByRole("button", { name: "Apply 2" });
		expect(applyButton).toHaveAttribute("data-agent-confirm", 'Apply 2 changes for "Product descriptions"');

		const runnerCheckbox = screen.getByRole("checkbox", { name: "Include Linen table runner" });
		expect(runnerCheckbox).toHaveAttribute("aria-checked", "true");
		fireEvent.click(runnerCheckbox);
		expect(runnerCheckbox).toHaveAttribute("aria-checked", "false");

		const updatedApply = screen.getByRole("button", { name: "Apply 1" });
		expect(updatedApply).toHaveAttribute("data-agent-confirm", 'Apply 1 change for "Product descriptions"');

		fireEvent.click(updatedApply);
		expect(onApply).toHaveBeenCalledWith(["sku-1042"]);
		expect(await screen.findByRole("button", { name: "Undo" })).toBeInTheDocument();

		fireEvent.click(screen.getByRole("button", { name: "Undo" }));
		expect(onUndo).toHaveBeenCalledOnce();
		expect(await screen.findByRole("button", { name: "Apply 1" })).toBeInTheDocument();
	});

	it("supports controlled status and retry failed (one and all)", () => {
		const onStatusChange = vi.fn();
		const onRetryRow = vi.fn();
		const onRetryFailed = vi.fn();

		render(
			<BulkGeneration
				title="Product descriptions"
				instruction="Two short sentences."
				rows={sampleRows.slice(0, 3)}
				status="review"
				onStatusChange={onStatusChange}
				onRetryRow={onRetryRow}
				onRetryFailed={onRetryFailed}
			/>,
		);

		fireEvent.click(screen.getByRole("button", { name: "Retry Brass spice grinder" }));
		expect(onRetryRow).toHaveBeenCalledWith("sku-1051");

		fireEvent.click(screen.getByRole("button", { name: "Retry 1 failed" }));
		expect(onRetryFailed).toHaveBeenCalledWith(["sku-1051"]);

		fireEvent.click(screen.getByRole("button", { name: "Apply 2" }));
		expect(onStatusChange).toHaveBeenCalledWith("applied");
		// Controlled status stays review until parent updates prop
		expect(screen.getByRole("button", { name: "Apply 2" })).toBeInTheDocument();
	});

	it("renders Progress bar in applying status", () => {
		render(
			<BulkGeneration
				title="Product descriptions"
				instruction="Two short sentences."
				rows={sampleRows.slice(0, 3)}
				status="applying"
				applyProgress={72}
			/>,
		);

		const progressbar = screen.getByRole("progressbar", { name: "Applying approved changes…" });
		expect(progressbar).toHaveAttribute("aria-valuenow", "72");
	});

	it("marks a row with content resolve when its status transitions from running to done", () => {
		const initial: BulkGenerationRow[] = [
			{ id: "r1", name: "Espresso cup", output: "Stackable…", status: "running" },
		];
		const { container, rerender } = render(
			<BulkGeneration title="Descriptions" instruction="Short." rows={initial} status="running" />,
		);
		expect(container.querySelector("[data-ts-resolved]")).toBeNull();

		rerender(
			<BulkGeneration
				title="Descriptions"
				instruction="Short."
				rows={[{ id: "r1", name: "Espresso cup", output: "Stackable kiln-fired cups.", status: "done" }]}
				status="running"
			/>,
		);
		const resolved = container.querySelector("[data-ts-resolved]");
		expect(resolved).not.toBeNull();
		expect(resolved).toHaveTextContent("Stackable kiln-fired cups.");
	});

	it("emits D23 actions from OpenUI stream", () => {
		const onAction = vi.fn();
		const stream =
			'root = BulkGeneration("Descriptions", "Short.", [{id: "r1", name: "Kettle", output: "Matte kettle.", status: "done"}, {id: "r2", name: "Grinder", status: "failed", error: "Missing specs."}], "review", 0.25, "rio", "en")';
		render(<TensquadsRenderer stream={stream} locale="en" onAction={onAction} />);

		fireEvent.click(screen.getByRole("button", { name: "Retry 1 failed" }));
		expect(onAction).toHaveBeenCalledWith(
			expect.objectContaining({
				type: "BulkGenerationRetryFailed",
				params: { title: "Descriptions", rowIds: ["r2"] },
			}),
		);

		fireEvent.click(screen.getByRole("button", { name: "Apply 1" }));
		expect(onAction).toHaveBeenCalledWith(
			expect.objectContaining({
				type: "BulkGenerationApply",
				params: { title: "Descriptions", rowIds: ["r1"] },
			}),
		);
	});
});
