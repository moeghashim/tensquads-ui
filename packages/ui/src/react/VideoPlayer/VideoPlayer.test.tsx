import { readFileSync } from "node:fs";
import { createParser } from "@openuidev/lang-core";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createTensquadsLibrary, TensquadsRenderer } from "../../openui/index.js";
import { VideoPlayer } from "./VideoPlayer.js";
import { propsSchema } from "./VideoPlayer.openui.schema.js";

const src = "/clip.webm";
const track = { src: "/captions.vtt", label: "English", srcLang: "en" };
const video = () => document.querySelector("video") as HTMLVideoElement;
const player = () => screen.getByRole("region");
const key = (key: string, target = player()) => fireEvent.keyDown(target, { key });

beforeEach(() => {
	vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(async function (this: HTMLMediaElement) {
		this.dispatchEvent(new Event("play"));
	});
	vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function (this: HTMLMediaElement) {
		this.dispatchEvent(new Event("pause"));
	});
});
afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

describe("VideoPlayer", () => {
	it("forwards section attributes, sources and native options", () => {
		render(
			<VideoPlayer
				src={[{ src, type: "video/webm" }, { src: "https://example.org/a.mp4" }]}
				id="reel"
				title="Reel"
				caption="Collection"
				poster="/poster.png"
				loop
				muted
				autoPlay
				aspectRatio="4/3"
			/>,
		);
		expect(player().id).toBe("reel");
		expect(video().getAttribute("aria-label")).toBe("Reel");
		expect(video().getAttribute("poster")).toBe("/poster.png");
		expect(video().querySelectorAll("source")).toHaveLength(2);
		expect(video().playsInline && video().loop && video().muted && video().autoplay).toBe(true);
		expect(screen.getByText("Collection")).toBeTruthy();
		expect(screen.queryByRole("button", { name: "Captions" })).toBeNull();
		fireEvent.error(video());
		expect(screen.getByRole("status").textContent).toBe("Video unavailable");
	});
	it("plays from the overlay and controls and handles shortcuts and callbacks", () => {
		const onPlay = vi.fn(),
			onPause = vi.fn(),
			onEnded = vi.fn();
		render(<VideoPlayer src={src} onPlay={onPlay} onPause={onPause} onEnded={onEnded} />);
		const [overlay, bar] = screen.getAllByRole("button", { name: "Play" });
		fireEvent.click(overlay as HTMLElement);
		expect(screen.getAllByRole("button", { name: "Pause" })).toHaveLength(2);
		fireEvent.click(bar as HTMLElement);
		player().focus();
		key(" ");
		key("K");
		expect(onPlay).toHaveBeenCalledTimes(2);
		expect(onPause).toHaveBeenCalledTimes(2);
		expect(document.activeElement).toBe(player());
		key("m");
		expect(video().muted).toBe(true);
		fireEvent.click(screen.getByRole("button", { name: "Unmute", pressed: true }));
		expect(video().muted).toBe(false);
		fireEvent.ended(video());
		expect(onEnded).toHaveBeenCalledOnce();
	});
	it.each(["en", "ar"] as const)("seeks by five seconds in %s and exposes elapsed and total time", (locale) => {
		render(<VideoPlayer src={src} locale={locale} />);
		Object.defineProperty(video(), "duration", { value: 6 });
		fireEvent.loadedMetadata(video());
		const slider = screen.getByRole("slider");
		const ar = locale === "ar";
		key(ar ? "ArrowLeft" : "ArrowRight", slider);
		expect(video().currentTime).toBe(5);
		expect(slider.getAttribute("aria-valuetext")).toBe(ar ? "٠:٠٥ / ٠:٠٦" : "0:05 / 0:06");
		key(ar ? "ArrowRight" : "ArrowLeft");
		expect(video().currentTime).toBe(0);
		key("End", slider);
		expect(video().currentTime).toBe(6);
		key("Home", slider);
		expect(video().currentTime).toBe(0);
		fireEvent.change(slider, { target: { value: "2.5" } });
		expect(video().currentTime).toBe(2.5);
	});
	it("cycles speeds and toggles timed captions", () => {
		render(<VideoPlayer src={src} tracks={[track]} />);
		const list = [{ mode: "disabled" }];
		Object.defineProperty(video(), "textTracks", { value: list });
		for (const speed of [1.5, 2, 0.5, 1]) {
			fireEvent.click(screen.getByRole("button", { name: /Playback speed/ }));
			expect(video().playbackRate).toBe(speed);
		}
		fireEvent.click(screen.getByRole("button", { name: "Captions", pressed: false }));
		expect(list[0]?.mode).toBe("showing");
		fireEvent.click(screen.getByRole("button", { name: "Captions", pressed: true }));
		expect(list[0]?.mode).toBe("disabled");
	});
	it("previews quietly and rewinds only a preview", () => {
		const onPlay = vi.fn();
		render(<VideoPlayer src={src} previewOnHover onPlay={onPlay} />);
		fireEvent.pointerEnter(player());
		expect(video().muted).toBe(true);
		expect(video().play).toHaveBeenCalledOnce();
		expect(onPlay).not.toHaveBeenCalled();
		video().currentTime = 2;
		fireEvent.pointerLeave(player());
		expect(video().currentTime).toBe(0);
		expect(video().muted).toBe(false);
		fireEvent.pointerEnter(player());
		Object.defineProperty(video(), "paused", { value: false });
		key("k");
		fireEvent.pointerLeave(player());
		expect(onPlay).toHaveBeenCalledOnce();
		expect(video().pause).toHaveBeenCalledOnce();
	});
	it("respects local and system reduced motion", () => {
		render(<VideoPlayer src={src} previewOnHover data-ts-motion-reduced="" />);
		fireEvent.pointerEnter(player());
		expect(video().play).not.toHaveBeenCalled();
		player().removeAttribute("data-ts-motion-reduced");
		vi.stubGlobal("matchMedia", () => ({ matches: true }));
		fireEvent.pointerEnter(player());
		expect(video().play).not.toHaveBeenCalled();
	});
	it("pauses even before the native play event reaches React", () => {
		render(<VideoPlayer src={src} />);
		Object.defineProperty(video(), "paused", { value: false });
		key(" ");
		expect(video().pause).toHaveBeenCalledOnce();
		expect(video().play).not.toHaveBeenCalled();
	});
	it("requests fullscreen from the keyboard", () => {
		render(<VideoPlayer src={src} />);
		const request = vi.fn(async () => {});
		player().requestFullscreen = request;
		key("f");
		expect(request).toHaveBeenCalledOnce();
	});
	it.each([
		{ src: "javascript:alert(1)" },
		{ src: "//example.org/x" },
		{ src: [{ src: "data:video/mp4,abc" }] },
		{ src, poster: "blob:x" },
		{ src, tracks: [{ ...track, src: "file:///x" }] },
	])("rejects unsafe media %j", (props) => {
		expect(propsSchema.safeParse(props).success).toBe(false);
		render(<VideoPlayer {...props} />);
		expect(screen.getByRole("status").textContent).toBe("Video unavailable");
		expect(video()).toBeNull();
	});
	it.each(["en", "ar"] as const)("round trips the %s fixture", async (locale) => {
		const fixture = readFileSync(`packages/ui/src/react/VideoPlayer/VideoPlayer.fixture.${locale}.txt`, "utf8");
		const parsed = createParser(createTensquadsLibrary(locale).toJSONSchema()).parse(fixture);
		expect(parsed.meta.errors).toEqual([]);
		render(<TensquadsRenderer stream={fixture} locale={locale} />);
		await screen.findByRole("slider");
		expect(video().getAttribute("src")).toBe("/media/demo-reel.webm");
		expect(screen.getAllByRole("button", { name: locale === "en" ? "Play" : "تشغيل" })).toHaveLength(2);
	});
	describe("cross-origin captions", () => {
		const remote = "https://cdn.example/clip.mp4";
		const remoteTrack = { ...track, src: "https://cdn.example/captions.vtt", default: true };
		const list = [{ src, type: "video/webm" }, { src: remote }];
		const attribute = () => video().getAttribute("crossorigin");
		const status = () => screen.queryByRole("status");
		const lastSource = () => Array.from(video().querySelectorAll("source")).at(-1) as HTMLSourceElement;
		function hydratePlayer(source: string | typeof list, prepare: (element: HTMLVideoElement) => void) {
			const ui = <VideoPlayer src={source} tracks={[remoteTrack]} />;
			const container = document.body.appendChild(document.createElement("div"));
			container.innerHTML = renderToString(ui);
			prepare(video());
			render(ui, { container, hydrate: true });
		}
		it("retries a video that failed before hydration without CORS", () => {
			hydratePlayer(remote, (element) => {
				Object.defineProperty(element, "error", { value: { code: 4 } });
			});
			expect(attribute()).toBeNull();
			expect(video().getAttribute("src")).toBe(remote);
		});
		it.each([
			{ name: "without CORS", tracks: [], expected: null },
			{ name: "with automatic CORS", tracks: [remoteTrack], expected: "anonymous" },
		])("keeps a fresh source list $name while the browser selects a candidate", ({ tracks, expected }) => {
			const media = HTMLMediaElement.prototype;
			const network = vi.spyOn(media, "networkState", "get").mockReturnValue(media.NETWORK_NO_SOURCE);
			const candidate = vi.spyOn(media, "currentSrc", "get").mockReturnValue("");
			vi.spyOn(media, "canPlayType").mockReturnValue("");
			render(<VideoPlayer src={list} tracks={tracks} />);
			expect(status()).toBeNull();
			expect(attribute()).toBe(expected);
			const first = video();
			network.mockReturnValue(media.NETWORK_LOADING);
			candidate.mockReturnValue(new URL(src, document.baseURI).href);
			fireEvent.loadStart(first);
			Object.defineProperty(first, "duration", { value: 30 });
			fireEvent.loadedMetadata(first);
			expect(video()).toBe(first);
			expect(screen.getByRole("slider").getAttribute("aria-valuemax")).toBe("30");
		});
		const typedList = [
			{ src, type: "video/webm" },
			{ src: remote, type: "video/mp4" },
		];
		it("shows unavailable when all declared types were rejected before hydration without selecting a URL", () => {
			const media = HTMLMediaElement.prototype;
			vi.spyOn(media, "networkState", "get").mockReturnValue(media.NETWORK_NO_SOURCE);
			vi.spyOn(media, "canPlayType").mockReturnValue("");
			hydratePlayer(typedList, (element) => {
				Object.defineProperty(element, "currentSrc", { value: "" });
			});
			expect(status()?.textContent).toBe("Video unavailable");
			expect(screen.queryByRole("slider")).toBeNull();
		});
		it("keeps the CORS attempt when a later declared type is playable", () => {
			const media = HTMLMediaElement.prototype;
			vi.spyOn(media, "networkState", "get").mockReturnValue(media.NETWORK_NO_SOURCE);
			vi.spyOn(media, "currentSrc", "get").mockReturnValue("");
			vi.spyOn(media, "canPlayType").mockImplementation((type) => (type === "video/mp4" ? "maybe" : ""));
			render(<VideoPlayer src={typedList} tracks={[remoteTrack]} />);
			expect(status()).toBeNull();
			expect(attribute()).toBe("anonymous");
		});
		it("retries an exhausted source list before handling the plain attempt's failure", () => {
			vi.spyOn(HTMLMediaElement.prototype, "networkState", "get").mockReturnValue(
				HTMLMediaElement.NETWORK_NO_SOURCE,
			);
			let original: HTMLSourceElement | undefined;
			hydratePlayer(list, (element) => {
				original = lastSource();
				Object.defineProperty(element, "currentSrc", { value: remote });
			});
			expect(attribute()).toBeNull();
			const retry = video();
			fireEvent.error(original as HTMLSourceElement);
			expect(video()).toBe(retry);
			fireEvent.error(lastSource());
			expect(status()?.textContent).toBe("Video unavailable");
		});
		it("uses metadata loaded before hydration and skips retry on a later failure", () => {
			hydratePlayer(remote, (element) => {
				Object.defineProperty(element, "readyState", { value: element.HAVE_METADATA });
				Object.defineProperty(element, "duration", { value: 75 });
			});
			expect(screen.getByRole("slider").getAttribute("aria-valuemax")).toBe("75");
			fireEvent.error(video());
			expect(status()?.textContent).toBe("Video unavailable");
		});
		it("hides captions that failed before hydration without retrying the video", () => {
			hydratePlayer(remote, (element) => {
				Object.defineProperty(element.querySelector("track"), "readyState", { value: HTMLTrackElement.ERROR });
			});
			expect(attribute()).toBe("anonymous");
			expect(screen.queryByRole("button", { name: "Captions" })).toBeNull();
			expect(status()).toBeNull();
		});
		it("checks caption failures on the newly mounted plain attempt", () => {
			render(<VideoPlayer src={remote} tracks={[remoteTrack]} />);
			vi.spyOn(HTMLTrackElement.prototype, "readyState", "get").mockReturnValue(HTMLTrackElement.ERROR);
			fireEvent.error(video());
			expect(attribute()).toBeNull();
			expect(screen.queryByRole("button", { name: "Captions" })).toBeNull();
		});
		it.each([
			{ name: "a relative video", src },
			{ name: "an absolute video", src: remote },
			{ name: "a relative source list", src: [{ src }, { src: "/clip.mp4" }] },
			{ name: "an absolute source list", src: list },
		])("starts in CORS mode for $name with an absolute track", (props) => {
			render(<VideoPlayer src={props.src} tracks={[track, remoteTrack]} />);
			expect(attribute()).toBe("anonymous");
		});
		it("adds no crossorigin without an absolute track and shows unavailable at once", () => {
			render(<VideoPlayer src={remote} tracks={[track]} />);
			expect(video().hasAttribute("crossorigin")).toBe(false);
			fireEvent.error(video());
			expect(status()?.textContent).toBe("Video unavailable");
		});
		it.each([
			{ name: "a string source", src: remote, fail: () => fireEvent.error(video()) },
			{ name: "a source list", src: list, fail: () => fireEvent.error(lastSource()) },
		])("reloads $name without CORS after an early failure, then gives up", (props) => {
			render(<VideoPlayer src={props.src} tracks={[remoteTrack]} poster="/poster.png" autoPlay loop muted />);
			const first = video();
			props.fail();
			expect(status()).toBeNull();
			const second = video();
			expect(second).not.toBe(first);
			expect(first.isConnected).toBe(false);
			expect(second.hasAttribute("crossorigin")).toBe(false);
			expect(second.autoplay && second.loop && second.muted).toBe(true);
			expect(second.getAttribute("poster")).toBe("/poster.png");
			expect(second.querySelector("track")?.getAttribute("src")).toBe(remoteTrack.src);
			props.fail();
			expect(status()?.textContent).toBe("Video unavailable");
		});
		it("clears playback state from the first attempt", () => {
			render(<VideoPlayer src={remote} tracks={[remoteTrack]} />);
			Object.defineProperty(video(), "duration", { configurable: true, value: 10 });
			const slider = screen.getByRole("slider");
			fireEvent.click(screen.getAllByRole("button", { name: "Play" })[0] as HTMLElement);
			fireEvent.click(screen.getByRole("button", { name: /Playback speed/ }));
			expect(screen.getAllByRole("button", { name: "Pause" })).toHaveLength(2);
			fireEvent.error(video());
			expect(screen.getAllByRole("button", { name: "Play" })).toHaveLength(2);
			expect(screen.getByRole("button", { name: "Playback speed 1×" })).toBeTruthy();
			expect(slider.getAttribute("aria-valuemax")).toBe("0");
			expect(slider.getAttribute("aria-valuenow")).toBe("0");
		});
		it("does not fall back after metadata", () => {
			render(<VideoPlayer src={remote} tracks={[remoteTrack]} />);
			fireEvent.loadedMetadata(video());
			fireEvent.error(video());
			expect(status()?.textContent).toBe("Video unavailable");
		});
		it.each(["anonymous", "use-credentials"] as const)("does not fall back with crossOrigin=%s", (mode) => {
			render(<VideoPlayer src={remote} tracks={[remoteTrack]} crossOrigin={mode} />);
			expect(attribute()).toBe(mode);
			fireEvent.error(video());
			expect(status()?.textContent).toBe("Video unavailable");
		});
		it("waits for the last source outside automatic mode", () => {
			render(<VideoPlayer src={list} />);
			const [firstSource] = video().querySelectorAll("source");
			fireEvent.error(firstSource as HTMLSourceElement);
			expect(status()).toBeNull();
			fireEvent.error(lastSource());
			expect(status()?.textContent).toBe("Video unavailable");
		});
		it("turns off failed default captions and lets the viewer enable local captions", () => {
			render(<VideoPlayer src={remote} tracks={[remoteTrack, track]} />);
			const modes = [{ mode: "showing" }, { mode: "disabled" }];
			Object.defineProperty(video(), "textTracks", { value: modes });
			fireEvent.play(video());
			fireEvent.error(video().querySelector("track") as HTMLTrackElement);
			expect(status()).toBeNull();
			expect(screen.getAllByRole("button", { name: "Pause" })).toHaveLength(2);
			expect(modes[0]?.mode).toBe("disabled");
			fireEvent.click(screen.getByRole("button", { name: "Captions", pressed: false }));
			expect(modes).toEqual([{ mode: "disabled" }, { mode: "showing" }]);
			expect(screen.getByRole("button", { name: "Captions", pressed: true })).toBeTruthy();
		});
		it("keeps the default active until the last usable track fails", () => {
			render(<VideoPlayer src={remote} tracks={[track, remoteTrack]} />);
			const elements = video().querySelectorAll("track");
			fireEvent.error(elements.item(0));
			expect(screen.getByRole("button", { name: "Captions", pressed: true })).toBeTruthy();
			fireEvent.error(elements.item(1));
			expect(screen.queryByRole("button", { name: "Captions" })).toBeNull();
			expect(status()).toBeNull();
		});
		it("starts the plain retry with fresh tracks and handles a second caption failure", () => {
			render(<VideoPlayer src={remote} tracks={[remoteTrack, track]} />);
			fireEvent.error(video().querySelector("track") as HTMLTrackElement);
			fireEvent.error(video());
			expect(attribute()).toBeNull();
			expect(screen.getByRole("button", { name: "Captions", pressed: true })).toBeTruthy();
			fireEvent.error(video().querySelector("track") as HTMLTrackElement);
			expect(screen.getByRole("button", { name: "Captions", pressed: false })).toBeTruthy();
			expect(status()).toBeNull();
		});
		it("ignores a failed caption track", () => {
			render(<VideoPlayer src={src} tracks={[track]} />);
			fireEvent.error(video().querySelector("track") as HTMLTrackElement);
			expect(status()).toBeNull();
		});
	});
	describe("deferred seek", () => {
		function setup() {
			render(<VideoPlayer src={src} />);
			const element = video();
			let end = 2;
			const writes: number[] = [];
			let current = 0;
			Object.defineProperty(element, "duration", { configurable: true, value: 10 });
			Object.defineProperty(element, "readyState", { configurable: true, value: 1 });
			Object.defineProperty(element, "seekable", {
				configurable: true,
				get: () => ({ length: 1, start: () => 0, end: () => end }),
			});
			Object.defineProperty(element, "currentTime", {
				configurable: true,
				get: () => current,
				set: (value: number) => {
					writes.push(value);
					current = value;
				},
			});
			fireEvent.loadedMetadata(element);
			const slider = screen.getByRole("slider") as HTMLInputElement;
			return {
				element,
				slider,
				writes,
				cover: () => {
					end = 10;
				},
			};
		}
		it("holds the target until seekable covers it, then writes it once", () => {
			const { element, slider, writes, cover } = setup();
			fireEvent.change(slider, { target: { value: "8" } });
			expect(writes).toEqual([]);
			expect(slider.getAttribute("aria-valuenow")).toBe("8");
			expect(element.preload).toBe("auto");
			fireEvent.timeUpdate(element);
			expect(slider.getAttribute("aria-valuenow")).toBe("8");
			fireEvent.progress(element);
			expect(writes).toEqual([]);
			cover();
			fireEvent.progress(element);
			expect(writes).toEqual([8]);
			fireEvent.canPlay(element);
			fireEvent.progress(element);
			expect(writes).toEqual([8]);
			expect(slider.getAttribute("aria-valuenow")).toBe("8");
		});
		it("flushes on canplay", () => {
			const { element, slider, writes, cover } = setup();
			fireEvent.change(slider, { target: { value: "6" } });
			cover();
			fireEvent.canPlay(element);
			expect(writes).toEqual([6]);
		});
		it("clears the pending seek on a seek to 0", () => {
			const { element, slider, writes, cover } = setup();
			fireEvent.change(slider, { target: { value: "8" } });
			key("Home", slider);
			expect(writes).toEqual([0]);
			expect(slider.getAttribute("aria-valuenow")).toBe("0");
			cover();
			fireEvent.progress(element);
			fireEvent.canPlay(element);
			expect(writes).toEqual([0]);
			fireEvent.timeUpdate(element);
			expect(slider.getAttribute("aria-valuenow")).toBe("0");
		});
	});
});
