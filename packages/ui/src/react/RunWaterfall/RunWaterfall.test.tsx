import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ChangeDetails } from "@ui-sdk/core";
import { createAgent } from "@ui-sdk/core/agent";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ActionHandler } from "../../openui/action-handler.js";
import { TensquadsRenderer } from "../../openui/index.js";
import { RunWaterfall, type RunWaterfallState, type RunWaterfallStep } from "./RunWaterfall.js";
import { RunWaterfallOpenUI } from "./RunWaterfall.openui.js";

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

function actionStream(state: RunWaterfallState, locale?: "en" | "ar") {
	const steps: RunWaterfallStep[] = [
		{
			id: "step",
			agent: "rio",
			title: "Research",
			start: 14.5,
			duration: 3,
			status: state === "working" ? "running" : state,
		},
	];
	return `root = RunWaterfall("Job", "${state}", 25, ${JSON.stringify(steps)}, "minutes", 30, null, [], [], null, "step"${locale ? `, "${locale}"` : ""})`;
}

let containerWidth = 900;
const resizeCallbacks = new Set<() => void>();

function resizeContainer(width: number) {
	act(() => {
		containerWidth = width;
		for (const callback of resizeCallbacks) callback();
	});
}

beforeEach(() => {
	containerWidth = 900;
	resizeCallbacks.clear();
	vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
		() => new DOMRect(0, 0, containerWidth, 100),
	);
	vi.stubGlobal(
		"ResizeObserver",
		class {
			constructor(private callback: () => void) {}
			observe() {
				resizeCallbacks.add(this.callback);
			}
			unobserve() {
				resizeCallbacks.delete(this.callback);
			}
			disconnect() {
				resizeCallbacks.delete(this.callback);
			}
		},
	);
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
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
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
		containerWidth = 600;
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

	it.each(["ltr", "rtl"])("preserves selected details through every layout in %s", async (dir) => {
		document.documentElement.dir = dir;
		const { container } = render(<RunWaterfall title="Research" state="working" scale={25} steps={SAMPLE_STEPS} />);
		const row = screen.getByRole("row", { name: /Compare 6 stores/ });
		fireEvent.click(row);
		for (const [width, mode] of [
			[600, "side-sheet"],
			[390, "bottom-sheet"],
			[600, "side-sheet"],
			[900, "inline"],
		] as const) {
			resizeContainer(width);
			expect(container.firstElementChild?.getAttribute("data-detail-mode")).toBe(mode);
			expect(screen.getByText("Top 6 storefronts in Riyadh.")).toBeTruthy();
			expect(row.getAttribute("aria-selected")).toBe("true");
			if (mode !== "inline") expect(await screen.findByRole("dialog")).toBeTruthy();
		}
	});

	it.each([390, 600])("opens default selection in a %s px container", async (width) => {
		containerWidth = width;
		render(
			<RunWaterfall
				title="Research"
				state="working"
				scale={25}
				steps={SAMPLE_STEPS}
				defaultSelectedStepId="compare"
			/>,
		);
		expect(await screen.findByRole("dialog")).toBeTruthy();
		expect(screen.getByText("Top 6 storefronts in Riyadh.")).toBeTruthy();
	});

	it.each([900, 600, 390])("dismisses details and restores row focus at %s px", async (width) => {
		containerWidth = width;
		render(<RunWaterfall title="Research" state="working" scale={25} steps={SAMPLE_STEPS} />);
		const row = screen.getByRole("row", { name: /Compare 6 stores/ });
		for (const dismissal of ["link-escape", "button-escape", "button"]) {
			fireEvent.click(row);
			const link = await screen.findByRole("link", { name: "Storefront A" });
			link.focus();
			const close = screen.getByRole("button", { name: "Close step details" });
			if (dismissal === "link-escape") fireEvent.keyDown(link, { key: "Escape" });
			else if (dismissal === "button-escape") {
				close.focus();
				fireEvent.keyDown(close, { key: "Escape" });
			} else fireEvent.click(close);
			await waitFor(() => {
				expect(screen.queryByText("Top 6 storefronts in Riyadh.")).toBeNull();
				expect(document.activeElement).toBe(row);
			});
		}
	});

	it.each([900, 600, 390])("honors canceled selection and dismissal at %s px", async (width) => {
		containerWidth = width;
		let cancel = true;
		const onSelect = vi.fn((_id: string | null, details: ChangeDetails) => {
			if (cancel) details.cancel();
		});
		render(
			<RunWaterfall
				title="Research"
				state="working"
				scale={25}
				steps={SAMPLE_STEPS}
				onSelectedStepIdChange={onSelect}
			/>,
		);
		const row = screen.getByRole("row", { name: /Compare 6 stores/ });
		fireEvent.click(row);
		fireEvent.keyDown(row, { key: "Enter" });
		expect(onSelect).toHaveBeenCalledTimes(2);
		expect(row.getAttribute("aria-selected")).toBe("false");
		expect(screen.queryByText("Top 6 storefronts in Riyadh.")).toBeNull();
		cancel = false;
		fireEvent.keyDown(row, { key: "Enter" });
		const link = await screen.findByRole("link", { name: "Storefront A" });
		cancel = true;
		link.focus();
		fireEvent.keyDown(link, { key: "Escape" });
		expect(screen.getByText("Top 6 storefronts in Riyadh.")).toBeTruthy();
		expect(document.activeElement).toBe(link);
		fireEvent.click(screen.getByRole("button", { name: "Close step details" }));
		expect(row.getAttribute("aria-selected")).toBe("true");
		expect(screen.getByText("Top 6 storefronts in Riyadh.")).toBeTruthy();
		cancel = false;
		fireEvent.click(screen.getByRole("button", { name: "Close step details" }));
		await waitFor(() => expect(screen.queryByText("Top 6 storefronts in Riyadh.")).toBeNull());
	});

	it.each(["ltr", "rtl"])("honors canceled pointer and keyboard expansion in %s", (dir) => {
		document.documentElement.dir = dir;
		let cancel = true;
		const onExpand = vi.fn((_ids: string[], details: ChangeDetails) => {
			if (cancel) details.cancel();
		});
		render(
			<RunWaterfall
				title="Research"
				state="working"
				scale={25}
				steps={SAMPLE_STEPS}
				onExpandedStepIdsChange={onExpand}
			/>,
		);
		const row = screen.getByRole("row", { name: /Research competitors/ });
		fireEvent.click(screen.getByRole("button", { name: "Fold Research competitors" }));
		expect(row.getAttribute("aria-expanded")).toBe("true");
		fireEvent.keyDown(row, { key: dir === "rtl" ? "ArrowRight" : "ArrowLeft" });
		expect(row.getAttribute("aria-expanded")).toBe("true");
		cancel = false;
		fireEvent.click(screen.getByRole("button", { name: "Fold Research competitors" }));
		expect(screen.queryByRole("row", { name: /Compare 6 stores/ })).toBeNull();
		cancel = true;
		fireEvent.click(screen.getByRole("button", { name: "Unfold Research competitors" }));
		fireEvent.keyDown(row, { key: dir === "rtl" ? "ArrowLeft" : "ArrowRight" });
		expect(row.getAttribute("aria-expanded")).toBe("false");
		expect(onExpand).toHaveBeenCalledTimes(5);
	});

	it.each(["working", "paused", "done", "failed"] as const)(
		"uses elapsed positions independently of the axis while %s",
		(state) => {
			const { rerender } = render(
				<RunWaterfall title="Research" state="working" scale={45} now={20} steps={SAMPLE_STEPS} />,
			);
			rerender(<RunWaterfall title="Research" state={state} scale={45} now={20} steps={SAMPLE_STEPS} />);
			expect(screen.getByText("Elapsed").nextElementSibling?.textContent).toBe("20m");
			rerender(<RunWaterfall title="Research" state={state} scale={45} steps={SAMPLE_STEPS} />);
			expect(screen.getByText("Elapsed").nextElementSibling?.textContent).toBe("17m 30s");
		},
	);

	it.each([
		["en", "minutes", "2m", "1m 30s"],
		["ar", "minutes", "٢ د", "١ د ٣٠ ث"],
		["en", "hours", "2h", "1h 30m"],
		["ar", "hours", "٢ س", "١ س ٣٠ د"],
	] as const)("carries rounded duration remainders in %s with a %s axis", (locale, unit, rounded, ordinary) => {
		const waterfall = (now: number) => (
			<RunWaterfall
				title="Rounding"
				state="working"
				scale={3}
				now={now}
				locale={locale}
				unit={unit}
				defaultSelectedStepId="rounding"
				steps={[{ id: "rounding", agent: "rio", title: "Rounded step", start: 0, duration: 0, status: "running" }]}
			/>
		);
		const { container, rerender } = render(waterfall(1.999));
		const elapsedLabel = locale === "ar" ? "الوقت المنقضي" : "Elapsed";
		expect(screen.getByText(elapsedLabel).nextElementSibling?.textContent).toBe(rounded);
		const row = screen.getByRole("row", { name: /Rounded step/ });
		expect(row.getAttribute("aria-label")).toContain(`${rounded}…`);
		expect(row.querySelector(".ts-wf-row__mob-dur")?.textContent).toBe(`${rounded}…`);
		expect(row.querySelector(".ts-wf-dur")?.textContent).toBe(`${rounded}…`);
		expect(row.querySelector<HTMLElement>(".ts-wf-bar")?.title).toBe(`Rounded step (${rounded}…)`);
		expect(container.querySelector(".ts-wf-detail__meta")?.textContent).toContain(`${rounded}…`);
		resizeContainer(390);
		expect(document.querySelector(".ts-wf-sheet .ts-wf-detail__meta")?.textContent).toContain(`${rounded}…`);
		resizeContainer(900);
		rerender(waterfall(1.5));
		expect(screen.getByText(elapsedLabel).nextElementSibling?.textContent).toBe(ordinary);
		expect(container.querySelector(".ts-wf-detail__meta")?.textContent).toContain(`${ordinary}…`);
	});

	it.each([
		["en", "minutes", "6m 30s"],
		["ar", "minutes", "٦ د ٣٠ ث"],
		["en", "hours", "6h 30m"],
		["ar", "hours", "٦ س ٣٠ د"],
	] as const)("counts folded child endpoints in %s using %s", (locale, unit, expected) => {
		render(
			<RunWaterfall
				title="Research"
				state="done"
				scale={45}
				locale={locale}
				unit={unit}
				steps={[
					{
						id: "parent",
						agent: "petra",
						title: "Parent",
						start: 2,
						duration: 3,
						status: "done",
						defaultFolded: true,
						children: [{ id: "child", agent: "rio", title: "Child", start: 5, duration: 1.5, status: "done" }],
					},
				]}
			/>,
		);
		expect(screen.getByText(locale === "ar" ? "الوقت المنقضي" : "Elapsed").nextElementSibling?.textContent).toBe(
			expected,
		);
	});

	it.each(["inline", "side-sheet", "bottom-sheet"] as const)(
		"returns focus to a folded selection's visible parent from %s",
		async (mode) => {
			render(
				<RunWaterfall
					title="Research"
					state="working"
					scale={25}
					steps={SAMPLE_STEPS}
					defaultSelectedStepId="compare"
				/>,
			);
			const parent = screen.getByRole("row", { name: /Research competitors/ });
			fireEvent.click(screen.getByRole("button", { name: "Fold Research competitors" }));
			expect(screen.queryByRole("row", { name: /Compare 6 stores/ })).toBeNull();
			if (mode !== "inline") resizeContainer(mode === "side-sheet" ? 600 : 390);
			const close = await screen.findByRole("button", { name: "Close step details" });
			close.focus();
			fireEvent.keyDown(close, { key: "Escape" });
			await waitFor(() => {
				expect(screen.queryByText("Top 6 storefronts in Riyadh.")).toBeNull();
				expect(document.activeElement).toBe(parent);
			});
		},
	);

	describe.each([false, true])("inline removal with controlled selection %s", (controlled) => {
		it.each([
			[true, "link", "ltr"],
			[true, "button", "rtl"],
			[false, "link", "rtl"],
			[false, "button", "ltr"],
		] as const)("restores focus with surviving parent %s from %s in %s", async (keepParent, control, dir) => {
			document.documentElement.dir = dir;
			const selection = controlled ? { selectedStepId: "compare" } : { defaultSelectedStepId: "compare" };
			const view = (steps: readonly RunWaterfallStep[]) => (
				<RunWaterfall title="Research" state="working" scale={25} steps={steps} {...selection} />
			);
			const { rerender } = render(view(SAMPLE_STEPS));
			const target = screen.getByRole("row", {
				name: keepParent ? /Research competitors/ : /Plan research scope/,
			});
			const detailControl = screen.getByRole(control, {
				name: control === "link" ? "Storefront A" : "Close step details",
			});
			detailControl.focus();
			expect(document.activeElement).toBe(detailControl);
			const nextSteps = keepParent
				? SAMPLE_STEPS.map((step) => ({ ...step, children: undefined }))
				: SAMPLE_STEPS.slice(0, 1);
			rerender(view(nextSteps));
			expect(screen.queryByText("Top 6 storefronts in Riyadh.")).toBeNull();
			await waitFor(() => expect(document.activeElement).toBe(target));
		});
	});

	it("keeps outside focus when a live update removes an unfocused inline detail", async () => {
		const view = (steps: readonly RunWaterfallStep[]) => (
			<>
				<button type="button">Outside action</button>
				<RunWaterfall title="Research" state="working" scale={25} steps={steps} defaultSelectedStepId="compare" />
			</>
		);
		const { rerender } = render(view(SAMPLE_STEPS));
		const outside = screen.getByRole("button", { name: "Outside action" });
		outside.focus();
		await act(async () => {
			rerender(view(SAMPLE_STEPS.slice(0, 1)));
		});
		expect(screen.queryByText("Top 6 storefronts in Riyadh.")).toBeNull();
		expect(document.activeElement).toBe(outside);
	});

	it.each([600, 390])("falls back to the first row when the selected row is removed at %s px", async (width) => {
		const { rerender } = render(
			<RunWaterfall
				title="Research"
				state="working"
				scale={25}
				steps={SAMPLE_STEPS}
				defaultSelectedStepId="compare"
			/>,
		);
		fireEvent.click(screen.getByRole("button", { name: "Fold Research competitors" }));
		const first = screen.getByRole("row", { name: /Plan research scope/ });
		resizeContainer(width);
		await screen.findByRole("dialog");
		const close = screen.getByRole("button", { name: "Close step details" });
		close.focus();
		rerender(<RunWaterfall title="Research" state="working" scale={25} steps={SAMPLE_STEPS.slice(0, 1)} />);
		await waitFor(() => expect(document.activeElement).toBe(first));
	});

	it.each([
		["minutes", "15m 30s…"],
		["hours", "15h 30m…"],
	] as const)("reports real running %s beyond the axis while clipping the bar", (unit, duration) => {
		const { container } = render(
			<RunWaterfall
				title="Research"
				state="working"
				scale={25}
				now={30}
				steps={SAMPLE_STEPS}
				unit={unit}
				defaultSelectedStepId="launch"
			/>,
		);
		const row = screen.getByRole("row", { name: new RegExp(`Draft launch plan.*Duration ${duration}`) });
		expect(row.getAttribute("aria-label")).toContain(`Duration ${duration}`);
		expect(row.querySelector(".ts-wf-row__mob-dur")?.textContent).toBe(duration);
		expect(row.querySelector(".ts-wf-dur")?.textContent).toBe(duration);
		const bar = row.querySelector<HTMLElement>(".ts-wf-bar");
		expect(bar?.title).toBe(`Draft launch plan (${duration})`);
		expect(bar?.style.inlineSize).toBe("42%");
		expect(container.querySelector(".ts-wf-detail__meta")?.textContent).toContain(`Duration ${duration}`);
		resizeContainer(390);
		expect(document.querySelector(".ts-wf-sheet .ts-wf-detail__meta")?.textContent).toContain(`Duration ${duration}`);
	});

	describe.each([
		["working", "Pause", "pause"],
		["paused", "Resume", "resume"],
		["failed", "Retry", "retry"],
		["failed", "Retry step", "retry-step"],
	] as const)("OpenUI %s %s action", (state, label, action) => {
		it.each(["veto", "async-veto", "throw", "reject"])(
			"unlocks after %s and permits a subsequent accepted action",
			async (failure) => {
				const onAction = vi.fn<ActionHandler>().mockReturnValue(true);
				onAction.mockImplementationOnce(() => {
					if (failure === "throw") throw new Error("Host failure");
					if (failure === "reject") return Promise.reject(new Error("Host failure"));
					return failure === "veto" ? false : Promise.resolve(false);
				});
				render(<TensquadsRenderer stream={actionStream(state)} onAction={onAction} />);
				const button = screen.getByRole("button", { name: label });
				await act(async () => {
					fireEvent.click(button);
				});
				expect(button.hasAttribute("disabled") || button.getAttribute("aria-disabled") === "true").toBe(false);
				await act(async () => {
					fireEvent.click(button);
				});
				expect(onAction).toHaveBeenCalledTimes(2);
				expect(onAction).toHaveBeenLastCalledWith(expect.objectContaining({ type: `run-waterfall.${action}` }));
				expect(button.hasAttribute("disabled") || button.getAttribute("aria-disabled") === "true").toBe(true);
			},
		);

		it.each([true, false])("keeps pending actions disabled and settles acceptance to %s", async (accepted) => {
			let settle!: (value: boolean) => void;
			const onAction = vi.fn<ActionHandler>(
				() =>
					new Promise<boolean>((resolve) => {
						settle = resolve;
					}),
			);
			render(<TensquadsRenderer stream={actionStream(state)} onAction={onAction} />);
			const button = screen.getByRole("button", { name: label });
			fireEvent.click(button);
			expect(button.hasAttribute("disabled") || button.getAttribute("aria-disabled") === "true").toBe(true);
			fireEvent.click(button);
			expect(onAction).toHaveBeenCalledTimes(1);
			await act(async () => {
				settle(accepted);
			});
			expect(button.hasAttribute("disabled") || button.getAttribute("aria-disabled") === "true").toBe(accepted);
		});
	});

	it.each([
		["ar", undefined],
		["ar", "ar"],
		["en", "ar"],
	] as const)("uses Arabic labels with renderer %s and stream locale %s", async (rendererLocale, locale) => {
		const onAction = vi.fn<ActionHandler>();
		render(
			<TensquadsRenderer stream={actionStream("working", locale)} locale={rendererLocale} onAction={onAction} />,
		);
		expect(screen.getAllByText("قيد العمل").length).toBeGreaterThan(0);
		expect(screen.getAllByText("الخطوات").length).toBeGreaterThan(0);
		expect(screen.getByText("الوقت المنقضي").nextElementSibling?.textContent).toBe("٣٠ د");
		expect(screen.getByRole("row", { name: /Research, ريو/ }).getAttribute("aria-label")).toContain("١٥ د ٣٠ ث");
		await act(async () => {
			fireEvent.click(screen.getByRole("button", { name: "إيقاف مؤقت" }));
		});
		expect(onAction).toHaveBeenCalledWith(expect.objectContaining({ humanFriendlyMessage: "إيقاف مؤقت" }));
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

	it("renders, navigates, selects, and counts steps across three or more levels", () => {
		const onSelect = vi.fn();
		const deepSteps: readonly RunWaterfallStep[] = [
			{
				id: "root",
				agent: "petra",
				title: "Coordinate launch",
				start: 0,
				duration: 10,
				status: "done",
				detail: {
					outputs: [{ kind: "file", label: "plan.md" }],
				},
				children: [
					{
						id: "child",
						agent: "rio",
						title: "Audit competitors",
						start: 2,
						duration: 8,
						status: "running",
						children: [
							{
								id: "grandchild",
								agent: "zurich",
								title: "Verify SAR margins",
								start: 11,
								duration: 4.5,
								status: "done",
								detail: {
									input: "Storefront CSV prices.",
									outputs: [
										{ kind: "file", label: "margins.csv" },
										{ kind: "draft", label: "Margin notes" },
									],
								},
							},
						],
					},
				],
			},
		];

		render(
			<RunWaterfall
				title="Deep nested run"
				state="working"
				scale={20}
				steps={deepSteps}
				onSelectedStepIdChange={onSelect}
			/>,
		);

		// Summary statistics include the grandchild's endpoint (11 + 4.5 = 15.5m), completion count (2 / 3),
		// outputs (1 + 2 = 3), and unique squadmates (petra, rio, zurich = 3).
		expect(screen.getByText("Elapsed").nextElementSibling?.textContent).toBe("15m 30s");
		expect(screen.getAllByText("Steps")[0]?.nextElementSibling?.textContent).toBe("2 / 3");
		expect(screen.getByText("Outputs").nextElementSibling?.textContent).toBe("3");
		expect(screen.getByText("Squadmates").nextElementSibling?.textContent).toBe("3");

		const rootRow = screen.getByRole("row", { name: /Coordinate launch/ });
		const childRow = screen.getByRole("row", { name: /Audit competitors/ });
		const grandchildRow = screen.getByRole("row", { name: /Verify SAR margins/ });

		expect(rootRow.getAttribute("aria-level")).toBe("1");
		expect(childRow.getAttribute("aria-level")).toBe("2");
		expect(childRow.getAttribute("aria-expanded")).toBe("true");
		expect(childRow.style.getPropertyValue("--ts-wf-depth")).toBe("1");
		expect(grandchildRow.getAttribute("aria-level")).toBe("3");
		expect(grandchildRow.getAttribute("aria-expanded")).toBeNull();
		expect(grandchildRow.style.getPropertyValue("--ts-wf-depth")).toBe("2");

		// Keyboard navigation reaches the grandchild and folds/unfolds the middle node.
		rootRow.focus();
		fireEvent.keyDown(rootRow, { key: "ArrowDown" });
		expect(document.activeElement).toBe(childRow);
		fireEvent.keyDown(childRow, { key: "ArrowDown" });
		expect(document.activeElement).toBe(grandchildRow);

		// Select grandchild with Enter -> opens its detail panel.
		fireEvent.keyDown(grandchildRow, { key: "Enter" });
		expect(onSelect).toHaveBeenLastCalledWith("grandchild", expect.objectContaining({ reason: "item-press" }));
		expect(grandchildRow.getAttribute("aria-selected")).toBe("true");
		expect(screen.getByText("Storefront CSV prices.")).toBeTruthy();
		expect(screen.getByText("margins.csv")).toBeTruthy();

		// Escape closes detail panel and keeps focus on grandchild.
		fireEvent.keyDown(grandchildRow, { key: "Escape" });
		expect(screen.queryByText("Storefront CSV prices.")).toBeNull();
		expect(document.activeElement).toBe(grandchildRow);

		// ArrowLeft from grandchild moves focus to its parent (child), then folds child.
		fireEvent.keyDown(grandchildRow, { key: "ArrowLeft" });
		expect(document.activeElement).toBe(childRow);
		fireEvent.keyDown(childRow, { key: "ArrowLeft" });
		expect(childRow.getAttribute("aria-expanded")).toBe("false");
		expect(screen.queryByRole("row", { name: /Verify SAR margins/ })).toBeNull();

		// Unfold child via its nested fold button and select grandchild by click.
		fireEvent.click(screen.getByRole("button", { name: "Unfold Audit competitors" }));
		const restoredGrandchild = screen.getByRole("row", { name: /Verify SAR margins/ });
		fireEvent.click(restoredGrandchild);
		expect(screen.getByText("Storefront CSV prices.")).toBeTruthy();
	});

	it("rejects OpenUI steps nested deeper than two levels instead of silently stripping them", () => {
		const validTwoLevel = RunWaterfallOpenUI.props.safeParse({
			title: "Market research",
			state: "working",
			scale: 20,
			steps: [
				{
					id: "parent",
					agent: "petra",
					title: "Parent",
					start: 0,
					duration: 5,
					status: "done",
					children: [{ id: "child", agent: "rio", title: "Child", start: 1, duration: 2, status: "done" }],
				},
			],
		});
		expect(validTwoLevel.success).toBe(true);

		const invalidThreeLevel = RunWaterfallOpenUI.props.safeParse({
			title: "Market research",
			state: "working",
			scale: 20,
			steps: [
				{
					id: "parent",
					agent: "petra",
					title: "Parent",
					start: 0,
					duration: 5,
					status: "done",
					children: [
						{
							id: "child",
							agent: "rio",
							title: "Child",
							start: 1,
							duration: 2,
							status: "done",
							children: [
								{
									id: "grandchild",
									agent: "zurich",
									title: "Grandchild",
									start: 2,
									duration: 1,
									status: "done",
								},
							],
						},
					],
				},
			],
		});
		expect(invalidThreeLevel.success).toBe(false);
	});
});
