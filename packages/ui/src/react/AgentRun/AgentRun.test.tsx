import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import { AgentRun } from "./AgentRun.js";
import "./AgentRun.openui.js";

afterEach(cleanup);

describe("AgentRun", () => {
	it("renders working state with progress bar, drawn-mark done steps, active spinner, and soft Pause action", () => {
		const onPause = vi.fn();
		const onAction = vi.fn();
		const { getByRole, getByText, container } = render(
			<AgentRun
				agent="pisa"
				title="Prepare express dispatch"
				state="working"
				elapsed="00:18"
				steps={[
					{ id: "pay", label: "Verify payment capture for #1044", status: "done" },
					{ id: "stock", label: "Confirm 4 units in Riyadh warehouse", status: "done" },
					{ id: "waybill", label: "Request Aramex express waybill", status: "active" },
					{ id: "attach", label: "Attach waybill to order #1044", status: "pending" },
					{ id: "track", label: "Send tracking link to customer", status: "pending" },
				]}
				action={{ label: "Pause", name: "pause", onClick: onPause }}
				onAction={onAction}
			/>,
		);

		const region = getByRole("article", { name: "Prepare express dispatch — Pisa, Working" });
		expect(region).toHaveAttribute("data-slot", "agent-run");
		expect(region).toHaveAttribute("data-state", "working");
		expect(region).toHaveAttribute("aria-busy", "true");
		expect(getByText("00:18")).toBeInTheDocument();
		expect(getByText("Working")).toBeInTheDocument();
		expect(getByText("3 of 5 steps")).toBeInTheDocument();
		expect(getByRole("progressbar", { name: "3 of 5 steps" })).toHaveAttribute("aria-valuenow", "60");
		expect(container.querySelectorAll(".ts-motion-mark[data-ts-play] [data-ts-stroke]")).toHaveLength(2);
		expect(container.querySelector(".ts-agent-run__spinner")).toBeInTheDocument();

		const pauseBtn = getByRole("button", { name: "Pause" });
		expect(pauseBtn).toHaveClass("ts-button--soft");
		fireEvent.click(pauseBtn);
		expect(onPause).toHaveBeenCalledOnce();
		expect(onAction).toHaveBeenCalledWith({
			name: "pause",
			label: "Pause",
			state: "working",
			title: "Prepare express dispatch",
		});
	});

	it("renders paused state with note and Resume action", () => {
		const onResume = vi.fn();
		const { getByRole, getByText } = render(
			<AgentRun
				agent="zurich"
				title="Reconcile Mada settlement batch"
				state="paused"
				elapsed="01:24"
				note="Waiting for Moe to confirm SAR 14,280 payout."
				steps={[
					{ id: "match", label: "Match 38 captured orders", status: "done" },
					{ id: "confirm", label: "Confirm settlement payout threshold", status: "paused" },
				]}
				action={{ label: "Resume", name: "resume", onClick: onResume }}
			/>,
		);

		const region = getByRole("article", { name: "Reconcile Mada settlement batch — Zurich, Paused" });
		expect(region).not.toHaveAttribute("aria-busy");
		expect(getByText("Paused")).toBeInTheDocument();
		expect(getByText("Waiting for Moe to confirm SAR 14,280 payout.")).toBeInTheDocument();
		fireEvent.click(getByRole("button", { name: "Resume" }));
		expect(onResume).toHaveBeenCalledOnce();
	});

	it("renders done state with solid primary Ship action and ghost View draft action", () => {
		const onShip = vi.fn();
		const onDraft = vi.fn();
		const { getByRole, getByText } = render(
			<AgentRun
				agent="kyoto"
				title="Draft dispatch confirmation"
				state="done"
				elapsed="00:11"
				steps={[
					{ id: "read", label: "Read customer thread for #1044", status: "done" },
					{ id: "wrap", label: "Confirm no gift wrap requested", status: "done" },
					{ id: "receipt", label: "Prepare English and Arabic receipt", status: "done" },
				]}
				action={{ label: "Ship", name: "ship", onClick: onShip }}
				secondaryAction={{ label: "View draft", name: "view_draft", onClick: onDraft }}
			/>,
		);

		expect(getByText("Done")).toBeInTheDocument();
		const shipBtn = getByRole("button", { name: "Ship" });
		const draftBtn = getByRole("button", { name: "View draft" });
		expect(shipBtn).toHaveClass("ts-button--solid");
		expect(draftBtn).toHaveClass("ts-button--ghost");
		fireEvent.click(shipBtn);
		fireEvent.click(draftBtn);
		expect(onShip).toHaveBeenCalledOnce();
		expect(onDraft).toHaveBeenCalledOnce();
	});

	it("renders failed state with alert error and Retry action", () => {
		const onRetry = vi.fn();
		const { getByRole, getByText } = render(
			<AgentRun
				agent="giza"
				title="Sync Riyadh warehouse stock"
				state="failed"
				elapsed="00:42"
				error="Warehouse connector timed out on SKU-4412 (504)."
				steps={[
					{ id: "fetch", label: "Fetch stock delta for 24 SKUs", status: "done" },
					{ id: "lock", label: "Push inventory lock for SKU-4412", status: "failed" },
				]}
				action={{ label: "Retry", name: "retry", onClick: onRetry }}
			/>,
		);

		expect(getByText("Failed")).toBeInTheDocument();
		expect(getByRole("alert")).toHaveTextContent("Warehouse connector timed out on SKU-4412 (504).");
		fireEvent.click(getByRole("button", { name: "Retry" }));
		expect(onRetry).toHaveBeenCalledOnce();
	});

	it("localizes default labels and progress counts in Arabic", () => {
		const { getByRole, getByText } = render(
			<AgentRun
				agent="pisa"
				title="تجهيز الشحن السريع"
				state="working"
				locale="ar"
				elapsed="٠٠:١٨"
				steps={[
					{ id: "pay", label: "التحقّق من الدفع", status: "done" },
					{ id: "waybill", label: "طلب البوليصة", status: "active" },
					{ id: "track", label: "إرسال رابط التتبع", status: "pending" },
				]}
			/>,
		);

		expect(getByRole("article", { name: "تجهيز الشحن السريع — بيزا، قيد العمل" })).toBeInTheDocument();
		expect(getByText("قيد العمل")).toBeInTheDocument();
		expect(getByText("٢ من ٣ خطوات")).toBeInTheDocument();
	});

	it("supports keyboard activation and emits D23 chat actions when rendered via OpenUI", () => {
		const onAction = vi.fn();
		const stream =
			'root = AgentRun("kyoto", "Draft dispatch confirmation", "done", [{id: "read", label: "Read thread", status: "done"}], "00:11", {label: "Ship", name: "ship"}, {label: "View draft", name: "view_draft"})';
		const { getByRole } = render(<TensquadsRenderer stream={stream} locale="en" onAction={onAction} />);

		const shipBtn = getByRole("button", { name: "Ship" });
		shipBtn.focus();
		expect(shipBtn).toHaveFocus();
		fireEvent.click(shipBtn);
		expect(onAction).toHaveBeenCalledWith({
			type: "ship",
			params: {
				agent: "kyoto",
				title: "Draft dispatch confirmation",
				state: "done",
				action: "ship",
			},
			humanFriendlyMessage: "Ship",
			formName: "AgentRun",
			formState: {},
		});
	});
});
