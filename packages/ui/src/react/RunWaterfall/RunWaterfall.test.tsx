import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/core/agent";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import { RunWaterfall, type RunWaterfallStep } from "./RunWaterfall.js";

declare global {
	var __UI_SDK_STRICT__: boolean | undefined;
}
globalThis.__UI_SDK_STRICT__ = true;

const SAMPLE_STEPS: readonly RunWaterfallStep[] = [
	{
		id: "plan",
		agent: "petra",
		title: "Plan research scope",
		kind: "Lead",
		start: 0,
		duration: 2.5,
		status: "done",
		detail: {
			input: "Owner brief from Moe.",
			outputs: [{ kind: "file", label: "brief.md", meta: "4 questions" }],
		},
	},
	{
		id: "research",
		agent: "rio",
		title: "Research competitors",
		kind: "Research",
		start: 2.5,
		duration: 9.5,
		status: "done",
		children: [
			{
				id: "compare",
				agent: "rio",
				title: "Compare 6 stores",
				kind: "6 stores",
				start: 5.5,
				duration: 4.5,
				status: "done",
				detail: {
					input: "Top 6 storefronts in Riyadh.",
					outputs: [
						{
							kind: "source",
							label: "Storefront A",
							url: "https://riyadh-retail-a.example/tableware",
							meta: "SAR 340 median",
						},
					],
				},
			},
		],
	},
	{
		id: "launch",
		agent: "kyoto",
		title: "Draft launch plan",
		kind: "Launch plan",
		start: 14.5,
		duration: 3,
		status: "running",
		detail: {
			input: "Competitor summary.",
			outputs: [{ kind: "draft", label: "Launch plan draft", meta: "Section 2 of 4" }],
		},
	},
];

beforeEach(() => {
	if (typeof globalThis.ResizeObserver === "undefined") {
		globalThis.ResizeObserver = class {
			observe() {}
			unobserve() {}
			disconnect() {}
		};
	}
	HTMLElement.prototype.showPopover = () => {};
	HTMLElement.prototype.hidePopover = () => {};
	Element.prototype.getAnimations = () => [];
	Element.prototype.getClientRects = () => [] as unknown as DOMRectList;
	Element.prototype.checkVisibility = () => true;
	if (!document.querySelector("style[data-wf-dialog-test]")) {
		const style = document.createElement("style");
		style.setAttribute("data-wf-dialog-test", "");
		style.textContent = "[popover] { display: block !important }";
		document.head.append(style);
	}
});

afterEach(() => {
	cleanup();
	document.documentElement.removeAttribute("dir");
});

describe("RunWaterfall", () => {
	it("renders header, stats, axis, lanes, playhead, and growing running bar", () => {
		const { container } = render(
			<RunWaterfall
				title="Research the Riyadh home-goods market"
				subtitle="3 squadmates · 4 steps"
				state="working"
				scale={25}
				now={20}
				steps={SAMPLE_STEPS}
			/>,
		);

		expect(screen.getByRole("heading", { name: "Research the Riyadh home-goods market" })).toBeTruthy();
		expect(screen.getByText("Working")).toBeTruthy();
		expect(screen.getByText("Now")).toBeTruthy();
		expect(container.querySelector(".ts-wf-playhead")).toBeTruthy();

		// Running step starts at 14.5, now is 20 -> duration grows to 5.5 (22% of 25).
		const runningBar = container.querySelector(".ts-wf-bar--running") as HTMLElement | null;
		expect(runningBar).toBeTruthy();
		expect(runningBar?.style.inlineSize).toBe("22%");
		expect(runningBar?.style.insetInlineStart).toBe("58%");

		// Screen reader row text includes squadmate, state, start, and duration.
		const compareRow = screen.getByRole("row", {
			name: /Compare 6 stores, Rio, Done, Start 5\.5m, Duration 4m 30s/i,
		});
		expect(compareRow).toBeTruthy();
	});

	it("supports hours unit and Arabic localization", () => {
		document.documentElement.dir = "rtl";
		render(
			<RunWaterfall
				title="بناء موقع المتجر"
				state="done"
				scale={4}
				unit="hours"
				locale="ar"
				steps={[
					{
						id: "pages",
						agent: "pisa",
						title: "بناء صفحات المتجر",
						start: 0,
						duration: 1.5,
						status: "done",
					},
				]}
			/>,
		);

		expect(screen.getAllByText("تم").length).toBeGreaterThanOrEqual(1);
		expect(screen.getAllByText("٤ س").length).toBeGreaterThanOrEqual(1);
		const row = screen.getByRole("row", { name: /بناء صفحات المتجر، بيزا|بناء صفحات المتجر, بيزا/ });
		expect(row.getAttribute("aria-label")).toContain("بيزا");
		expect(row.getAttribute("aria-label")).toContain("تم");
	});

	it("supports keyboard navigation, fold/unfold, Enter selection, and Escape close", () => {
		const onSelect = vi.fn();
		render(
			<RunWaterfall
				title="Market research"
				state="working"
				scale={25}
				now={17.5}
				steps={SAMPLE_STEPS}
				onSelectedStepIdChange={onSelect}
			/>,
		);

		const planRow = screen.getByRole("row", { name: /Plan research scope/ });
		const researchRow = screen.getByRole("row", { name: /Research competitors/ });
		const compareRow = screen.getByRole("row", { name: /Compare 6 stores/ });

		planRow.focus();
		expect(document.activeElement).toBe(planRow);

		fireEvent.keyDown(planRow, { key: "ArrowDown" });
		expect(document.activeElement).toBe(researchRow);

		// Fold expanded parent with ArrowLeft in LTR
		expect(researchRow.getAttribute("aria-expanded")).toBe("true");
		fireEvent.keyDown(researchRow, { key: "ArrowLeft" });
		expect(researchRow.getAttribute("aria-expanded")).toBe("false");
		expect(screen.queryByRole("row", { name: /Compare 6 stores/ })).toBeNull();

		// Unfold with ArrowRight in LTR
		fireEvent.keyDown(researchRow, { key: "ArrowRight" });
		expect(researchRow.getAttribute("aria-expanded")).toBe("true");
		expect(screen.getByRole("row", { name: /Compare 6 stores/ })).toBeTruthy();

		// Move to child with ArrowRight when already expanded
		fireEvent.keyDown(researchRow, { key: "ArrowRight" });
		expect(document.activeElement).toBe(screen.getByRole("row", { name: /Compare 6 stores/ }));

		// Select with Enter -> opens detail panel
		fireEvent.keyDown(document.activeElement!, { key: "Enter" });
		expect(onSelect).toHaveBeenLastCalledWith("compare", expect.objectContaining({ reason: "item-press" }));
		expect(screen.getByText("Top 6 storefronts in Riyadh.")).toBeTruthy();
		expect(screen.getByRole("link", { name: "Storefront A" })).toBeTruthy();

		// Escape closes detail panel
		fireEvent.keyDown(document.activeElement!, { key: "Escape" });
		expect(onSelect).toHaveBeenLastCalledWith(null, expect.objectContaining({ reason: "escape-key" }));
		expect(screen.queryByText("Top 6 storefronts in Riyadh.")).toBeNull();
		expect(compareRow).toBeTruthy();
	});

	it("supports controlled selection, failed retry action, and sheet presentations", async () => {
		const onAction = vi.fn();
		const onSelect = vi.fn();
		const { rerender } = render(
			<RunWaterfall
				title="Build the store website"
				state="failed"
				scale={45}
				selectedStepId="products"
				onSelectedStepIdChange={onSelect}
				onAction={onAction}
				detailPresentation="side-sheet"
				steps={[
					{
						id: "products",
						agent: "giza",
						title: "Prepare products",
						start: 22,
						duration: 9.7,
						status: "failed",
						detail: {
							input: "Warehouse SKU feed.",
							error: "504 Gateway Timeout on SKU-4412.",
							retryable: true,
						},
					},
				]}
			/>,
		);

		expect(await screen.findByRole("dialog")).toBeTruthy();
		expect(screen.getByRole("alert").textContent).toContain("504 Gateway Timeout");
		fireEvent.click(screen.getByRole("button", { name: "Retry step" }));
		expect(onAction).toHaveBeenCalledWith("retry-step", { stepId: "products" });

		rerender(
			<RunWaterfall
				title="Build the store website"
				state="paused"
				pauseNote="Waiting on Moe."
				scale={45}
				selectedStepId={null}
				onSelectedStepIdChange={onSelect}
				onAction={onAction}
				steps={[
					{
						id: "products",
						agent: "giza",
						title: "Prepare products",
						start: 22,
						duration: 9.7,
						status: "paused",
					},
				]}
			/>,
		);

		expect(screen.getByText("Waiting on Moe.")).toBeTruthy();
		fireEvent.click(screen.getByRole("button", { name: "Resume" }));
		expect(onAction).toHaveBeenCalledWith("resume");
	});

	it("round-trips English and Arabic OpenUI fixtures and locks actions after use (D23)", () => {
		const enFixture = readFileSync(
			join(process.cwd(), "packages/ui/src/react/RunWaterfall/RunWaterfall.fixture.en.txt"),
			"utf8",
		);
		const arFixture = readFileSync(
			join(process.cwd(), "packages/ui/src/react/RunWaterfall/RunWaterfall.fixture.ar.txt"),
			"utf8",
		);
		const onAction = vi.fn();

		const { rerender } = render(<TensquadsRenderer stream={enFixture} locale="en" onAction={onAction} />);

		expect(screen.getByRole("heading", { name: "Research the Riyadh home-goods market" })).toBeTruthy();
		const pauseBtn = screen.getByRole("button", { name: "Pause" });
		fireEvent.click(pauseBtn);
		expect(onAction).toHaveBeenCalledWith(
			expect.objectContaining({
				type: "run-waterfall.pause",
				humanFriendlyMessage: "Pause",
				formName: "RunWaterfall",
			}),
		);
		expect(pauseBtn.hasAttribute("disabled") || pauseBtn.getAttribute("aria-disabled") === "true").toBe(true);

		rerender(<TensquadsRenderer stream={arFixture} locale="ar" onAction={onAction} />);
		expect(screen.getByRole("heading", { name: "بحث سوق الأدوات المنزلية في الرياض" })).toBeTruthy();
	});

	it("exposes named actions and items to UI SDK agent bridge (D31)", async () => {
		const agent = createAgent();
		render(<RunWaterfall title="Market research" state="working" scale={25} now={17.5} steps={SAMPLE_STEPS} />);

		const components = agent.snapshot().filter((entry) => !entry.offPage && entry.component !== "more");
		for (const entry of components) {
			expect(entry.label, `${entry.component} ${entry.ref} has no name`).toBeTruthy();
		}
		const waterfallEntry = components.find((entry) => entry.component === "run-waterfall");
		expect(waterfallEntry).toBeTruthy();
		expect(waterfallEntry?.actions).toEqual(expect.arrayContaining(["selectStep", "toggleFold", "closeDetail"]));

		await act(async () => {
			const res = await agent.act({
				steps: [{ ref: "Market research", action: "selectStep", args: ["compare"] }],
			});
			expect(res.ok, res.error?.message).toBe(true);
		});
		expect(screen.getByText("Top 6 storefronts in Riyadh.")).toBeTruthy();

		await act(async () => {
			const res = await agent.act({
				steps: [{ ref: "Market research", action: "closeDetail", args: [] }],
			});
			expect(res.ok, res.error?.message).toBe(true);
		});
		expect(screen.queryByText("Top 6 storefronts in Riyadh.")).toBeNull();
	});
});
