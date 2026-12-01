import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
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
});
