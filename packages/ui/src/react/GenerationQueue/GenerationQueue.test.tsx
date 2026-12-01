import { readFileSync } from "node:fs";
import { createParser } from "@openuidev/lang-core";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createTensquadsLibrary, TensquadsRenderer } from "../../openui/index.js";
import { type GenerationJob, GenerationQueue } from "./GenerationQueue.js";

afterEach(cleanup);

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

	it("invokes cancel, retry, open and toggles audio playback", () => {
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
		const playButton = within(audioTile).getByRole("button", { name: "Play" });
		expect(playButton.getAttribute("aria-pressed")).toBe("false");
		fireEvent.click(playButton);
		const pauseButton = within(audioTile).getByRole("button", { name: "Pause" });
		expect(pauseButton.getAttribute("aria-pressed")).toBe("true");
		fireEvent.click(pauseButton);
		expect(within(audioTile).getByRole("button", { name: "Play" }).getAttribute("aria-pressed")).toBe("false");
	});

	it("marks an image tile as resolved when transitioning from running to done without changing live region on progress", () => {
		const { rerender } = render(
			<GenerationQueue
				jobs={[{ id: "img-1", type: "image", prompt: "Studio kettle", status: "running", progress: 20, eta: 15 }]}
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
				jobs={[{ id: "img-1", type: "image", prompt: "Studio kettle", status: "running", progress: 75, eta: 4 }]}
			/>,
		);
		expect(live.textContent).toBe("1 generating, 0 queued, 0 failed");

		rerender(<GenerationQueue jobs={[{ id: "img-1", type: "image", prompt: "Studio kettle", status: "done" }]} />);
		expect(live.textContent).toBe("No active generations");
		expect(media?.hasAttribute("data-ts-resolved")).toBe(true);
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
