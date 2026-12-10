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
import { RollingNumber } from "../../RollingNumber/RollingNumber.js";
import {
	SegmentedControl,
	SegmentedControlIndicator,
	SegmentedControlItem,
} from "../../SegmentedControl/SegmentedControl.js";
import { Sidebar, SidebarItem } from "../../Sidebar/Sidebar.js";
import { StatTile } from "../../StatTile/StatTile.js";
import { ThemeToggle } from "../../ThemeToggle/ThemeToggle.js";
import { Toolbar } from "../../Toolbar/Toolbar.js";
import { RollingDigits } from "./RollingDigits.js";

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
			const transform = frames[0]?.transform;
			if (typeof transform === "string") {
				translations.set(this, Number.parseFloat(transform.slice("translateY(".length)));
			}
			const finished = new Promise<void>((resolve) => {
				finishers.push(() => {
					translations.delete(this);
					resolve();
				});
			});
			return { cancel: () => translations.delete(this), finished } as unknown as Animation;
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

function readVisibleNodeText(node: Node): string {
	if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? "";
	if (!(node instanceof HTMLElement)) return "";
	if (node.classList.contains("ts-motion-wheel")) {
		const reel = node.firstElementChild as HTMLElement | null;
		const index = Number(reel?.style.getPropertyValue("--motion-digit"));
		return reel?.children[index]?.textContent ?? "";
	}
	let result = "";
	for (const child of node.childNodes) result += readVisibleNodeText(child);
	return result;
}

function readVisibleRollingText(container: HTMLElement, reduced: boolean): string {
	if (reduced) return container.querySelector(".ts-motion-rolling-text")?.textContent ?? "";
	const wheels = container.querySelector(".ts-motion-wheels");
	return wheels ? readVisibleNodeText(wheels) : "";
}

function readLtrRuns(container: HTMLElement): string[] {
	return Array.from(container.querySelectorAll<HTMLElement>('.ts-motion-wheels bdi.ts-motion-number[dir="ltr"]')).map(
		(run) => readVisibleNodeText(run),
	);
}

describe("RollingDigits locale and separator ordering", () => {
	it.each([
		["ltr", false],
		["rtl", false],
		["ltr", true],
		["rtl", true],
	] as const)("keeps Persian digits and Arabic separators in one run (%s, reduced=%s)", (dir, reduced) => {
		const format = { numberingSystem: "arabext" };
		const formatter = new Intl.NumberFormat("ar", format);
		const number = (value: number) => (
			<div dir={dir} data-ts-motion-reduced={reduced ? "" : undefined}>
				<RollingNumber value={value} locale="ar" format={format} />
			</div>
		);
		const { container, rerender } = render(number(14820.5));

		expect(formatter.format(14820.5)).toBe("۱۴٬۸۲۰٫۵");
		for (const value of [14820.5, 25946.75]) {
			rerender(number(value));
			const expected = formatter.format(value);
			expect(readLtrRuns(container)).toEqual([expected]);
			expect(readVisibleRollingText(container, reduced)).toBe(expected);
			expect(container.querySelectorAll('[aria-live="polite"][aria-atomic="true"]')).toHaveLength(1);
			expect(container.querySelector('[aria-live="polite"]')).toHaveTextContent(expected);
		}
	});

	const cases = (locale: "en" | "ar") => {
		const intlLocale = locale === "ar" ? "ar-EG-u-nu-arab" : "en-US";
		const timeFmt = new Intl.DateTimeFormat(intlLocale, {
			hour: "2-digit",
			minute: "2-digit",
			hour12: false,
			timeZone: "UTC",
		});
		const numberFmt = new Intl.NumberFormat(intlLocale) as Intl.NumberFormat & {
			formatRange(start: number, end: number): string;
		};
		const currencyFmt = new Intl.NumberFormat(intlLocale, { style: "currency", currency: "SAR" });
		const percentFmt = new Intl.NumberFormat(intlLocale, { style: "percent" });
		const t1 = timeFmt.format(new Date("2026-01-01T01:00:00Z"));
		const t2 = timeFmt.format(new Date("2026-01-01T02:30:00Z"));
		const prefix = locale === "ar" ? "بعد " : "After ";
		return [
			{
				kind: "time",
				initial: t1,
				next: t2,
				initialRuns: [t1],
				nextRuns: [t2],
			},
			{
				kind: "prefixed time",
				initial: `${prefix}${t1}`,
				next: `${prefix}${t2}`,
				initialRuns: [t1],
				nextRuns: [t2],
			},
			{
				kind: "time range",
				initial: timeFmt.formatRange(new Date("2026-01-01T06:00:00Z"), new Date("2026-01-01T08:00:00Z")),
				next: timeFmt.formatRange(new Date("2026-01-01T14:00:00Z"), new Date("2026-01-01T17:00:00Z")),
				initialRuns: [
					timeFmt.format(new Date("2026-01-01T06:00:00Z")),
					timeFmt.format(new Date("2026-01-01T08:00:00Z")),
				],
				nextRuns: [
					timeFmt.format(new Date("2026-01-01T14:00:00Z")),
					timeFmt.format(new Date("2026-01-01T17:00:00Z")),
				],
			},
			{
				kind: "number range",
				initial: numberFmt.formatRange(100, 250),
				next: numberFmt.formatRange(120, 300),
				initialRuns: [numberFmt.format(100), numberFmt.format(250)],
				nextRuns: [numberFmt.format(120), numberFmt.format(300)],
			},
			{
				kind: "currency",
				initial: currencyFmt.format(14820.5),
				next: currencyFmt.format(14946),
				initialRuns: [locale === "ar" ? "١٤٬٨٢٠٫٥٠" : "14,820.50"],
				nextRuns: [locale === "ar" ? "١٤٬٩٤٦٫٠٠" : "14,946.00"],
			},
			{
				kind: "percent",
				initial: percentFmt.format(0.43),
				next: percentFmt.format(0.58),
				initialRuns: [locale === "ar" ? "٤٣" : "43%"],
				nextRuns: [locale === "ar" ? "٥٨" : "58%"],
			},
			{
				kind: "grouped number",
				initial: numberFmt.format(14820.5),
				next: numberFmt.format(25946.75),
				initialRuns: [numberFmt.format(14820.5)],
				nextRuns: [numberFmt.format(25946.75)],
			},
		];
	};

	it.each([
		["en", "ltr", false],
		["en", "ltr", true],
		["ar", "rtl", false],
		["ar", "rtl", true],
	] as const)(
		"matches static Intl output and keeps separator groups intact in %s (%s, reduced=%s)",
		(locale, dir, reduced) => {
			for (const entry of cases(locale)) {
				const { container, rerender } = render(
					<div dir={dir} data-ts-motion-reduced={reduced ? "" : undefined}>
						<RollingDigits value={entry.initial} />
					</div>,
				);

				expect(readVisibleRollingText(container, reduced), `${entry.kind} initial`).toBe(entry.initial);
				expect(readLtrRuns(container), `${entry.kind} initial runs`).toEqual(entry.initialRuns);

				const liveRegions = container.querySelectorAll('[aria-live="polite"][aria-atomic="true"]');
				expect(liveRegions).toHaveLength(1);
				expect(liveRegions[0]?.textContent).toBe(entry.initial);
				expect(container.querySelector(".ts-motion-wheels")).toHaveAttribute("aria-hidden", "true");

				rerender(
					<div dir={dir} data-ts-motion-reduced={reduced ? "" : undefined}>
						<RollingDigits value={entry.next} />
					</div>,
				);

				expect(readVisibleRollingText(container, reduced), `${entry.kind} updated`).toBe(entry.next);
				expect(readLtrRuns(container), `${entry.kind} updated runs`).toEqual(entry.nextRuns);
				expect(liveRegions[0]?.textContent).toBe(entry.next);
				expect(container.querySelector(".ts-motion-rolling-text [data-ts-play]")).not.toBeNull();
				cleanup();
			}
		},
	);
});
