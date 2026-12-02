import { readFileSync } from "node:fs";
import { createParser } from "@openuidev/lang-core";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createTensquadsLibrary, TensquadsRenderer } from "../../openui/index.js";
import { type GenerationJob, GenerationQueue } from "./GenerationQueue.js";

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

const sampleJobs: GenerationJob[] = [
	{
		id: "g1",
		type: "image",
		prompt: "Ceramic kettle studio angle",
		status: "done",
		src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='60'%3E%3C/svg%3E",
		meta: "SKU-1042",
	},
	{
		id: "g2",
		type: "video",
		prompt: "Pour-over steam reel",
		status: "done",
		seconds: 8,
		meta: "SKU-1042",
	},
	{
		id: "g3",
		type: "image",
		prompt: "Linen runner daylight flatlay",
		status: "running",
		progress: 64,
		eta: 12,
		meta: "SKU-1048",
	},
	{
		id: "g4",
		type: "audio",
		prompt: "Product intro voiceover",
		status: "done",
		seconds: 14,
		meta: "SKU-1042",
	},
	{
		id: "g5",
		type: "video",
		prompt: "Espresso cup turntable",
		status: "queued",
		position: 2,
		meta: "SKU-1064",
	},
	{
		id: "g6",
		type: "image",
		prompt: "Brass grinder macro detail",
		status: "failed",
		error: "Model timed out",
		meta: "SKU-1051",
	},
];

describe("GenerationQueue", () => {
	it("renders tiles in all live states with counts and polite live region", () => {
		render(<GenerationQueue title="Catalog studio queue" jobs={sampleJobs} />);

		expect(screen.getByRole("heading", { name: "Catalog studio queue" })).toBeTruthy();
		expect(screen.getByRole("status").textContent).toBe("1 generating, 1 queued, 1 failed");

		const filterGroup = screen.getByRole("radiogroup", { name: "Filter by media type" });
		const radios = within(filterGroup).getAllByRole("radio");
		expect(radios.map((radio) => radio.textContent)).toEqual(["All6", "Images3", "Video2", "Audio1"]);
		expect(radios[0]?.getAttribute("aria-checked")).toBe("true");

		const doneImageTile = screen.getByRole("article", { name: "Ceramic kettle studio angle" });
		expect(within(doneImageTile).getByRole("img", { name: "Ceramic kettle studio angle" })).toBeTruthy();
		expect(within(doneImageTile).getByRole("button", { name: "Open" })).toBeTruthy();

		const runningTile = screen.getByRole("article", { name: "Linen runner daylight flatlay" });
		const progress = within(runningTile).getByRole("progressbar", { name: "Linen runner daylight flatlay" });
		expect(progress.getAttribute("aria-valuenow")).toBe("64");
		expect(within(runningTile).getByText("64%")).toBeTruthy();
		expect(within(runningTile).getByText("12s left")).toBeTruthy();
		expect(within(runningTile).getByRole("button", { name: "Cancel" })).toBeTruthy();

		const queuedTile = screen.getByRole("article", { name: "Espresso cup turntable" });
		expect(within(queuedTile).getByText("#2 in queue")).toBeTruthy();
		expect(within(queuedTile).getByRole("button", { name: "Cancel" })).toBeTruthy();

		const failedTile = screen.getByRole("article", { name: "Brass grinder macro detail" });
		expect(within(failedTile).getByText("Model timed out")).toBeTruthy();
		expect(within(failedTile).getByRole("button", { name: "Retry" })).toBeTruthy();
	});

	it("filters by media type using keyboard roving focus and shows empty state", () => {
		const onFilterChange = vi.fn();
		const jobsWithoutAudio = sampleJobs.filter((job) => job.type !== "audio");

		render(<GenerationQueue jobs={jobsWithoutAudio} onFilterChange={onFilterChange} />);

		const allRadio = screen.getByRole("radio", { name: /All/ });
		allRadio.focus();
		fireEvent.keyDown(allRadio, { key: "ArrowRight" });

		const imagesRadio = screen.getByRole("radio", { name: /Images/ });
		expect(document.activeElement).toBe(imagesRadio);
		expect(imagesRadio.getAttribute("aria-checked")).toBe("true");
		expect(onFilterChange).toHaveBeenCalledWith("image");
		expect(screen.getAllByRole("article")).toHaveLength(3);

		fireEvent.keyDown(imagesRadio, { key: "ArrowRight" });
		const videoRadio = screen.getByRole("radio", { name: /Video/ });
		fireEvent.keyDown(videoRadio, { key: "ArrowRight" });
		const audioRadio = screen.getByRole("radio", { name: /Audio/ });
		expect(document.activeElement).toBe(audioRadio);
		expect(screen.queryAllByRole("article")).toHaveLength(0);
		expect(screen.getByText("No generations yet")).toBeTruthy();
	});

	it("invokes cancel, retry and open while completed audio stays static", () => {
		const onCancel = vi.fn();
		const onRetry = vi.fn();
		const onOpen = vi.fn();

		render(<GenerationQueue jobs={sampleJobs} onCancel={onCancel} onRetry={onRetry} onOpen={onOpen} />);

		const runningTile = screen.getByRole("article", { name: "Linen runner daylight flatlay" });
		fireEvent.click(within(runningTile).getByRole("button", { name: "Cancel" }));
		expect(onCancel).toHaveBeenCalledWith(expect.objectContaining({ id: "g3" }));

		const queuedTile = screen.getByRole("article", { name: "Espresso cup turntable" });
		fireEvent.click(within(queuedTile).getByRole("button", { name: "Cancel" }));
		expect(onCancel).toHaveBeenCalledWith(expect.objectContaining({ id: "g5" }));

		const failedTile = screen.getByRole("article", { name: "Brass grinder macro detail" });
		fireEvent.click(within(failedTile).getByRole("button", { name: "Retry" }));
		expect(onRetry).toHaveBeenCalledWith(expect.objectContaining({ id: "g6" }));

		const doneImageTile = screen.getByRole("article", { name: "Ceramic kettle studio angle" });
		fireEvent.click(within(doneImageTile).getByRole("button", { name: "Open" }));
		expect(onOpen).toHaveBeenCalledWith(expect.objectContaining({ id: "g1" }));

		const audioTile = screen.getByRole("article", { name: "Product intro voiceover" });
		expect(within(audioTile).queryByRole("button", { name: /Play|Pause/ })).toBeNull();
		expect(audioTile.querySelector("audio")).toBeNull();
		expect(audioTile.querySelectorAll(".ts-generation-queue__wave--done i")).toHaveLength(12);

	});

	it.each(["image", "video"] as const)("resolves %s when transitioning from running to done without progress announcements", (type) => {
		const { rerender } = render(
			<GenerationQueue
				jobs={[{ id: "img-1", type, prompt: "Studio kettle", status: "running", progress: 20, eta: 15 }]}
			/>,
		);

		const live = screen.getByRole("status");
		expect(live.textContent).toBe("1 generating, 0 queued, 0 failed");
		const media = screen
			.getByRole("article", { name: "Studio kettle" })
			.querySelector('[data-slot="generation-queue-media"]');
		expect(media?.hasAttribute("data-ts-resolving")).toBe(true);

		rerender(
			<GenerationQueue
				jobs={[{ id: "img-1", type, prompt: "Studio kettle", status: "running", progress: 75, eta: 4 }]}
			/>,
		);
		expect(live.textContent).toBe("1 generating, 0 queued, 0 failed");

		rerender(<GenerationQueue jobs={[{ id: "img-1", type, prompt: "Studio kettle", status: "done" }]} />);
		expect(live.textContent).toBe("No active generations");
		expect(media?.hasAttribute("data-ts-resolved")).toBe(true);
	});

	it.each(["image", "video", "audio"] as const)("swaps the retry icon when %s returns to queued", (type) => {
		const failed: GenerationJob = { id: "retry", type, prompt: "Retry media", status: "failed" };
		const { rerender } = render(<GenerationQueue jobs={[failed]} />);
		const icon = screen.getByRole("article").querySelector(".ts-motion-swap--icon");
		expect(icon?.children[0]).not.toHaveAttribute("data-ts-off");
		expect(icon?.children[1]).toHaveAttribute("data-ts-off");
		rerender(<GenerationQueue jobs={[{ ...failed, status: "queued" }]} />);
		expect(icon?.children[0]).toHaveAttribute("data-ts-off");
		expect(icon?.children[1]).not.toHaveAttribute("data-ts-off");
	});

	it.each([["ltr", false], ["rtl", false], ["ltr", true], ["rtl", true]] as const)(
		"reorders both grid axes after scrolling in %s with reduced motion %s", (dir, reduced) => {
		let scrollX = 0;
		let scrollY = 0;
		vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
			const index = this.tagName === "ARTICLE" ? Array.from(this.parentElement!.children).indexOf(this) : 0;
			return { x: (index % 2) * (dir === "rtl" ? -100 : 100) - scrollX, y: Math.floor(index / 2) * 80 - scrollY, width: 100, height: 80 } as DOMRect;
		});
		const animate = vi.fn((_frames: Keyframe[], _options: KeyframeAnimationOptions) => ({ cancel: vi.fn(), finished: Promise.resolve() }) as unknown as Animation);
		const view = (jobs: GenerationJob[]) => <div dir={dir} data-ts-motion-reduced={reduced ? "" : undefined}><GenerationQueue jobs={jobs} /></div>;
		const jobs = sampleJobs.slice(0, 2);
		const { rerender } = render(view(jobs));
		for (const tile of screen.getAllByRole("article")) Object.defineProperty(tile, "animate", { value: animate });
		scrollX = 50;
		scrollY = 400;
		fireEvent.scroll(window);
		rerender(view([{ id: "new", type: "audio", prompt: "New clip", status: "queued" }, ...jobs]));
		expect(screen.getAllByRole("article")[0]).toHaveAccessibleName("New clip");
		expect(animate).toHaveBeenCalledTimes(2);
		const delta = dir === "rtl" ? 100 : -100;
		expect(animate.mock.calls[0]?.[0]).toEqual(reduced ? [{ opacity: 0 }, { opacity: 1 }] : [
			{ transform: `translate(${delta}px, 0px) scale(1, 1)`, transformOrigin: "0 0" },
			{ transform: "none", transformOrigin: "0 0" },
		]);
		expect(animate.mock.calls[1]?.[0]).toEqual(reduced ? [{ opacity: 0 }, { opacity: 1 }] : [
			{ transform: `translate(${-delta}px, -80px) scale(1, 1)`, transformOrigin: "0 0" },
			{ transform: "none", transformOrigin: "0 0" },
		]);
	});

	it.each([
		["cancel", "ltr", false], ["cancel", "rtl", false],
		["filter", "ltr", false], ["filter", "rtl", false],
		["cancel", "ltr", true], ["cancel", "rtl", true],
		["filter", "ltr", true], ["filter", "rtl", true],
	] as const)("ignores scrolling before %s in %s with reduced motion %s", (action, dir, reduced) => {
		let scrollX = 0;
		let scrollY = 0;
		vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
			const index = this.tagName === "ARTICLE" ? Array.from(this.parentElement!.children).indexOf(this) : 0;
			return {
				x: 200 - scrollX + (index % 2) * (dir === "rtl" ? -100 : 100),
				y: 600 - scrollY + Math.floor(index / 2) * 80,
				width: 100,
				height: 80,
			} as DOMRect;
		});
		const jobs: GenerationJob[] = [
			{ id: "a", type: "image", prompt: "First", status: "queued" },
			{ id: "b", type: "video", prompt: "Second", status: "queued" },
			{ id: "c", type: "image", prompt: "Third", status: "queued" },
		];
		const view = (items: GenerationJob[]) => (
			<div dir={dir} data-ts-motion-reduced={reduced ? "" : undefined}>
				<GenerationQueue jobs={items} onCancel={(job) => rerender(view(jobs.filter((item) => item.id !== job.id)))} />
			</div>
		);
		const { rerender } = render(view(jobs));
		const animate = vi.fn((_frames: Keyframe[], _options: KeyframeAnimationOptions) => (
			{ cancel: vi.fn(), finished: Promise.resolve() } as unknown as Animation
		));
		Object.defineProperty(screen.getByRole("article", { name: "Third" }), "animate", { value: animate });
		scrollX = 50;
		scrollY = 400;
		fireEvent.scroll(window);
		if (action === "cancel") {
			fireEvent.click(within(screen.getByRole("article", { name: "First" })).getByRole("button", { name: "Cancel" }));
		} else {
			fireEvent.click(screen.getByRole("radio", { name: /Images/ }));
		}
		expect(screen.getAllByRole("article")).toHaveLength(2);
		expect(animate).toHaveBeenCalledOnce();
		expect(animate.mock.calls[0]?.[0]).toEqual(reduced ? [{ opacity: 0 }, { opacity: 1 }] : [
			{ transform: `translate(${dir === "rtl" ? 100 : -100}px, 80px) scale(1, 1)`, transformOrigin: "0 0" },
			{ transform: "none", transformOrigin: "0 0" },
		]);
	});

	it.each([
		["cancel", "ltr"], ["cancel", "rtl"],
		["filter", "ltr"], ["filter", "rtl"],
		["insert", "ltr"], ["insert", "rtl"],
	] as const)("uses mobile geometry after resizing before %s in %s", (action, dir) => {
		let viewport = 1440;
		const observers: Array<{ callback: ResizeObserverCallback; disconnect: ReturnType<typeof vi.fn> }> = [];
		vi.stubGlobal("ResizeObserver", class {
			observe = vi.fn();
			disconnect = vi.fn();
			constructor(callback: ResizeObserverCallback) { observers.push({ callback, disconnect: this.disconnect }); }
		});
		vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
			const mobile = viewport === 390;
			const columns = mobile ? 1 : 3;
			const index = this.tagName === "ARTICLE" ? Array.from(this.parentElement!.children).indexOf(this) : 0;
			return {
				x: (index % columns) * 300 * (dir === "rtl" ? -1 : 1),
				y: Math.floor(index / columns) * (mobile ? 250 : 200),
				width: this.tagName === "ARTICLE" ? (mobile ? 390 : 300) : viewport,
				height: mobile ? 250 : 200,
			} as DOMRect;
		});
		const jobs: GenerationJob[] = [
			{ id: "a", type: "video", prompt: "First", status: "queued" },
			{ id: "b", type: "image", prompt: "Second", status: "queued" },
			{ id: "c", type: "image", prompt: "Third", status: "queued" },
		];
		const view = (items: GenerationJob[]) => (
			<div dir={dir}>
				<GenerationQueue jobs={items} onCancel={(job) => rerender(view(jobs.filter((item) => item.id !== job.id)))} />
			</div>
		);
		const { rerender, unmount } = render(view(jobs));
		const animate = vi.fn((_frames: Keyframe[], _options: KeyframeAnimationOptions) => (
			{ cancel: vi.fn(), finished: Promise.resolve() } as unknown as Animation
		));
		Object.defineProperty(screen.getByRole("article", { name: "Third" }), "animate", { value: animate });
		viewport = 390;
		fireEvent.resize(window);
		act(() => {
			for (const observer of observers) observer.callback([], {} as ResizeObserver);
		});
		if (action === "cancel") {
			fireEvent.click(within(screen.getByRole("article", { name: "First" })).getByRole("button", { name: "Cancel" }));
		} else if (action === "filter") {
			fireEvent.click(screen.getByRole("radio", { name: /Images/ }));
		} else {
			rerender(view([{ id: "new", type: "audio", prompt: "New", status: "queued" }, ...jobs]));
		}
		expect(animate).toHaveBeenCalledOnce();
		expect(animate.mock.calls[0]?.[0]).toEqual([
			{ transform: `translate(0px, ${action === "insert" ? -250 : 250}px) scale(1, 1)`, transformOrigin: "0 0" },
			{ transform: "none", transformOrigin: "0 0" },
		]);
		unmount();
		for (const observer of observers) expect(observer.disconnect).toHaveBeenCalled();
	});

	it.each(["Cancel", "Retry", "Open"])("locks %s immediately and unlocks on veto or rejection", async (name) => {
		const fixture = readFileSync("packages/ui/src/react/GenerationQueue/GenerationQueue.fixture.en.txt", "utf8");
		let resolve!: (value: boolean) => void;
		let reject!: (error: Error) => void;
		const onAction = vi.fn(() => new Promise<boolean>((done, fail) => { resolve = done; reject = fail; }));
		render(<TensquadsRenderer stream={fixture} locale="en" onAction={onAction} />);
		const button = screen.getAllByRole("button", { name })[0]!;
		for (const outcome of ["veto", "reject", "accept"]) {
			const before = onAction.mock.calls.length;
			act(() => { fireEvent.click(button); fireEvent.click(button); });
			expect(onAction).toHaveBeenCalledTimes(before + 1);
			expect(button).toBeDisabled();
			await act(async () => { if (outcome === "reject") reject(new Error("host failed")); else resolve(outcome === "accept"); });
			if (outcome === "accept") expect(button).toBeDisabled();
			else expect(button).not.toBeDisabled();
		}
		const other = screen.getAllByRole("button", { name: name === "Retry" ? "Open" : "Retry" })[0]!;
		expect(other).not.toBeDisabled();
	});

	it("formats Arabic digits, labels and live region", () => {
		render(<GenerationQueue locale="ar" jobs={sampleJobs} />);

		expect(screen.getByRole("heading", { name: "طابور التوليد" })).toBeTruthy();
		expect(screen.getByRole("status").textContent).toBe("١ قيد التوليد، ١ في الانتظار، ١ فشل");
		expect(screen.getByText("٦٤٪")).toBeTruthy();
		expect(screen.getByText("متبقي ١٢ ث")).toBeTruthy();
		expect(screen.getByText("في الانتظار #٢")).toBeTruthy();
	});

	it("parses and renders OpenUI fixtures in both locales and locks after an action", async () => {
		for (const locale of ["en", "ar"] as const) {
			const fixture = readFileSync(
				`packages/ui/src/react/GenerationQueue/GenerationQueue.fixture.${locale}.txt`,
				"utf8",
			);
			const parsed = createParser(createTensquadsLibrary(locale).toJSONSchema()).parse(fixture);
			expect(parsed.root).toBeTruthy();
			expect(parsed.meta.errors).toEqual([]);

			const onAction = vi.fn();
			const { unmount } = render(<TensquadsRenderer stream={fixture} locale={locale} onAction={onAction} />);
			const retryButton = screen.getByRole("button", { name: locale === "ar" ? "إعادة المحاولة" : "Retry" });
			fireEvent.click(retryButton);
			expect(onAction).toHaveBeenCalledWith(
				expect.objectContaining({
					type: "retry",
					formName: "GenerationQueue",
					params: expect.objectContaining({ id: "g6", type: "image", status: "failed" }),
				}),
			);
			await vi.waitFor(() => {
				expect(retryButton.hasAttribute("disabled")).toBe(true);
			});
			unmount();
		}
	});
});
