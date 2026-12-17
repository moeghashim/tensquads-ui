import { readFileSync } from "node:fs";
import { createParser } from "@openuidev/lang-core";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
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
});
