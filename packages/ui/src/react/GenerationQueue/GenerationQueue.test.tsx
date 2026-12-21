import { readFileSync } from "node:fs";
import { createParser } from "@openuidev/lang-core";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createTensquadsLibrary, TensquadsRenderer } from "../../openui/index.js";
import { type GenerationJob, GenerationQueue } from "./GenerationQueue.js";
import { propsSchema } from "./GenerationQueue.openui.schema.js";

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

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

	it.each(["image", "video"] as const)(
		"resolves %s when transitioning from running to done without progress announcements",
		(type) => {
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
		},
	);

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

	for (const scenario of ["scroll", "resize", "entrance"] as const) {
		for (const action of ["cancel", "filter", "insert"] as const) {
			it.each([
				["ltr", false],
				["rtl", false],
				["ltr", true],
				["rtl", true],
			] as const)(
				`${scenario} before ${action} uses current untransformed layout in %s with reduced motion %s`,
				(dir, reduced) => {
					let viewport = 1440;
					let scroll = 0;
					let entranceOffset = 8;
					const indexOf = (element: HTMLElement) =>
						element.tagName === "ARTICLE" ? Array.from(element.parentElement!.children).indexOf(element) : 0;
					vi.spyOn(HTMLElement.prototype, "offsetParent", "get").mockImplementation(function (this: HTMLElement) {
						return this.tagName === "ARTICLE" ? this.parentElement : null;
					});
					vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (this: HTMLElement) {
						return viewport === 390 ? 0 : (indexOf(this) % 2) * 300 * (dir === "rtl" ? -1 : 1);
					});
					vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockImplementation(function (this: HTMLElement) {
						return viewport === 390 ? indexOf(this) * 250 : Math.floor(indexOf(this) / 2) * 200;
					});
					vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(() =>
						viewport === 390 ? 390 : 300,
					);
					vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(() =>
						viewport === 390 ? 250 : 200,
					);
					vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
						this: HTMLElement,
					) {
						return {
							x: this.offsetLeft,
							y: this.offsetTop - scroll + (this.tagName === "ARTICLE" ? entranceOffset : 0),
							width: this.offsetWidth,
							height: this.offsetHeight,
						} as DOMRect;
					});
					const jobs: GenerationJob[] = [
						{ id: "a", type: "image", prompt: "First", status: "queued" },
						{ id: "b", type: "video", prompt: "Second", status: "queued" },
						{ id: "c", type: "image", prompt: "Third", status: "queued" },
					];
					const view = (items: GenerationJob[]) => (
						<div dir={dir} data-ts-motion-reduced={reduced ? "" : undefined}>
							<GenerationQueue
								jobs={items}
								onCancel={(job) => rerender(view(jobs.filter((item) => item.id !== job.id)))}
							/>
						</div>
					);
					const { rerender } = render(view(jobs));
					const animate = vi.fn(
						(_frames: Keyframe[], _options: KeyframeAnimationOptions) =>
							({ cancel: vi.fn(), finished: Promise.resolve() }) as unknown as Animation,
					);
					const stationary = vi.fn(
						() => ({ cancel: vi.fn(), finished: Promise.resolve() }) as unknown as Animation,
					);
					Object.defineProperty(screen.getByRole("article", { name: "Third" }), "animate", { value: animate });
					Object.defineProperty(screen.getByRole("article", { name: "First" }), "animate", { value: stationary });
					if (scenario === "scroll") {
						scroll = 400;
						fireEvent.scroll(window);
					} else if (scenario === "resize") {
						viewport = 390;
						fireEvent.resize(window);
					} else {
						entranceOffset = 0;
					}
					if (action === "cancel") {
						fireEvent.click(
							within(screen.getByRole("article", { name: "First" })).getByRole("button", { name: "Cancel" }),
						);
					} else if (action === "filter") {
						fireEvent.click(screen.getByRole("radio", { name: /Images/ }));
						expect(stationary).not.toHaveBeenCalled();
					} else {
						rerender(view([{ id: "new", type: "audio", prompt: "New", status: "queued" }, ...jobs]));
					}
					expect(animate).toHaveBeenCalledOnce();
					const x = viewport === 390 ? 0 : dir === "rtl" ? 300 : -300;
					const y = viewport === 390 ? (action === "insert" ? -250 : 250) : action === "insert" ? 0 : 200;
					expect(animate.mock.calls[0]?.[0]).toEqual(
						reduced
							? [{ opacity: 0 }, { opacity: 1 }]
							: [
									{ transform: `translate(${x}px, ${y}px) scale(1, 1)`, transformOrigin: "0 0" },
									{ transform: "none", transformOrigin: "0 0" },
								],
					);
				},
			);
		}
	}

	it.each(["Cancel", "Retry", "Open"])("locks %s immediately and unlocks on veto or rejection", async (name) => {
		const fixture = readFileSync("packages/ui/src/react/GenerationQueue/GenerationQueue.fixture.en.txt", "utf8");
		let resolve!: (value: boolean) => void;
		let reject!: (error: Error) => void;
		const onAction = vi.fn(
			() =>
				new Promise<boolean>((done, fail) => {
					resolve = done;
					reject = fail;
				}),
		);
		render(<TensquadsRenderer stream={fixture} locale="en" onAction={onAction} />);
		const button = screen.getAllByRole("button", { name })[0]!;
		for (const outcome of ["veto", "reject", "accept"]) {
			const before = onAction.mock.calls.length;
			act(() => {
				fireEvent.click(button);
				fireEvent.click(button);
			});
			expect(onAction).toHaveBeenCalledTimes(before + 1);
			expect(button).toBeDisabled();
			await act(async () => {
				if (outcome === "reject") reject(new Error("host failed"));
				else resolve(outcome === "accept");
			});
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

describe("completed video jobs", () => {
	const job: GenerationJob = {
		id: "reel",
		type: "video",
		status: "done",
		prompt: "Studio reel",
		src: "/poster.png",
		videoSrc: [{ src: "/clip.webm", type: "video/webm" }],
	};
	it("previews silently and rewinds on leave", () => {
		const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
		const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
		render(<GenerationQueue jobs={[job]} />);
		const tile = screen.getByRole("article");
		const video = tile.querySelector("video");
		if (!video) throw new Error("Missing video");
		fireEvent.pointerEnter(tile);
		expect(play).toHaveBeenCalledOnce();
		expect(video.muted).toBe(true);
		expect(video.hidden).toBe(false);
		video.currentTime = 2;
		fireEvent.pointerLeave(tile);
		expect(pause).toHaveBeenCalledOnce();
		expect(video.currentTime).toBe(0);
		expect(video.hidden).toBe(true);
	});
	it("respects both reduced motion settings", () => {
		const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
		render(<GenerationQueue jobs={[job]} />);
		const tile = screen.getByRole("article");
		tile.setAttribute("data-ts-motion-reduced", "");
		fireEvent.pointerEnter(tile);
		tile.removeAttribute("data-ts-motion-reduced");
		vi.stubGlobal("matchMedia", () => ({ matches: true }));
		fireEvent.pointerEnter(tile);
		expect(play).not.toHaveBeenCalled();
	});
	it("opens and closes the player", async () => {
		HTMLElement.prototype.showPopover = function () {
			this.style.setProperty("display", "block", "important");
		};
		HTMLElement.prototype.hidePopover = function () {
			this.style.display = "none";
		};
		Element.prototype.getAnimations = () => [];
		Element.prototype.checkVisibility = () => true;
		render(<GenerationQueue jobs={[job]} />);
		fireEvent.click(screen.getByRole("button", { name: "Open" }));
		const dialog = await screen.findByRole("dialog");
		expect(dialog.querySelector("video")?.getAttribute("poster")).toBe(job.src);
		fireEvent.click(within(dialog).getByRole("button", { name: "Close" }));
		expect(screen.queryByRole("dialog")).toBeNull();
	});
	it("defers to the host and rejects unsafe sources", () => {
		const onOpen = vi.fn();
		const { rerender } = render(<GenerationQueue jobs={[{ ...job, videoSrc: "/clip.mp4" }]} onOpen={onOpen} />);
		fireEvent.click(screen.getByRole("button", { name: "Open" }));
		expect(onOpen).toHaveBeenCalledWith(expect.objectContaining({ id: job.id }));
		expect(screen.queryByRole("dialog")).toBeNull();
		rerender(<GenerationQueue jobs={[{ ...job, videoSrc: "javascript:alert(1)" }]} />);
		expect(screen.queryByRole("button", { name: "Open" })).toBeNull();
		expect(document.querySelector("video")).toBeNull();
	});
});

describe("GenerationQueue video URL schema", () => {
	const parse = (videoSrc: unknown) =>
		propsSchema.safeParse({
			jobs: [{ id: "v", type: "video", prompt: "Reel", status: "done", videoSrc }],
		}).success;
	it.each(["javascript:alert(1)", "//host/clip.mp4", "/\\host/clip.mp4", " /clip.mp4"])("rejects %j", (value) => {
		expect(parse(value)).toBe(false);
		expect(parse([{ src: value }])).toBe(false);
	});
	it.each([
		"/clip.mp4",
		"https://cdn.example/clip.mp4",
		[{ src: "/clip.webm", type: "video/webm" }, { src: "https://cdn.example/clip.mp4" }],
	])("accepts %j", (value) => {
		expect(parse(value)).toBe(true);
	});
});
