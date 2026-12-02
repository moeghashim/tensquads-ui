import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import { ChatReply } from "../ChatReply/ChatReply.js";
import { type LiveRun, LiveRuns } from "./LiveRuns.js";

afterEach(() => {
	cleanup();
});

const baseNow = Date.parse("2026-12-01T12:00:00.000Z");

const sampleRuns: LiveRun[] = [
	{
		id: "r-old",
		agent: "pisa",
		title: "Confirm Aramex pickup labels",
		meta: "Pisa · 18 parcels",
		state: "done",
		startedAt: baseNow - 120_000,
		durationSeconds: 34,
		mine: true,
	},
	{
		id: "r-needs",
		agent: "zurich",
		title: "Reconcile Mada settlements",
		meta: "Zurich · Batch",
		reference: "MADA-2026-1128",
		state: "needs",
		startedAt: baseNow - 78_000,
		mine: true,
	},
	{
		id: "r-new",
		agent: "giza",
		title: "Sync stock across 3 warehouses",
		meta: "Giza · 148 SKUs checked",
		state: "running",
		startedAt: baseNow - 42_000,
		mine: false,
	},
	{
		id: "r-fail",
		agent: "kyoto",
		title: "Reply to late delivery tickets",
		meta: "Kyoto · Rate limit",
		state: "failed",
		startedAt: baseNow - 90_000,
		mine: false,
	},
];

describe("LiveRuns", () => {
	it.each(["all", "mine", "needs"] as const)("sorts mixed timestamps consistently in %s", (filter) => {
		const runs: LiveRun[] = [
			{ id: "old", title: "Old", agent: "rio", state: "needs", mine: true, startedAt: 1000 },
			{ id: "undated", title: "Undated", agent: "rio", state: "needs", mine: true },
			{ id: "new", title: "New", agent: "rio", state: "needs", mine: true, startedAt: 3000 },
			{ id: "undated2", title: "Undated second", agent: "rio", state: "needs", mine: true },
		];
		const { container } = render(<LiveRuns runs={runs} defaultFilter={filter} />);
		expect(
			Array.from(container.querySelectorAll(".ts-live-runs__row-title"), (element) => element.textContent),
		).toEqual(["New", "Old", "Undated", "Undated second"]);
	});

	it.each(["en", "ar"] as const)("keeps terminal durations independent of the host clock in %s", (locale) => {
		const runs: LiveRun[] = [
			{ id: "missing", title: "No end", agent: "rio", state: "done", startedAt: 0 },
			{ id: "ended", title: "Has end", agent: "rio", state: "done", startedAt: 0, endedAt: 45000 },
			{ id: "duration", title: "Has duration", agent: "rio", state: "done", startedAt: 0, durationSeconds: 30 },
			{ id: "failed", title: "Failed", agent: "rio", state: "failed", startedAt: 0 },
		];
		const { container, rerender } = render(<LiveRuns runs={runs} now={60000} locale={locale} />);
		const timers = () =>
			Array.from(container.querySelectorAll(".ts-live-runs__timer"), (element) => element.textContent);
		expect(timers()).toEqual(locale === "ar" ? ["٠:٤٥", "٠:٣٠"] : ["0:45", "0:30"]);
		rerender(<LiveRuns runs={runs} now={120000} locale={locale} />);
		expect(timers()).toEqual(locale === "ar" ? ["٠:٤٥", "٠:٣٠"] : ["0:45", "0:30"]);
	});

	it("keeps controlled filters host-owned and supports primitive agent selection", async () => {
		const agent = createAgent();
		const onFilterChange = vi.fn();
		const { rerender } = render(<LiveRuns runs={sampleRuns} filter="all" onFilterChange={onFilterChange} />);
		fireEvent.click(screen.getByRole("radio", { name: /Mine/ }));
		expect(onFilterChange).toHaveBeenLastCalledWith("mine");
		expect(screen.getByRole("radio", { name: /All/ })).toBeChecked();
		rerender(<LiveRuns runs={sampleRuns} filter="mine" onFilterChange={onFilterChange} />);
		expect(screen.getByRole("radio", { name: /Mine/ })).toBeChecked();
		cleanup();
		render(<LiveRuns runs={sampleRuns} />);
		await act(async () => {
			const result = await agent.act({ steps: [{ ref: "Live runs", action: "setFilter", args: ["needs"] }] });
			expect(result.ok).toBe(true);
		});
		expect(screen.getByRole("radio", { name: /Needs you/ })).toBeChecked();
		expect(screen.queryByText("Sync stock across 3 warehouses")).toBeNull();
	});

	it("sorts newest first, computes elapsed timers from host now, and never announces timer ticks", () => {
		const { container, rerender } = render(<LiveRuns runs={sampleRuns} now={baseNow} />);
		const titles = Array.from(container.querySelectorAll(".ts-live-runs__row-title"), (el) => el.textContent);
		expect(titles).toEqual([
			"Sync stock across 3 warehouses",
			"Reconcile Mada settlements",
			"Reply to late delivery tickets",
			"Confirm Aramex pickup labels",
		]);
		expect(container.querySelector(".ts-live-runs__timer")).toHaveTextContent("0:42");
		// Timer uses RollingDigits with live="off" so no aria-live inside timers
		expect(container.querySelector(".ts-live-runs__timer [aria-live]")).toBeNull();

		rerender(<LiveRuns runs={sampleRuns} now={baseNow + 5000} />);
		expect(container.querySelector(".ts-live-runs__timer")).toHaveTextContent("0:47");
		expect(screen.getByRole("status")).toHaveTextContent("");
	});

	it("filters by All, Mine, and Needs you with counts and radiogroup keyboard navigation", () => {
		const onFilterChange = vi.fn();
		render(<LiveRuns runs={sampleRuns} now={baseNow} onFilterChange={onFilterChange} />);

		const allRadio = screen.getByRole("radio", { name: /All\s*4/ });
		const mineRadio = screen.getByRole("radio", { name: /Mine\s*2/ });
		const needsRadio = screen.getByRole("radio", { name: /Needs you\s*1/ });

		expect(allRadio).toBeChecked();
		fireEvent.click(mineRadio);
		expect(mineRadio).toBeChecked();
		expect(onFilterChange).toHaveBeenCalledWith("mine");
		expect(screen.queryByText("Sync stock across 3 warehouses")).toBeNull();
		expect(screen.getByText("Reconcile Mada settlements")).toBeInTheDocument();

		fireEvent.click(needsRadio);
		expect(needsRadio).toBeChecked();
		expect(onFilterChange).toHaveBeenCalledWith("needs");
		expect(screen.getByText("Reconcile Mada settlements")).toBeInTheDocument();
		expect(screen.queryByText("Confirm Aramex pickup labels")).toBeNull();
	});

	it("calls onOpen when Open is clicked on a needs run", () => {
		const onOpen = vi.fn();
		render(<LiveRuns runs={sampleRuns} now={baseNow} onOpen={onOpen} />);
		fireEvent.click(screen.getByRole("button", { name: "Open: Reconcile Mada settlements" }));
		expect(onOpen).toHaveBeenCalledOnce();
		expect(onOpen).toHaveBeenCalledWith(expect.objectContaining({ id: "r-needs" }));
	});

	it.each(["en", "ar"] as const)("contains rejected OpenUI actions and permits another Open in %s", async (locale) => {
		const onAction = vi.fn().mockRejectedValueOnce(new Error("Host refused Open")).mockResolvedValue(true);
		const onError = vi.fn();
		render(
			<TensquadsRenderer
				stream={`root = LiveRuns(${JSON.stringify(sampleRuns)}, ${baseNow})`}
				locale={locale}
				onAction={onAction}
				onError={onError}
			/>,
		);
		const button = screen.getByRole("button", {
			name: `${locale === "ar" ? "فتح" : "Open"}: Reconcile Mada settlements`,
		});
		await act(async () => {
			fireEvent.click(button);
			await new Promise((resolve) => setTimeout(resolve, 0));
		});
		expect(onAction).toHaveBeenCalledExactlyOnceWith(
			expect.objectContaining({
				type: "OpenRun",
				params: { runId: "r-needs", title: "Reconcile Mada settlements" },
			}),
		);
		expect(button).toBeEnabled();
		expect(button.closest("li")).toHaveAttribute("data-state", "needs");
		expect(screen.getAllByRole("listitem")).toHaveLength(4);
		expect(screen.getByRole("radio", { name: locale === "ar" ? /الكل/ : /All/ })).toBeChecked();
		expect(screen.getByRole("status")).toBeEmptyDOMElement();
		expect(onError.mock.calls.flatMap((call) => call[0] ?? [])).toEqual([]);
		await act(async () => {
			fireEvent.click(button);
		});
		expect(onAction).toHaveBeenCalledTimes(2);
		expect(button.closest("li")).toHaveAttribute("data-state", "needs");
	});

	it("announces new runs and status changes in the polite live region and draws check on settle", () => {
		const { container, rerender } = render(<LiveRuns runs={sampleRuns} now={baseNow} />);
		// Initially-done run does not play drawn check animation
		const initialDoneRow = container.querySelector('[data-state="done"]');
		expect(initialDoneRow?.querySelector(".ts-live-runs__check")).not.toHaveAttribute("data-ts-play");

		const updated: LiveRun[] = [
			{
				id: "r-brand-new",
				agent: "rio",
				title: "Write Arabic descriptions",
				state: "running",
				startedAt: baseNow,
				mine: true,
			},
			...sampleRuns.map((run) =>
				run.id === "r-new" ? { ...run, state: "done" as const, durationSeconds: 45 } : run,
			),
		];
		rerender(<LiveRuns runs={updated} now={baseNow + 3000} />);

		const status = screen.getByRole("status");
		expect(status).toHaveTextContent(/New run: Write Arabic descriptions/);
		expect(status).toHaveTextContent(/Sync stock across 3 warehouses: Done/);

		const entered = container.querySelector('[data-ts-layout-key="r-brand-new"]');
		expect(entered).toHaveAttribute("data-ts-entering");

		const settled = container.querySelector('[data-ts-layout-key="r-new"] .ts-live-runs__check');
		expect(settled).toHaveAttribute("data-ts-play");
	});

	it("renders empty state and Arabic localized copy with Arabic-Indic digits", () => {
		const { rerender } = render(<LiveRuns runs={[]} locale="ar" />);
		expect(screen.getByText("لا توجد عمليات الآن")).toBeInTheDocument();
		expect(screen.getByText("لا عمليات نشطة الآن")).toBeInTheDocument();

		rerender(<LiveRuns runs={sampleRuns} now={baseNow} locale="ar" />);
		expect(screen.getByText("١ قيد العمل")).toBeInTheDocument();
		expect(screen.getByRole("radio", { name: /الكل\s*٤/ })).toBeInTheDocument();
	});

	it.each(["en", "ar"] as const)("renders OpenUI fixture in %s without error", (locale) => {
		const stream = readFileSync(
			resolve(process.cwd(), `packages/ui/src/react/LiveRuns/LiveRuns.fixture.${locale}.txt`),
			"utf8",
		);
		const onError = vi.fn();
		render(<TensquadsRenderer stream={stream} locale={locale} onError={onError} />);
		expect(onError.mock.calls.flatMap((call) => call[0] ?? [])).toEqual([]);
		expect(
			screen.getByRole("region", { name: locale === "ar" ? "العمليات الحية" : "Live runs" }),
		).toBeInTheDocument();
	});

	it.each(["streaming", "locked"] as const)("disables Open with aria-disabled and blocks dispatch when %s", (mode) => {
		const onAction = vi.fn();
		const stream = `root = LiveRuns(${JSON.stringify(sampleRuns)}, ${baseNow})`;
		render(
			mode === "streaming" ? (
				<TensquadsRenderer stream={stream} isStreaming onAction={onAction} />
			) : (
				<ChatReply reply={`\`\`\`openui\n${stream}\n\`\`\``} locked onAction={onAction} />
			),
		);

		const openButton = screen.getByRole("button", { name: "Open: Reconcile Mada settlements" });
		expect(openButton).not.toBeDisabled();
		expect(openButton).toHaveAttribute("aria-disabled", "true");
		openButton.focus();
		expect(openButton).toHaveFocus();

		fireEvent.click(openButton);
		expect(onAction).not.toHaveBeenCalled();
	});
});
