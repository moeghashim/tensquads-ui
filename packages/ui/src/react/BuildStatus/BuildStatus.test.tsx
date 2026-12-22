import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import { BuildStatus, type BuildStatusStage, buildStatusStepText } from "./BuildStatus.js";
import { buildStatusPropsSchema } from "./BuildStatus.openui.schema.js";

declare global {
	var __UI_SDK_STRICT__: boolean | undefined;
}
globalThis.__UI_SDK_STRICT__ = true;

afterEach(() => {
	cleanup();
});

const BASE: readonly Omit<BuildStatusStage, "state">[] = [
	{ id: "idea", label: "Business brief", agent: "petra", detail: "Specialty café · Midtown" },
	{ id: "market", label: "Market", agent: "machu", detail: "Machu checks your market" },
	{ id: "website", label: "Website", agent: "angkor", detail: "Angkor builds your site" },
	{ id: "menu", label: "Menu", agent: "pisa", detail: "Pisa sets up ordering" },
	{ id: "launch", label: "Launch", agent: "rio", detail: "Rio publishes and announces" },
];

function at(running: number, base = BASE): BuildStatusStage[] {
	return base.map((stage, index) => ({
		...stage,
		state: index < running ? "done" : index === running ? "running" : "queued",
	}));
}

function slot(container: HTMLElement, name: string) {
	return container.querySelectorAll(`[data-slot="${name}"]`);
}

describe("BuildStatus", () => {
	it("renders the heading, step, meter, Now card, Done list and Next list in order", () => {
		const { container } = render(
			<BuildStatus
				heading="Build status"
				stages={at(1)}
				title="Machu is searching the web"
				status="Search 2 of 4 · Reviews"
				progress={0.4}
				footer={<span>9 cafés</span>}
			>
				<div data-testid="scene">Scene</div>
			</BuildStatus>,
		);

		const root = screen.getByRole("region", { name: "Build status" });
		expect(root).toHaveAttribute("data-state", "running");
		expect(screen.getByRole("heading", { level: 2, name: "Build status" })).toBeInTheDocument();
		expect(slot(container, "build-status-step")[0]).toHaveTextContent("Step 2 of 5");

		const order = [
			"build-status-head",
			"build-status-meter",
			"build-status-now-group",
			"build-status-done-group",
			"build-status-next-group",
		].map((name) => slot(container, name)[0]);
		for (let index = 1; index < order.length; index += 1) {
			const before = order[index - 1] as Node;
			const after = order[index] as Node;
			expect(before.compareDocumentPosition(after) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		}

		const now = screen.getByRole("group", { name: "Now" });
		const parts = [
			"build-status-title",
			"build-status-status",
			"progress",
			"build-status-scene",
			"build-status-footer",
		].map((name) => now.querySelector(`[data-slot="${name}"]`));
		for (const part of parts) expect(part).not.toBeNull();
		for (let index = 1; index < parts.length; index += 1) {
			const before = parts[index - 1] as Node;
			const after = parts[index] as Node;
			expect(before.compareDocumentPosition(after) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		}
		expect(within(now).getByTestId("scene")).toBeInTheDocument();
		expect(within(now).getByText("9 cafés")).toBeInTheDocument();
	});

	it("has no text input and no button", () => {
		render(<BuildStatus heading="Build status" stages={at(2)} title="Angkor is building your website" />);
		expect(screen.queryAllByRole("textbox")).toHaveLength(0);
		expect(screen.queryAllByRole("button")).toHaveLength(0);
	});

	it("names the meter once with the step and the stage, hides segments, and fills the running segment", () => {
		const { container } = render(
			<BuildStatus heading="Build status" stages={at(1)} title="Machu is searching the web" progress={0.4} />,
		);
		const meter = screen.getByRole("img", { name: "Step 2 of 5, Market" });
		const segments = meter.querySelectorAll('[data-slot="build-status-segment"]');
		expect(segments).toHaveLength(5);
		expect(Array.from(segments).map((segment) => segment.getAttribute("data-state"))).toEqual([
			"done",
			"running",
			"queued",
			"queued",
			"queued",
		]);
		for (const segment of segments) expect(segment).toHaveAttribute("aria-hidden", "true");
		expect((segments[1] as HTMLElement).style.getPropertyValue("--ts-build-status-fill")).toBe("40%");
		expect(segments[1]).not.toHaveAttribute("data-indeterminate");
		expect(slot(container, "progress")[0]).toHaveAttribute("aria-valuenow", "40");
	});

	it("uses an indeterminate bar and segment when progress is omitted", () => {
		const { container } = render(<BuildStatus heading="Build status" stages={at(1)} title="Working" />);
		const segment = slot(container, "build-status-segment")[1];
		expect(segment).toHaveAttribute("data-indeterminate", "");
		expect(screen.getByRole("progressbar", { name: "Working" })).not.toHaveAttribute("aria-valuenow");
	});

	it("shows the running squadmate at 44 px, animated, and still portraits in the lists", () => {
		const { container } = render(
			<BuildStatus heading="Build status" stages={at(2)} title="Angkor is building your website" progress={0.5} />,
		);
		const nowMate = container.querySelector('[data-slot="build-status-squadmate"] .ts-squadmate');
		expect(nowMate).toHaveAttribute("data-state", "running");
		expect(nowMate).toHaveAttribute("data-size", "44");
		expect(nowMate).toHaveAttribute("data-animated");

		const done = screen.getByRole("list", { name: "Done" });
		const doneMates = done.querySelectorAll(".ts-squadmate");
		expect(doneMates).toHaveLength(2);
		for (const mate of doneMates) {
			expect(mate).toHaveAttribute("data-state", "done");
			expect(mate).toHaveAttribute("data-size", "30");
			expect(mate).not.toHaveAttribute("data-animated");
		}
		expect(
			within(done)
				.getAllByRole("listitem")
				.map((item) => item.textContent),
		).toEqual(["Business briefSpecialty café · Midtown", "MarketMachu checks your market"]);

		const next = screen.getByRole("list", { name: "Next" });
		const nextRows = within(next).getAllByRole("listitem");
		expect(nextRows).toHaveLength(2);
		for (const row of nextRows) expect(row).toHaveAttribute("data-state", "queued");
		for (const mate of next.querySelectorAll(".ts-squadmate")) {
			expect(mate).toHaveAttribute("data-state", "idle");
			expect(mate).not.toHaveAttribute("data-animated");
		}

		expect(container.querySelectorAll(".ts-squadmate[data-animated]")).toHaveLength(1);
	});

	it("shows the last squadmate done, a full bar and no loop when every stage is done", () => {
		const { container } = render(
			<BuildStatus heading="Build status" stages={at(BASE.length)} title="Rio launched your site" />,
		);
		expect(screen.getByRole("region", { name: "Build status" })).toHaveAttribute("data-state", "done");
		expect(slot(container, "build-status-step")[0]).toHaveTextContent("Step 5 of 5");
		expect(screen.getByRole("img", { name: "Step 5 of 5, Launch" })).toBeInTheDocument();
		const nowMate = container.querySelector('[data-slot="build-status-squadmate"] .ts-squadmate');
		expect(nowMate).toHaveAttribute("data-state", "done");
		expect(nowMate?.querySelector("img")).toHaveAttribute("alt", expect.stringContaining("Rio"));
		expect(container.querySelectorAll("[data-animated]")).toHaveLength(0);
		expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
		expect(screen.queryByRole("list", { name: "Next" })).toBeNull();
		expect(screen.queryByText("Next")).toBeNull();
	});

	it("does not render an empty Done list or its label", () => {
		render(<BuildStatus heading="Build status" stages={at(0)} title="Petra is writing your brief" />);
		expect(screen.queryByRole("list", { name: "Done" })).toBeNull();
		expect(screen.queryByText("Done")).toBeNull();
		expect(screen.getByRole("list", { name: "Next" })).toBeInTheDocument();
	});

	it("uses the first queued stage before any stage runs", () => {
		const queued = BASE.map((stage) => ({ ...stage, state: "queued" as const }));
		const { container } = render(<BuildStatus heading="Build status" stages={queued} title="Starting soon" />);
		expect(screen.getByRole("region", { name: "Build status" })).toHaveAttribute("data-state", "idle");
		expect(slot(container, "build-status-step")[0]).toHaveTextContent("Step 1 of 5");
		const nowMate = container.querySelector('[data-slot="build-status-squadmate"] .ts-squadmate');
		expect(nowMate).toHaveAttribute("data-state", "idle");
		expect(container.querySelectorAll("[data-animated]")).toHaveLength(0);
	});

	it("shows no portrait when no stage has an agent", () => {
		const bare = BASE.map(({ agent: _agent, ...stage }) => stage);
		const { container } = render(<BuildStatus heading="Build status" stages={at(1, bare)} title="Working" />);
		expect(container.querySelectorAll(".ts-squadmate")).toHaveLength(0);
		expect(slot(container, "build-status-squadmate")).toHaveLength(0);
	});

	it("formats the step in both locales with Intl digits", () => {
		expect(buildStatusStepText(at(1), "en")).toBe("Step 2 of 5");
		expect(buildStatusStepText(at(1), "ar")).toBe("الخطوة ٢ من ٥");
		expect(buildStatusStepText(at(BASE.length), "ar")).toBe("الخطوة ٥ من ٥");
	});

	it("renders Arabic labels, Arabic-Indic digits and the Arabic meter name", () => {
		const arabic = at(1, [
			{ id: "idea", label: "ملخص المشروع", agent: "petra", detail: "مقهى مختص" },
			{ id: "market", label: "السوق", agent: "machu" },
			{ id: "website", label: "الموقع", agent: "angkor", detail: "بناء موقعك" },
		]);
		const { container } = render(
			<div dir="rtl">
				<BuildStatus
					heading="حالة البناء"
					stages={arabic}
					title="ماتشو: البحث في الويب"
					progress={0.5}
					locale="ar"
				/>
			</div>,
		);
		expect(slot(container, "build-status-step")[0]).toHaveTextContent("الخطوة ٢ من ٣");
		expect(screen.getByRole("img", { name: "الخطوة ٢ من ٣، السوق" })).toBeInTheDocument();
		expect(screen.getByRole("group", { name: "الآن" })).toBeInTheDocument();
		expect(screen.getByRole("list", { name: "تم" })).toBeInTheDocument();
		expect(screen.getByRole("list", { name: "التالي" })).toBeInTheDocument();
	});

	it("takes label overrides", () => {
		const { container } = render(
			<BuildStatus
				heading="Build status"
				stages={at(1)}
				title="Working"
				labels={{ step: "{n}/{m}", now: "Current", next: "Later" }}
			/>,
		);
		expect(slot(container, "build-status-step")[0]).toHaveTextContent("2/5");
		expect(screen.getByRole("group", { name: "Current" })).toBeInTheDocument();
		expect(screen.getByRole("list", { name: "Later" })).toBeInTheDocument();
	});

	it("announces a finished stage and the new running stage, and stays silent on mount", () => {
		const { rerender } = render(
			<BuildStatus heading="Build status" stages={at(1)} title="Searching" progress={0.2} />,
		);
		const live = screen.getByRole("status");
		expect(live).toHaveAttribute("aria-live", "polite");
		expect(live).toBeEmptyDOMElement();
		expect(screen.getAllByRole("status")).toHaveLength(1);

		rerender(<BuildStatus heading="Build status" stages={at(1)} title="Searching" progress={0.6} />);
		expect(live).toBeEmptyDOMElement();

		rerender(<BuildStatus heading="Build status" stages={at(2)} title="Building" progress={0} />);
		expect(live).toHaveTextContent("Market is done. Now: Website");

		rerender(<BuildStatus heading="Build status" stages={at(BASE.length)} title="Launched" />);
		expect(live).toHaveTextContent("Website is done. Menu is done. Launch is done");
	});

	it("stays silent when the first render already has done stages, and announces in Arabic", () => {
		const { rerender } = render(
			<BuildStatus heading="حالة البناء" stages={at(3)} title="بيزا: تجهيز القائمة" locale="ar" />,
		);
		const live = screen.getByRole("status");
		expect(live).toBeEmptyDOMElement();

		rerender(<BuildStatus heading="حالة البناء" stages={at(4)} title="ريو: التجهيز للإطلاق" locale="ar" />);
		expect(live).toHaveTextContent("Menu: تم، الآن: Launch");
	});

	it("shows a complete running stage as done and still, with a full bar and no light", () => {
		const { container, rerender } = render(
			<BuildStatus heading="Build status" stages={at(1)} title="Machu is searching the web" progress={0.8} />,
		);
		const root = screen.getByRole("region", { name: "Build status" });
		expect(root).not.toHaveAttribute("data-complete");

		rerender(
			<BuildStatus heading="Build status" stages={at(1)} title="Machu finished the market check" progress={1} />,
		);
		expect(root).toHaveAttribute("data-state", "running");
		expect(root).toHaveAttribute("data-complete", "");
		expect(slot(container, "build-status-step")[0]).toHaveTextContent("Step 2 of 5");
		const nowMate = container.querySelector('[data-slot="build-status-squadmate"] .ts-squadmate');
		expect(nowMate).toHaveAttribute("data-state", "done");
		expect(nowMate?.querySelector("img")).toHaveAttribute("alt", expect.stringContaining("Machu"));
		expect(container.querySelectorAll("[data-animated]")).toHaveLength(0);
		expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
		const segment = slot(container, "build-status-segment")[1] as HTMLElement;
		expect(segment.style.getPropertyValue("--ts-build-status-fill")).toBe("100%");
		expect(segment).not.toHaveAttribute("data-indeterminate");

		rerender(<BuildStatus heading="Build status" stages={at(1)} title="Machu is searching the web" progress={0.9} />);
		expect(root).not.toHaveAttribute("data-complete");
		expect(container.querySelector('[data-slot="build-status-squadmate"] .ts-squadmate')).toHaveAttribute(
			"data-state",
			"running",
		);
		expect(container.querySelectorAll("[data-animated]")).toHaveLength(1);
	});

	it("treats progress above 1 as complete after the clamp", () => {
		render(<BuildStatus heading="Build status" stages={at(1)} title="Done searching" progress={1.4} />);
		expect(screen.getByRole("region", { name: "Build status" })).toHaveAttribute("data-complete", "");
	});

	it("announces a complete stage once and not again when it changes to done", () => {
		const { rerender } = render(
			<BuildStatus heading="Build status" stages={at(1)} title="Searching" progress={0.5} />,
		);
		const live = screen.getByRole("status");

		rerender(<BuildStatus heading="Build status" stages={at(1)} title="Finished" progress={1} />);
		expect(live).toHaveTextContent("Market is done");
		expect(live).not.toHaveTextContent("Now:");

		rerender(<BuildStatus heading="Build status" stages={at(1)} title="Finished" progress={1} />);
		expect(live).toHaveTextContent("Market is done");

		rerender(<BuildStatus heading="Build status" stages={at(2)} title="Building" progress={0} />);
		expect(live).toHaveTextContent("Now: Website");
		expect(live).not.toHaveTextContent("Market is done");
	});

	it("announces a running stage again after it returns to the queue", () => {
		const waiting = at(1).map((stage) =>
			stage.state === "running" ? { ...stage, state: "queued" as const } : stage,
		);
		const queued = <BuildStatus heading="Build status" stages={waiting} title="Waiting" />;
		const running = <BuildStatus heading="Build status" stages={at(1)} title="Searching" />;
		const { rerender } = render(queued);
		const live = screen.getByRole("status");
		expect(live).toBeEmptyDOMElement();

		rerender(running);
		expect(live).toHaveTextContent("Now: Market");
		rerender(queued);
		expect(live).toBeEmptyDOMElement();
		rerender(running);
		expect(live).toHaveTextContent("Now: Market");
	});

	it("announces a complete stage again only after it went back to work", () => {
		const { rerender } = render(
			<BuildStatus heading="Build status" stages={at(1)} title="Searching" progress={0.5} />,
		);
		const live = screen.getByRole("status");
		expect(live).toBeEmptyDOMElement();

		rerender(<BuildStatus heading="Build status" stages={at(1)} title="Finished" progress={1} />);
		expect(live).toHaveTextContent("Market is done");

		rerender(<BuildStatus heading="Build status" stages={at(1)} title="Searching" progress={0.5} />);
		expect(live).toBeEmptyDOMElement();
		rerender(<BuildStatus heading="Build status" stages={at(1)} title="Finished" progress={1} />);
		expect(live).toHaveTextContent("Market is done");
	});

	it("shows a determinate bar before any stage runs", () => {
		const queued = BASE.map((stage) => ({ ...stage, state: "queued" as const }));
		const { container, rerender } = render(
			<BuildStatus heading="Build status" stages={queued} title="Starting soon" />,
		);
		const bar = screen.getByRole("progressbar");
		expect(bar).toHaveAttribute("aria-valuenow", "0");
		expect(container.querySelector('[data-slot="progress-indicator"]')).not.toHaveAttribute("data-indeterminate");
		expect(container.querySelector("[data-indeterminate]")).toBeNull();

		rerender(<BuildStatus heading="Build status" stages={queued} title="Starting soon" progress={0.2} />);
		expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "20");
	});

	it("rises the title and status only after their text changes", async () => {
		const { container, rerender } = render(
			<BuildStatus heading="Build status" stages={at(1)} title="Searching" status="Search 1 of 4" />,
		);
		expect(slot(container, "build-status-title")[0]).not.toHaveAttribute("data-rise");
		expect(slot(container, "build-status-status")[0]).not.toHaveAttribute("data-rise");

		rerender(<BuildStatus heading="Build status" stages={at(1)} title="Searching" status="Search 2 of 4" />);
		expect(slot(container, "build-status-title")[0]).not.toHaveAttribute("data-rise");
		expect(slot(container, "build-status-status")[0]).toHaveAttribute("data-rise", "");
		expect(slot(container, "build-status-status")[0]).toHaveTextContent("Search 2 of 4");

		rerender(<BuildStatus heading="Build status" stages={at(2)} title="Building" status="Task 1 of 4" />);
		const texts = () =>
			container.querySelectorAll('[data-slot="build-status-title"], [data-slot="build-status-status"]');
		expect(texts()).toHaveLength(2);
		for (const text of texts()) expect(text).toHaveAttribute("data-handoff-enter");

		rerender(<BuildStatus heading="Build status" stages={at(2)} title="Designing" status="Task 2 of 4" />);
		const panel = screen.getByRole("region", { name: "Build status" });
		expect(panel).toHaveAttribute("data-handoff");
		for (const text of texts()) expect(text).not.toHaveAttribute("data-handoff-enter");
		await waitFor(() => expect(panel).not.toHaveAttribute("data-handoff"));
		for (const text of texts()) expect(text).toHaveAttribute("data-rise");
	});

	it("keeps every state readable under reduced motion", () => {
		const { container } = render(
			<div data-ts-motion-reduced="">
				<BuildStatus
					heading="Build status"
					stages={at(2)}
					title="Building"
					status="Section 2 of 4"
					progress={0.5}
				/>
			</div>,
		);
		expect(screen.getByRole("img", { name: "Step 3 of 5, Website" })).toBeInTheDocument();
		expect(screen.getByText("Building")).toBeInTheDocument();
		expect(screen.getByText("Section 2 of 4")).toBeInTheDocument();
		expect(screen.getByRole("progressbar", { name: "Building" })).toHaveAttribute("aria-valuenow", "50");
		expect(slot(container, "build-status-row")).toHaveLength(4);
	});

	it("rejects a running OpenUI stage sharing a completed stage's ID", () => {
		const result = buildStatusPropsSchema.safeParse({
			heading: "Build status",
			title: "Building",
			stages: [
				{ id: "market", label: "Market", state: "done" },
				{ id: "market", label: "Website", state: "running" },
			],
		});
		expect(result.success).toBe(false);
	});

	it("allows at most one running OpenUI stage even at full progress", () => {
		const props = { heading: "Build status", title: "Finished", progress: 1 };
		expect(buildStatusPropsSchema.safeParse({ ...props, stages: at(BASE.length) }).success).toBe(true);
		expect(buildStatusPropsSchema.safeParse({ ...props, stages: at(1) }).success).toBe(true);
		const stages = at(1);
		stages.push({ id: "extra", label: "Extra", state: "running" });
		expect(buildStatusPropsSchema.safeParse({ ...props, stages }).success).toBe(false);
	});

	it("round-trips the English and Arabic OpenUI fixtures", () => {
		for (const locale of ["en", "ar"] as const) {
			const stream = readFileSync(resolve(import.meta.dirname, `./BuildStatus.fixture.${locale}.txt`), "utf8");
			const errors: unknown[] = [];
			const { unmount } = render(
				<TensquadsRenderer stream={stream} locale={locale} onError={(e) => errors.push(...e)} />,
			);
			expect(errors).toEqual([]);
			expect(
				screen.getByRole("heading", { name: locale === "en" ? "Build status" : "حالة البناء" }),
			).toBeInTheDocument();
			expect(
				screen.getByRole("img", { name: locale === "en" ? "Step 2 of 5, Market" : "الخطوة ٢ من ٥، السوق" }),
			).toBeInTheDocument();
			unmount();
		}
	});

	it("nests a child component in the OpenUI scene slot", () => {
		const stream =
			'root = BuildStatus("Build status", [{"id": "market", "label": "Market", "state": "running", "agent": "machu"}], "Searching", null, 0.5, [Badge("Scene badge")])';
		const errors: unknown[] = [];
		const { container } = render(
			<TensquadsRenderer stream={stream} locale="en" onError={(e) => errors.push(...e)} />,
		);
		expect(errors).toEqual([]);
		const scene = container.querySelector('[data-slot="build-status-scene"]');
		expect(scene).not.toBeNull();
		expect(within(scene as HTMLElement).getByText("Scene badge")).toBeInTheDocument();
	});
});

describe("BuildStatus stage handoff", () => {
	type Flight = { key: string | undefined; frames: Keyframe[] };

	/** Fakes layout and WAAPI the way the layout helper tests do: each keyed element sits 40 px under the one before it. */
	function layout() {
		const flights: Flight[] = [];
		const cancel = vi.fn();
		const keyed = (element: HTMLElement) => {
			const scope = element.closest('[data-slot="build-status"]');
			return scope ? Array.from(scope.querySelectorAll("[data-ts-layout-key]")).indexOf(element) : -1;
		};
		const size = (element: HTMLElement) => {
			if (element.classList.contains("ts-build-status__now-mate")) return 44;
			if (element.classList.contains("ts-build-status__row-mate")) return 30;
			return 300;
		};
		vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockImplementation(function (this: HTMLElement) {
			const index = keyed(this);
			const menu = this.closest('[data-slot="build-status"]')?.querySelector(
				'[data-slot="build-status-squadmate"][data-ts-layout-key="mate:menu"]',
			);
			return index > 0 ? index * 40 + (menu ? 20 : 0) : 0;
		});
		vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (this: HTMLElement) {
			return size(this);
		});
		vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(function (this: HTMLElement) {
			return size(this);
		});
		Object.defineProperty(HTMLElement.prototype, "animate", {
			configurable: true,
			value(this: HTMLElement, frames: Keyframe[]) {
				flights.push({ key: this.dataset.tsLayoutKey, frames });
				return {
					cancel: () => {
						this.style.removeProperty("transform");
						cancel();
					},
					finished: Promise.resolve(),
					playState: "running",
				};
			},
		});
		const travelled = () =>
			flights.filter(({ frames }) => frames.some((frame) => "transform" in frame)).map(({ key }) => key);
		return { flights, travelled, cancel };
	}

	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
		delete (HTMLElement.prototype as Partial<HTMLElement>).animate;
	});

	function panel(stages: BuildStatusStage[], title = "Working") {
		return <BuildStatus heading="Build status" stages={stages} title={title} status="Task 1 of 4" progress={0.25} />;
	}

	function root() {
		return screen.getByRole("region", { name: "Build status" });
	}

	it("plays nothing on the first render or for a change that keeps the running stage", () => {
		const { flights } = layout();
		const { rerender } = render(panel(at(1)));
		expect(flights).toEqual([]);

		rerender(
			<BuildStatus heading="Build status" stages={at(1)} title="Still searching" status="Task 2 of 4" progress={0.5}>
				<div>Scene</div>
			</BuildStatus>,
		);
		expect(flights).toEqual([]);
		expect(root()).not.toHaveAttribute("data-handoff");
	});

	it("moves the finished portrait to its Done row and the next portrait into the Now card", async () => {
		const { travelled } = layout();
		const { container, rerender } = render(panel(at(1)));
		rerender(panel(at(2)));

		const moved = travelled();
		expect(moved).toContain("mate:market");
		expect(moved).toContain("mate:website");
		expect(moved).toContain("label:next");
		// Portraits of rows that stay move with their row, not on their own.
		for (const still of ["mate:idea", "mate:menu", "mate:launch"]) expect(moved).not.toContain(still);

		const marketRow = container.querySelector('[data-ts-layout-key="row:done:market"]');
		expect(marketRow).toHaveAttribute("data-handoff-enter", "");
		expect(container.querySelector('[data-slot="build-status-squadmate"]')).toHaveAttribute(
			"data-ts-layout-key",
			"mate:website",
		);
		expect(root()).toHaveAttribute("data-handoff", "");

		await waitFor(() => expect(root()).not.toHaveAttribute("data-handoff"));
		expect(container.querySelectorAll("[data-handoff-enter]")).toHaveLength(0);
		expect(screen.getByRole("list", { name: "Done" }).querySelectorAll("li")).toHaveLength(2);
	});

	it("plays the handoff backwards when the owner goes to an earlier stage", async () => {
		const { travelled } = layout();
		const { container, rerender } = render(panel(at(2)));
		rerender(panel(at(1)));

		const moved = travelled();
		expect(moved).toContain("mate:market");
		expect(moved).toContain("mate:website");
		expect(container.querySelector('[data-ts-layout-key="row:queued:website"]')).toHaveAttribute(
			"data-handoff-enter",
			"",
		);
		await waitFor(() => expect(root()).not.toHaveAttribute("data-handoff"));
	});

	it("moves every portrait with an old place in a jump over more than one stage", () => {
		const { travelled } = layout();
		const { rerender } = render(panel(at(1)));
		rerender(panel(at(3)));

		const moved = travelled();
		for (const key of ["mate:market", "mate:website", "mate:menu"]) expect(moved).toContain(key);
	});

	function expectUniqueKeys() {
		const keys = Array.from(root().querySelectorAll<HTMLElement>("[data-ts-layout-key]"), (element) => {
			return element.dataset.tsLayoutKey;
		});
		expect(new Set(keys).size).toBe(keys.length);
		expect(keys).toContain("mate:launch");
	}

	it.each([1, 4])("skips the handoff when stage %i gives way to completion", (running) => {
		const { flights } = layout();
		const { rerender } = render(panel(at(running)));
		rerender(panel(at(5)));
		expect(flights).toEqual([]);
		expectUniqueKeys();
	});

	it("stops on idle and skips changes of and from the queued fallback", () => {
		const { flights, cancel } = layout();
		const { rerender } = render(panel(at(1)));
		rerender(panel(at(2)));
		expect(flights.length).toBeGreaterThan(0);
		flights.length = 0;
		for (const stages of [at(-1), at(-1).slice(1), at(3)]) {
			rerender(panel(stages));
			expectUniqueKeys();
			expect(root()).not.toHaveAttribute("data-handoff");
			expect(flights).toEqual([]);
		}
		expect(cancel).toHaveBeenCalled();
	});

	it.each(["root", "ancestor"])("stops active travel when the %s requests reduced motion", async (target) => {
		const { cancel, flights } = layout();
		const { container, rerender } = render(panel(at(1)));
		const scope = root();
		class Effect {
			target = scope.querySelector("[data-ts-layout-key]");
		}
		vi.stubGlobal("KeyframeEffect", Effect);
		Object.defineProperty(scope, "getAnimations", {
			value: () => [{ effect: new Effect(), finished: Promise.resolve() }],
		});
		rerender(panel(at(2)));
		expect(flights.length).toBeGreaterThan(0);
		const node = target === "root" ? scope : container;
		node.setAttribute("data-ts-motion-reduced", "");
		await Promise.resolve();
		expect(cancel).toHaveBeenCalledTimes(flights.length);
	});

	it("fades instead of travelling under reduced motion", () => {
		const { flights, travelled } = layout();
		const { rerender } = render(<div data-ts-motion-reduced="">{panel(at(1))}</div>);
		rerender(<div data-ts-motion-reduced="">{panel(at(2))}</div>);

		expect(flights.length).toBeGreaterThan(0);
		expect(travelled()).toEqual([]);
		for (const { frames } of flights) expect(frames).toEqual([{ opacity: 0 }, { opacity: 1 }]);
	});

	it("keeps outgoing and skipped portraits dim throughout a reduced-motion jump back to Next", () => {
		const { flights, travelled } = layout();
		const css = readFileSync(resolve(import.meta.dirname, "../../styles/build-status.css"), "utf8");
		const reduced = (stage: number) => (
			<div data-ts-motion-reduced="">
				<style>{css}</style>
				{panel(at(stage))}
			</div>
		);
		const { rerender } = render(reduced(3));
		rerender(reduced(1));

		expect(travelled()).toEqual([]);
		const next = screen.getByRole("list", { name: "Next" });
		for (const key of ["mate:menu", "mate:website"]) {
			const wrapper = next.querySelector(`[data-ts-layout-key="${key}"]`);
			expect(flights.find((flight) => flight.key === key)?.frames).toEqual([{ opacity: 0 }, { opacity: 1 }]);
			expect(wrapper?.firstElementChild).toHaveStyle({ opacity: "0.5" });
		}
	});

	it("moves the rows and the scene for stages with no agent, and has no portrait to move", async () => {
		const { travelled } = layout();
		const plain = BASE.map(({ agent: _agent, ...stage }) => stage);
		const { container, rerender } = render(panel(at(1, plain)));
		rerender(panel(at(2, plain)));

		expect(container.querySelectorAll('[data-ts-layout-key^="mate:"]')).toHaveLength(0);
		expect(travelled()).toContain("label:next");
		expect(travelled().some((key) => key?.startsWith("mate:"))).toBe(false);
		expect(container.querySelector('[data-ts-layout-key="row:done:market"]')).toHaveAttribute(
			"data-handoff-enter",
			"",
		);
		await waitFor(() => expect(root()).not.toHaveAttribute("data-handoff"));
	});

	it.each([
		{ start: 0, middle: 1, row: "queued", top: 240, staying: "launch" },
		{ start: 4, middle: 3, row: "done", top: 300, staying: "idea" },
	])("preserves the visible positions of interrupted $row portraits", ({ start, middle, row, top, staying }) => {
		vi.stubGlobal(
			"DOMMatrixReadOnly",
			class {
				a = 1;
				d = 1;
				e: number;
				f: number;
				constructor(transform?: string) {
					this.e = transform ? 6 : 0;
					this.f = transform ? -10 : 0;
				}
			},
		);
		const { flights, travelled } = layout();
		const { rerender } = render(panel(at(start)));
		rerender(panel(at(middle)));
		for (const id of ["website", staying]) {
			const key = `row:${row}:${id}`;
			expect(travelled()).toContain(key);
			const element = root().querySelector<HTMLElement>(`[data-ts-layout-key="${key}"]`);
			if (element) element.style.transform = "matrix(1, 0, 0, 1, 6, -10)";
		}
		flights.length = 0;
		rerender(panel(at(2)));
		const website = flights.find(({ key }) => key === "mate:website");
		expect(website?.frames[0]?.transform).toContain(`translate(6px, ${top - 10}px)`);
		expect(travelled()).toContain(`row:${row}:${staying}`);
		expect(travelled()).not.toContain(`mate:${staying}`);
	});

	it("starts a second change from the first one and leaves no handoff state behind", async () => {
		layout();
		const { container, rerender } = render(panel(at(1)));
		rerender(panel(at(2)));
		rerender(panel(at(3)));

		await waitFor(() => expect(root()).not.toHaveAttribute("data-handoff"));
		expect(container.querySelectorAll("[data-handoff-enter]")).toHaveLength(0);
		expect(screen.getByRole("img", { name: "Step 4 of 5, Menu" })).toBeInTheDocument();
	});

	it("leaves an inert picture of the old card while it fades, and removes it at the end", async () => {
		layout();
		const scene = (name: string) => (
			<div id="scene-root">
				<svg aria-hidden="true">
					<linearGradient id="glow" />
					<rect fill="url(#glow)" />
				</svg>
				<a href="#scene-root">{name}</a>
			</div>
		);
		const card = (running: number, name: string) => (
			<BuildStatus heading="Build status" stages={at(running)} title={name} progress={0.25}>
				{scene(name)}
			</BuildStatus>
		);
		const { container, rerender } = render(card(1, "Old work"));
		rerender(card(2, "New work"));

		const picture = container.querySelector<HTMLElement>(".ts-build-status__ghost");
		expect(picture).toHaveTextContent("Old work");
		expect(picture).toHaveAttribute("aria-hidden", "true");
		expect(picture?.inert).toBe(true);
		const ids = Array.from(container.querySelectorAll("[id]"), (element) => element.id);
		expect(new Set(ids).size).toBe(ids.length);
		expect(picture?.querySelector("rect")).toHaveAttribute("fill", "url(#glow-handoff)");
		expect(picture?.querySelector("a")).toHaveAttribute("href", "#scene-root-handoff");
		expect(picture?.querySelector("[data-ts-layout-key], [role], [data-slot^='build-status']")).toBeNull();
		expect(screen.getAllByRole("progressbar")).toHaveLength(1);

		await waitFor(() => expect(root()).not.toHaveAttribute("data-handoff"));
		expect(container.querySelectorAll("[data-handoff-picture]")).toHaveLength(0);
	});

	it("gives the new stage its own bar, which never holds the value of the old stage", () => {
		layout();
		const { container, rerender } = render(panel(at(1)));
		const complete = <BuildStatus heading="Build status" stages={at(1)} title="Working" progress={1} />;
		rerender(complete);
		const old = screen.getByRole("progressbar");
		expect(old).toHaveAttribute("aria-valuenow", "100");

		rerender(<BuildStatus heading="Build status" stages={at(2)} title="Working" progress={0.1} />);
		const bar = screen.getByRole("progressbar");
		expect(bar).not.toBe(old);
		expect(bar).toHaveAttribute("aria-valuenow", "10");
		expect(bar).toHaveAttribute("data-fresh", "");
		expect(bar.style.getPropertyValue("--ts-build-status-bar")).toBe("10%");
		expect(slot(container, "build-status-segment")[2]).toHaveAttribute("data-fresh", "");
	});

	describe.each([true, false])("interrupted handoff with scene=%s", (withScene) => {
		it.each([
			{ opacity: "0", kept: "First", discarded: "Second" },
			{ opacity: "0.5", kept: "First", discarded: "Second" },
			{ opacity: "0.75", kept: "Second", discarded: "First" },
		])("keeps only the $kept picture when interrupted at opacity $opacity", async ({ opacity, kept, discarded }) => {
			layout();
			const card = (stage: number, name: string) =>
				withScene ? (
					<BuildStatus heading="Build status" stages={at(stage)} title="Working" progress={0.25}>
						{name}
					</BuildStatus>
				) : (
					panel(at(stage), name)
				);
			const { container, rerender } = render(card(1, "First"));
			rerender(card(2, "Second"));
			const picture = container.querySelector<HTMLElement>(".ts-build-status__ghost");
			const incoming = withScene
				? container.querySelector<HTMLElement>('[data-slot="build-status-scene"]')
				: screen.getByRole("progressbar");
			if (!picture || !incoming) throw new Error("Missing outgoing picture or incoming content");
			picture.style.opacity = "0.4";
			incoming.style.opacity = opacity;
			rerender(card(3, "Third"));

			const pictures = container.querySelectorAll(".ts-build-status__ghost");
			expect(pictures).toHaveLength(1);
			expect(pictures[0]).toHaveTextContent(kept);
			expect(pictures[0]).not.toHaveTextContent(discarded);
			await waitFor(() => expect(root()).not.toHaveAttribute("data-handoff"));
			expect(container.querySelectorAll("[data-handoff-picture], [data-handoff-enter]")).toHaveLength(0);
		});
	});

	it("preserves the scene and footer wrappers and their child state across stage changes", () => {
		layout();
		function StageHistory({ stage }: { stage: number }) {
			const initial = useRef(stage);
			return (
				<span>
					Started at {initial.current}, now {stage}
				</span>
			);
		}
		const full = (running: number) => (
			<BuildStatus
				heading="Build status"
				stages={at(running)}
				title="Working"
				footer={<StageHistory stage={running} />}
			>
				<StageHistory stage={running} />
			</BuildStatus>
		);
		const { container, rerender } = render(full(1));
		const wrappers = ["build-status-scene", "build-status-footer"].map((name) => ({
			name,
			element: slot(container, name)[0],
		}));
		for (const running of [2, 1, 3, 5, -1, 2]) {
			rerender(full(running));
			for (const { name, element } of wrappers) {
				const current = slot(container, name);
				expect(current).toHaveLength(1);
				expect(current[0]).toBe(element);
				expect(element).toHaveTextContent(`Started at 1, now ${running}`);
			}
		}
	});

	it("keeps the announcement and the accessible structure of a change", () => {
		layout();
		const { rerender } = render(panel(at(1)));
		rerender(panel(at(2)));
		expect(screen.getByRole("status")).toHaveTextContent("Market is done. Now: Website");
		expect(screen.getAllByRole("img", { name: /^Angkor/ })).toHaveLength(1);
		expect(screen.getAllByRole("img", { name: /^Machu/ })).toHaveLength(1);
	});
});
