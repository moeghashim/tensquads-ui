import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { PlatformApprovalRequest } from "../../../schemas/platform.js";
import { ApprovalCard } from "../../ApprovalCard/ApprovalCard.js";
import { BarChart } from "../../BarChart/BarChart.js";
import { Bars } from "../../Bars/Bars.js";
import { Button } from "../../Button/Button.js";
import { ChatReply } from "../../ChatReply/ChatReply.js";
import { Chip } from "../../Chip/Chip.js";
import { DataTable } from "../../DataTable/DataTable.js";
import { Distribution } from "../../Distribution/Distribution.js";
import {
	SegmentedControl,
	SegmentedControlIndicator,
	SegmentedControlItem,
} from "../../SegmentedControl/SegmentedControl.js";
import { Sidebar, SidebarItem } from "../../Sidebar/Sidebar.js";
import { StatTile } from "../../StatTile/StatTile.js";
import { ThemeToggle } from "../../ThemeToggle/ThemeToggle.js";
import { Toolbar } from "../../Toolbar/Toolbar.js";

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

const approvalRequest: PlatformApprovalRequest = {
	seq: 1,
	at: "2026-12-01T00:00:00.000Z",
	type: "approval_request",
	approvalId: "a-motion",
	action: "refund",
	content: "Refund order 99",
	contentHash: "hash-99",
	rule: null,
	limit: null,
	amount: 10_000_000,
	bot: "support-bot",
	taskId: "task-99",
};

describe("component motion recipes", () => {
	it("applies press and pending icon swap on Button while keeping content in layout", async () => {
		let resolve!: () => void;
		const { container } = render(
			<Button
				onClick={() =>
					new Promise<void>((done) => {
						resolve = done;
					})
				}
			>
				Save
			</Button>,
		);
		const button = screen.getByRole("button", { name: "Save" });
		expect(button).toHaveClass("ts-motion-press");
		const content = container.querySelector(".ts-button__content");
		const spinner = container.querySelector(".ts-button__spinner");
		expect(content).not.toHaveAttribute("data-ts-off");
		expect(spinner).toHaveAttribute("data-ts-off");

		fireEvent.click(button);
		expect(button).toHaveAttribute("data-pending");
		expect(content).toHaveAttribute("data-ts-off");
		expect(spinner).not.toHaveAttribute("data-ts-off");

		await act(async () => resolve());
		expect(content).not.toHaveAttribute("data-ts-off");
		expect(spinner).toHaveAttribute("data-ts-off");
	});

	it("applies press motion to Chip, Toolbar buttons, and Sidebar items", () => {
		const { container } = render(
			<>
				<Chip name="orders_schema" icon={<span>#</span>} />
				<Toolbar
					label="Canvas tools"
					items={[
						{ type: "toggle", id: "pan", label: "Pan", icon: <span />, pressed: true, onPressedChange: vi.fn() },
						{ type: "button", id: "undo", label: "Undo", icon: <span />, onClick: vi.fn() },
					]}
				/>
				<Sidebar label="Main">
					<SidebarItem icon={<span />}>Overview</SidebarItem>
				</Sidebar>
			</>,
		);
		expect(screen.getByRole("button", { name: "orders_schema" })).toHaveClass("ts-motion-press");
		expect(screen.getByRole("button", { name: "Pan" })).toHaveClass("ts-motion-press");
		expect(screen.getByRole("button", { name: "Undo" })).toHaveClass("ts-motion-press");
		expect(container.querySelector(".ts-sidebar-item")).toHaveClass("ts-motion-press");
	});

	it("swaps sun and moon icons in ThemeToggle with ts-motion-swap", () => {
		const { container, rerender } = render(<ThemeToggle value="light" />);
		expect(container.querySelector(".ts-motion-swap--icon")).toBeInTheDocument();
		expect(container.querySelector(".ts-theme-toggle__sun")).not.toHaveAttribute("data-ts-off");
		expect(container.querySelector(".ts-theme-toggle__moon")).toHaveAttribute("data-ts-off");

		rerender(<ThemeToggle value="dark" />);
		expect(container.querySelector(".ts-theme-toggle__sun")).toHaveAttribute("data-ts-off");
		expect(container.querySelector(".ts-theme-toggle__moon")).not.toHaveAttribute("data-ts-off");
	});

	it("wires SegmentedControlIndicator to the shared layout key", () => {
		const { container } = render(
			<SegmentedControl aria-label="Mode" defaultValue="a">
				<SegmentedControlIndicator />
				<SegmentedControlItem value="a">A</SegmentedControlItem>
				<SegmentedControlItem value="b">B</SegmentedControlItem>
			</SegmentedControl>,
		);
		expect(container.querySelector('[data-slot="segmented-control-indicator"]')).toHaveAttribute(
			"data-ts-layout-key",
			"segmented-indicator",
		);
	});

	it("plays drawn marks on ApprovalCard only when a decision lands after mount", async () => {
		const { container } = render(<ApprovalCard request={approvalRequest} decision="approve" />);
		expect(container.querySelector(".ts-approval-card__outcome")).not.toHaveAttribute("data-ts-play");

		cleanup();
		const next = render(<ApprovalCard request={approvalRequest} />);
		fireEvent.click(screen.getByRole("button", { name: "Approve" }));
		const outcome = await next.findByText("Approved");
		expect(outcome).toHaveClass("ts-motion-mark");
		expect(outcome).toHaveAttribute("data-ts-play");
		expect(outcome.querySelector("[data-ts-stroke]")).toBeInTheDocument();

		next.rerender(<ApprovalCard request={approvalRequest} decision="reject" />);
		expect(next.container.querySelectorAll("[data-ts-stroke]")).toHaveLength(2);
	});

	it("rolls changed digits on StatTile and reveals charts once in view", () => {
		const observers: Array<{ callback: IntersectionObserverCallback; disconnect: ReturnType<typeof vi.fn> }> = [];
		class MockIntersectionObserver {
			disconnect = vi.fn();
			observe = vi.fn();
			unobserve = vi.fn();
			constructor(callback: IntersectionObserverCallback) {
				observers.push({ callback, disconnect: this.disconnect });
			}
		}
		vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);

		const { container, rerender } = render(
			<>
				<StatTile label="Revenue" value="12,480" series={[2, 4, 6]} />
				<BarChart
					points={[
						{ label: "Mon", value: 10 },
						{ label: "Tue", value: 20 },
					]}
				/>
				<Bars rows={[{ label: "Orders", value: 10, display: "10" }]} />
				<Distribution
					parts={[
						{ label: "Direct", value: 60 },
						{ label: "Referral", value: 40 },
					]}
				/>
			</>,
		);
		expect(container.querySelectorAll("[data-ts-pending]").length).toBeGreaterThanOrEqual(5);
		expect(container.querySelector(".ts-motion-rolling-text [data-ts-play]")).toBeNull();

		rerender(
			<>
				<StatTile label="Revenue" value="12,960" series={[2, 4, 6]} />
				<BarChart
					points={[
						{ label: "Mon", value: 10 },
						{ label: "Tue", value: 20 },
					]}
				/>
				<Bars rows={[{ label: "Orders", value: 10, display: "10" }]} />
				<Distribution
					parts={[
						{ label: "Direct", value: 60 },
						{ label: "Referral", value: 40 },
					]}
				/>
			</>,
		);
		expect(container.querySelector(".ts-motion-rolling-text [data-ts-play]")).not.toBeNull();

		act(() => {
			for (const entry of observers) {
				entry.callback([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver);
			}
		});
		expect(container.querySelectorAll("[data-ts-pending]")).toHaveLength(0);
		expect(container.querySelectorAll("[data-ts-play]").length).toBeGreaterThanOrEqual(5);
		for (const entry of observers) expect(entry.disconnect).toHaveBeenCalledOnce();
	});

	it.each([
		["ltr", false],
		["rtl", false],
		["ltr", true],
		["rtl", true],
	] as const)("animates repeated DataTable sorts in %s with reduced motion %s", async (dir, reduced) => {
		const translations = new Map<HTMLElement, number>();
		const finishers: Array<() => void> = [];
		vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
			const index = this.matches("tbody tr") ? Array.from(this.parentElement!.children).indexOf(this) : 0;
			return { top: 100 + index * 40 + (translations.get(this) ?? 0) } as DOMRect;
		});
		const animate = vi.fn(function (this: HTMLElement, frames: Keyframe[]) {
			const element = this;
			const transform = frames[0]?.transform;
			if (typeof transform === "string") {
				translations.set(element, Number.parseFloat(transform.slice("translateY(".length)));
			}
			const finished = new Promise<void>((resolve) => {
				finishers.push(() => {
					translations.delete(element);
					resolve();
				});
			});
			return { cancel: () => translations.delete(element), finished } as unknown as Animation;
		});
		const rowsA = [
			{ id: "r1", cells: { name: "Alpha" } },
			{ id: "r2", cells: { name: "Beta" } },
		];
		const rowsB = [rowsA[1]!, rowsA[0]!];
		const table = (rows: typeof rowsA) => (
			<div dir={dir} data-ts-motion-reduced={reduced ? "" : undefined}>
				<DataTable caption="Items" columns={[{ key: "name", label: "Name" }]} rows={rows} />
			</div>
		);
		const { container, rerender } = render(table(rowsA));
		for (const row of container.querySelectorAll("tbody tr")) {
			Object.defineProperty(row, "animate", { configurable: true, value: animate });
		}
		expect(animate).not.toHaveBeenCalled();

		for (const rows of [rowsB, rowsA, rowsB, rowsA]) {
			animate.mockClear();
			rerender(table(rows));
			expect(Array.from(container.querySelectorAll("tbody tr"), (row) => row.textContent)).toEqual(
				rows.map((row) => row.cells.name),
			);
			expect(animate).toHaveBeenCalledTimes(2);
			for (const [index, delta] of [40, -40].entries()) {
				expect(animate.mock.calls[index]?.[0]).toEqual(
					reduced
						? [{ opacity: 0 }, { opacity: 1 }]
						: [{ transform: `translateY(${delta}px)` }, { transform: "none" }],
				);
			}
			if (rows === rowsB) {
				await act(async () => {
					for (const finish of finishers.splice(0)) finish();
				});
			}
		}
		animate.mockClear();
		rerender(table([...rowsA]));
		expect(animate).not.toHaveBeenCalled();
	});

	it("applies content resolve to streaming ChatReply and leaves static replies at rest", () => {
		const { container } = render(<ChatReply reply="Done." />);
		expect(container.querySelector(".ts-motion-resolve")).toBeNull();
		cleanup();

		const streaming = render(<ChatReply reply="First paragraph." isStreaming />);
		expect(streaming.container.querySelector(".ts-motion-resolve[data-ts-resolved]")).toBeInTheDocument();
		expect(streaming.container.querySelector("[data-ts-content]")).toBeInTheDocument();
	});
});
