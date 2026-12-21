import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import { ActivityFeed, type ActivityFeedStep } from "./ActivityFeed.js";

declare global {
	var __UI_SDK_STRICT__: boolean | undefined;
}
globalThis.__UI_SDK_STRICT__ = true;

afterEach(() => {
	cleanup();
});

const SAMPLE_STEPS_EN: readonly [ActivityFeedStep, ActivityFeedStep, ActivityFeedStep] = [
	{
		id: "map",
		label: "Mapping nearby competitors",
		state: "done",
		count: 6,
		countLabel: "places",
		detail: "Olaya · 2 km radius",
	},
	{
		id: "reviews",
		label: "Reading customer reviews",
		state: "running",
		count: 840,
		countLabel: "reviews",
		detail: "Delivery apps & maps",
	},
	{
		id: "hours",
		label: "Checking opening hours",
		state: "queued",
		count: 96,
		countLabel: "windows",
		detail: "Late-night gap check",
	},
];

const SAMPLE_STEPS_AR: readonly [ActivityFeedStep, ActivityFeedStep, ActivityFeedStep] = [
	{
		id: "map",
		label: "رصد المنافسين في الحي",
		state: "done",
		count: 6,
		countLabel: "مواقع",
		detail: "العليا · نطاق ٢ كم",
	},
	{
		id: "reviews",
		label: "قراءة تقييمات العملاء",
		state: "running",
		count: 840,
		countLabel: "تقييمًا",
		detail: "تطبيقات التوصيل والخرائط",
	},
	{
		id: "hours",
		label: "فحص ساعات العمل",
		state: "queued",
		count: 96,
		countLabel: "فترة",
		detail: "كشف فجوة الساعات المتأخرة",
	},
];

describe("ActivityFeed", () => {
	it("renders queued, running, and done states with visible markers, labels, details, and Intl counts", () => {
		const { container } = render(
			<ActivityFeed
				heading="Live research feed"
				subtitle="Machu · Market researcher"
				squadmate="machu"
				steps={SAMPLE_STEPS_EN}
			/>,
		);

		const root = container.querySelector('[data-slot="activity-feed"]');
		expect(root).toHaveAttribute("data-state", "running");
		expect(screen.getByRole("heading", { name: "Live research feed" })).toBeInTheDocument();
		expect(screen.getByText("Machu · Market researcher")).toBeInTheDocument();

		const items = container.querySelectorAll('[data-slot="activity-feed-step"]');
		expect(items).toHaveLength(3);
		expect(items[0]).toHaveAttribute("data-state", "done");
		expect(items[1]).toHaveAttribute("data-state", "running");
		expect(items[2]).toHaveAttribute("data-state", "queued");

		// Visible state text for every step, not colour alone
		expect(items[0]?.querySelector('[data-slot="activity-feed-state"]')).toHaveTextContent("Done");
		expect(items[1]?.querySelector('[data-slot="activity-feed-state"]')).toHaveTextContent("Running");
		expect(items[2]?.querySelector('[data-slot="activity-feed-state"]')).toHaveTextContent("Queued");

		// Visible markers for every step
		expect(items[0]?.querySelector('[data-slot="activity-feed-marker"] svg path')).toBeTruthy();
		expect(items[1]?.querySelector('[data-slot="activity-feed-marker"] svg path')).toBeTruthy();
		expect(items[2]?.querySelector('[data-slot="activity-feed-marker"] svg path')).toBeTruthy();

		// Intl-formatted count and count label
		expect(items[1]?.querySelector('[data-slot="activity-feed-count"]')).toHaveTextContent("840");
		expect(items[1]?.querySelector('[data-slot="activity-feed-count"]')).toHaveTextContent("reviews");

		// Squadmate matches overall running state and animates
		const squadmate = container.querySelector('[data-slot="activity-feed-squadmate"] .ts-squadmate');
		expect(squadmate).toHaveAttribute("data-state", "running");
		expect(squadmate).toHaveAttribute("data-animated");
	});

	it("updates Squadmate state to waiting when queued and done when all steps finish", () => {
		const queuedSteps: ActivityFeedStep[] = [
			{ id: "a", label: "Step A", state: "queued" },
			{ id: "b", label: "Step B", state: "queued" },
		];
		const { container, rerender } = render(<ActivityFeed heading="Queue" squadmate="machu" steps={queuedSteps} />);
		expect(container.querySelector('[data-slot="activity-feed"]')).toHaveAttribute("data-state", "queued");
		expect(container.querySelector(".ts-squadmate")).toHaveAttribute("data-state", "waiting");
		expect(container.querySelector(".ts-squadmate")).not.toHaveAttribute("data-animated");

		const doneSteps: ActivityFeedStep[] = [
			{ id: "a", label: "Step A", state: "done" },
			{ id: "b", label: "Step B", state: "done" },
		];
		rerender(<ActivityFeed heading="Queue" squadmate="machu" steps={doneSteps} />);
		expect(container.querySelector('[data-slot="activity-feed"]')).toHaveAttribute("data-state", "done");
		expect(container.querySelector(".ts-squadmate")).toHaveAttribute("data-state", "done");
		expect(container.querySelector(".ts-squadmate")).toHaveAttribute("data-animated");
	});

	it("keeps the squadmate still with animated={false} in the waiting, running and done states", () => {
		const overall = [
			["waiting", "queued"],
			["running", "running"],
			["done", "done"],
		] as const;
		for (const [mateState, stepState] of overall) {
			const { container, unmount } = render(
				<ActivityFeed
					heading="Live research feed"
					squadmate="machu"
					animated={false}
					steps={[{ id: "a", label: "Step A", state: stepState, count: 12, countLabel: "places" }]}
				/>,
			);
			const squadmate = container.querySelector('[data-slot="activity-feed-squadmate"] .ts-squadmate');
			expect(squadmate).toHaveAttribute("data-state", mateState);
			expect(squadmate).not.toHaveAttribute("data-animated");
			expect(screen.getByRole("img", { name: /Machu/ })).toBeInTheDocument();
			expect(container.querySelector('[data-slot="activity-feed-step"]')).toHaveAttribute("data-state", stepState);
			expect(container.querySelector('[data-slot="activity-feed-marker"] svg path')).toBeTruthy();
			expect(container.querySelector('[data-slot="activity-feed-count"]')).toHaveTextContent("12");
			expect(screen.getAllByRole("status")).toHaveLength(1);
			unmount();
		}
	});

	it("announces completions the same way with animated={false}", () => {
		const step: ActivityFeedStep = { id: "a", label: "Step A", state: "running" };
		const { rerender } = render(<ActivityFeed heading="Feed" squadmate="machu" animated={false} steps={[step]} />);
		const liveRegion = screen.getByRole("status");
		expect(liveRegion).toBeEmptyDOMElement();
		rerender(<ActivityFeed heading="Feed" squadmate="machu" animated={false} steps={[{ ...step, state: "done" }]} />);
		expect(liveRegion).toHaveTextContent("Step A: Done");
	});

	it("ignores animated without a squadmate", () => {
		const { container } = render(<ActivityFeed heading="Feed" animated={false} steps={SAMPLE_STEPS_EN} />);
		expect(container.querySelector(".ts-squadmate")).toBeNull();
		expect(container.querySelectorAll('[data-slot="activity-feed-step"]')).toHaveLength(3);
	});

	it.each([
		["present as false", ", false", false],
		["present as true", ", true", true],
		["null", ", null", true],
		["missing", "", true],
	] as const)("reads the OpenUI animated argument when %s", (_name, argument, moves) => {
		const stream = `root = ActivityFeed("Feed", [{"id": "a", "label": "Step A", "state": "running"}], "machu", "Machu · Market researcher"${argument})`;
		const errors: unknown[] = [];
		const { container } = render(
			<TensquadsRenderer stream={stream} locale="en" onError={(e) => errors.push(...e)} />,
		);
		expect(errors).toEqual([]);
		const squadmate = container.querySelector('[data-slot="activity-feed-squadmate"] .ts-squadmate');
		expect(squadmate).toHaveAttribute("data-state", "running");
		if (moves) expect(squadmate).toHaveAttribute("data-animated");
		else expect(squadmate).not.toHaveAttribute("data-animated");
	});

	it("keeps exactly one polite live region and announces only when a step becomes done", () => {
		const { container, rerender } = render(<ActivityFeed heading="Live research feed" steps={SAMPLE_STEPS_EN} />);

		// Only one polite live region in the whole component (counts must not have aria-live)
		const liveRegions = container.querySelectorAll('[aria-live="polite"]');
		expect(liveRegions).toHaveLength(1);
		const liveRegion = liveRegions[0];
		expect(liveRegion).toHaveAttribute("data-slot", "activity-feed-live");
		expect(liveRegion).toHaveTextContent("");

		// Changing count while still running must NOT announce
		rerender(
			<ActivityFeed
				heading="Live research feed"
				steps={[SAMPLE_STEPS_EN[0], { ...SAMPLE_STEPS_EN[1], count: 1240 }, SAMPLE_STEPS_EN[2]]}
			/>,
		);
		expect(liveRegion).toHaveTextContent("");

		// Moving a step from queued to running must NOT announce
		rerender(
			<ActivityFeed
				heading="Live research feed"
				steps={[
					SAMPLE_STEPS_EN[0],
					{ ...SAMPLE_STEPS_EN[1], count: 1240 },
					{ ...SAMPLE_STEPS_EN[2], state: "running" },
				]}
			/>,
		);
		expect(liveRegion).toHaveTextContent("");

		// Moving a step to done MUST announce that step
		rerender(
			<ActivityFeed
				heading="Live research feed"
				steps={[
					SAMPLE_STEPS_EN[0],
					{ ...SAMPLE_STEPS_EN[1], state: "done", count: 1240 },
					{ ...SAMPLE_STEPS_EN[2], state: "running" },
				]}
			/>,
		);
		expect(liveRegion).toHaveTextContent("Reading customer reviews: Done");
	});

	it.each(["en", "ar"] as const)("announces repeated completions after resets or removal in %s", (locale) => {
		const step: ActivityFeedStep = {
			id: "reviews",
			label: locale === "ar" ? "قراءة تقييمات العملاء" : "Reading customer reviews",
			state: "queued",
		};
		const expected = locale === "ar" ? "قراءة تقييمات العملاء: تم" : "Reading customer reviews: Done";
		const { rerender } = render(<ActivityFeed heading="Feed" locale={locale} steps={[step]} />);
		const liveRegion = screen.getByRole("status");
		expect(liveRegion).toBeEmptyDOMElement();

		for (const resetState of ["queued", "running", "removed"] as const) {
			rerender(<ActivityFeed heading="Feed" locale={locale} steps={[{ ...step, state: "done" }]} />);
			expect(liveRegion).toHaveTextContent(expected);
			rerender(<ActivityFeed heading="Feed" locale={locale} steps={[{ ...step, state: "done", count: 1240 }]} />);
			expect(liveRegion).toHaveTextContent(expected);
			rerender(
				<ActivityFeed
					heading="Feed"
					locale={locale}
					steps={resetState === "removed" ? [] : [{ ...step, state: resetState }]}
				/>,
			);
			expect(liveRegion).toBeEmptyDOMElement();
			rerender(<ActivityFeed heading="Feed" locale={locale} steps={[step]} />);
			expect(liveRegion).toBeEmptyDOMElement();
			rerender(<ActivityFeed heading="Feed" locale={locale} steps={[{ ...step, state: "done" }]} />);
			expect(liveRegion).toHaveTextContent(expected);
		}
	});

	it("renders Arabic RTL copy, Arabic-Indic Intl counts, and Arabic done announcements", () => {
		const { container, rerender } = render(
			<div dir="rtl">
				<ActivityFeed
					heading="سجل البحث المباشر"
					subtitle="ماتشو · باحث السوق"
					squadmate="machu"
					locale="ar"
					steps={SAMPLE_STEPS_AR}
				/>
			</div>,
		);

		const items = container.querySelectorAll('[data-slot="activity-feed-step"]');
		expect(items[0]?.querySelector('[data-slot="activity-feed-state"]')).toHaveTextContent("تم");
		expect(items[1]?.querySelector('[data-slot="activity-feed-state"]')).toHaveTextContent("قيد العمل");
		expect(items[2]?.querySelector('[data-slot="activity-feed-state"]')).toHaveTextContent("في الانتظار");

		// Arabic-Indic formatted count
		expect(items[1]?.querySelector('[data-slot="activity-feed-count"]')).toHaveTextContent("٨٤٠");

		// Transition to done announces in Arabic
		rerender(
			<div dir="rtl">
				<ActivityFeed
					heading="سجل البحث المباشر"
					subtitle="ماتشو · باحث السوق"
					squadmate="machu"
					locale="ar"
					steps={[SAMPLE_STEPS_AR[0], { ...SAMPLE_STEPS_AR[1], state: "done", count: 1240 }, SAMPLE_STEPS_AR[2]]}
				/>
			</div>,
		);
		const liveRegion = container.querySelector('[data-slot="activity-feed-live"]');
		expect(liveRegion).toHaveTextContent("قراءة تقييمات العملاء: تم");
	});

	it("keeps all states readable under reduced motion", () => {
		const { container } = render(
			<div data-ts-motion-reduced="">
				<ActivityFeed heading="Live research feed" squadmate="machu" steps={SAMPLE_STEPS_EN} />
			</div>,
		);

		expect(container.querySelector('[data-slot="activity-feed"]')).toBeInTheDocument();
		expect(screen.getByText("Mapping nearby competitors")).toBeInTheDocument();
		expect(screen.getByText("Reading customer reviews")).toBeInTheDocument();
		expect(screen.getByText("Checking opening hours")).toBeInTheDocument();
		expect(container.querySelectorAll('[data-slot="activity-feed-state"]')).toHaveLength(3);
	});

	it("round-trips the English and Arabic OpenUI fixtures and holds last valid props while streaming", () => {
		const enStream = readFileSync(resolve(import.meta.dirname, "./ActivityFeed.fixture.en.txt"), "utf8");
		const arStream = readFileSync(resolve(import.meta.dirname, "./ActivityFeed.fixture.ar.txt"), "utf8");

		const enErrors: unknown[] = [];
		const { rerender, unmount } = render(
			<TensquadsRenderer stream={enStream} locale="en" isStreaming={true} onError={(e) => enErrors.push(...e)} />,
		);
		expect(enErrors).toEqual([]);
		expect(screen.getByRole("heading", { name: "Live research feed" })).toBeInTheDocument();
		expect(screen.getByText("Reading customer reviews")).toBeInTheDocument();

		// Partial streamed update with an invalid incomplete step preserves the last valid snapshot
		const partialStream =
			'root = ActivityFeed("Live research feed", [{"id": "map", "label": "Mapping nearby competitors", "state": "done"}, {"id": "reviews"';
		rerender(
			<TensquadsRenderer
				stream={partialStream}
				locale="en"
				isStreaming={true}
				onError={(e) => enErrors.push(...e)}
			/>,
		);
		expect(screen.getByRole("heading", { name: "Live research feed" })).toBeInTheDocument();
		unmount();

		const arErrors: unknown[] = [];
		render(<TensquadsRenderer stream={arStream} locale="ar" onError={(e) => arErrors.push(...e)} />);
		expect(arErrors).toEqual([]);
		expect(screen.getByRole("heading", { name: "سجل البحث المباشر" })).toBeInTheDocument();
		expect(screen.getByText("قراءة تقييمات العملاء")).toBeInTheDocument();
	});
});
