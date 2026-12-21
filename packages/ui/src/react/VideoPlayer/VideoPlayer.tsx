"use client";

import { Button } from "@ui-sdk/react/button";
import {
	type ComponentPropsWithoutRef,
	type CSSProperties,
	type KeyboardEvent,
	useEffect,
	useRef,
	useState,
} from "react";
import { prefersReducedMotion } from "../internal/motion/spring.js";
import { isSafeMediaUrl } from "./VideoPlayer.openui.schema.js";

export type VideoSource = { src: string; type?: string };
export type VideoTrack = {
	src: string;
	srcLang: string;
	label: string;
	kind?: "captions" | "subtitles";
	default?: boolean;
};
export type VideoAspectRatio = "16/9" | "4/3" | "1/1" | "9/16";
const english = {
	video: "Video",
	play: "Play",
	pause: "Pause",
	seek: "Seek",
	mute: "Mute",
	unmute: "Unmute",
	speed: "Playback speed",
	captions: "Captions",
	pip: "Picture-in-picture",
	fullscreen: "Fullscreen",
	exit: "Exit fullscreen",
	unavailable: "Video unavailable",
};
export type VideoPlayerLabels = typeof english;
const arabic: VideoPlayerLabels = {
	video: "فيديو",
	play: "تشغيل",
	pause: "إيقاف مؤقت",
	seek: "تقديم أو ترجيع",
	mute: "كتم الصوت",
	unmute: "إلغاء كتم الصوت",
	speed: "سرعة التشغيل",
	captions: "الترجمة",
	pip: "صورة داخل صورة",
	fullscreen: "ملء الشاشة",
	exit: "الخروج من ملء الشاشة",
	unavailable: "الفيديو غير متاح",
};
export type VideoPlayerProps = Omit<
	ComponentPropsWithoutRef<"section">,
	"children" | "onPlay" | "onPause" | "onEnded"
> & {
	src: string | readonly VideoSource[];
	poster?: string;
	crossOrigin?: "anonymous" | "use-credentials";
	caption?: string;
	aspectRatio?: VideoAspectRatio;
	autoPlay?: boolean;
	loop?: boolean;
	muted?: boolean;
	playsInline?: boolean;
	previewOnHover?: boolean;
	tracks?: readonly VideoTrack[];
	playbackRates?: readonly number[];
	locale?: "en" | "ar";
	labels?: Partial<VideoPlayerLabels>;
	onPlay?: () => void;
	onPause?: () => void;
	onEnded?: () => void;
};

const paths = {
	play: "M7 4v16l13-8Z",
	pause: "M8 5v14M16 5v14",
	mute: "M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6M19 6q6 6 0 12",
	unmute: "M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m0-5-5 5",
	captions: "M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM10 10a2.5 2.5 0 1 0 0 4m8-4a2.5 2.5 0 1 0 0 4",
	pip: "M8 19H3V5h18v4M11 12h10v7H11Z",
	fullscreen: "M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5",
	exit: "M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5",
};
function Icon({ name }: { name: keyof typeof paths }) {
	return (
		<svg
			viewBox="0 0 24 24"
			aria-hidden="true"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinejoin="round"
			strokeLinecap="round"
			fill={name === "play" ? "currentColor" : "none"}
		>
			<path d={paths[name]} />
		</svg>
	);
}
function time(seconds: number, arabicDigits: boolean) {
	const value = `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
	return arabicDigits ? value.replace(/\d/g, (d) => String.fromCharCode(1632 + Number(d))) : value;
}
const defaultRates = [0.5, 1, 1.5, 2];

export function VideoPlayer(props: VideoPlayerProps) {
	return <Player key={JSON.stringify(props.src)} {...props} />;
}

function Player({
	src,
	poster,
	title,
	caption,
	aspectRatio = "16/9",
	crossOrigin,
	autoPlay,
	loop,
	muted = false,
	playsInline = true,
	previewOnHover,
	tracks = [],
	playbackRates = defaultRates,
	locale = "en",
	labels,
	onPlay,
	onPause,
	onEnded,
	onKeyDown,
	onPointerEnter,
	onPointerLeave,
	dir,
	...rest
}: VideoPlayerProps) {
	const root = useRef<HTMLElement>(null);
	const media = useRef<HTMLVideoElement>(null);
	const preview = useRef(false);
	const pendingSeek = useRef<number | null>(null);
	const metadata = useRef(false);
	const inspected = useRef<HTMLVideoElement>(null);
	const [playing, setPlaying] = useState(false);
	const [silent, setSilent] = useState(muted);
	const [duration, setDuration] = useState(0);
	const [position, setPosition] = useState(0);
	const [buffer, setBuffer] = useState(0);
	const [rate, setRate] = useState(1);
	const defaultTrack = tracks.find((track) => track.default)?.src;
	const [activeTrack, setActiveTrack] = useState(defaultTrack);
	const [failedTracks, setFailedTracks] = useState<Set<string>>(() => new Set());
	const availableTracks = tracks.filter((track) => !failedTracks.has(track.src));
	const cc = availableTracks.some((track) => track.src === activeTrack);
	const [full, setFull] = useState(false);
	const [pip, setPip] = useState(false);
	const [error, setError] = useState(false);
	const [plain, setPlain] = useState(false);
	const ar = locale === "ar";
	const text = { ...(ar ? arabic : english), ...labels };
	const name = title || text.video;
	const valid =
		typeof src === "string" ? isSafeMediaUrl(src) : src.length > 0 && src.every((item) => isSafeMediaUrl(item.src));
	const unavailable =
		error ||
		!valid ||
		(poster !== undefined && !isSafeMediaUrl(poster)) ||
		tracks.some((track) => !isSafeMediaUrl(track.src));
	const hasExternalTrack = tracks.some((track) => /^https?:\/\//i.test(track.src));
	// Cross-origin captions need CORS mode. It also applies to the video, so a host without CORS headers gets one plain retry.
	const automatic = crossOrigin === undefined && hasExternalTrack;
	const mediaCrossOrigin = crossOrigin ?? (automatic && !plain ? "anonymous" : undefined);
	const clock = `${time(position, ar)} / ${time(duration, ar)}`;
	useEffect(() => {
		const update = () => setFull(document.fullscreenElement === root.current);
		setPip(Boolean(document.pictureInPictureEnabled && media.current?.requestPictureInPicture));
		document.addEventListener("fullscreenchange", update);
		return () => document.removeEventListener("fullscreenchange", update);
	}, [unavailable]);
	useEffect(() => {
		setSilent(muted);
	}, [muted]);

	useEffect(() => {
		const video = media.current;
		if (!video || inspected.current === video) return;
		inspected.current = video;
		if (video.readyState >= video.HAVE_METADATA) metadataLoaded(video);
		const exhausted =
			typeof src !== "string" &&
			video.networkState === video.NETWORK_NO_SOURCE &&
			(video.currentSrc !== "" || src.every(({ type }) => type && video.canPlayType(type) === ""));
		if (video.error || exhausted) {
			loadFailed();
			return;
		}
		video.querySelectorAll("track").forEach((track, index) => {
			if (track.readyState === track.ERROR) trackFailed(video, index);
		});
	});

	function stopPreview() {
		const video = media.current;
		if (!video || !preview.current) return;
		preview.current = false;
		video.pause();
		video.currentTime = 0;
		video.muted = silent;
		setPosition(0);
	}
	function toggle() {
		const video = media.current;
		if (!video) return;
		if (!preview.current && (playing || !video.paused)) {
			video.pause();
			return;
		}
		const continuing = preview.current && !video.paused;
		preview.current = false;
		video.muted = silent;
		if (continuing) {
			setPlaying(true);
			onPlay?.();
			return;
		}
		void video.play().catch(() => setPlaying(false));
	}
	function fullscreen() {
		const request =
			document.fullscreenElement === root.current
				? document.exitFullscreen?.()
				: root.current?.requestFullscreen?.();
		void request?.catch(() => {});
	}
	function seek(value: number) {
		const video = media.current;
		if (!video || !duration) return;
		stopPreview();
		const next = Math.max(0, Math.min(duration, value));
		const maxSeekable = video.seekable?.length ? video.seekable.end(video.seekable.length - 1) : 0;
		if (video.readyState > 0 && next > 0 && maxSeekable < next) {
			pendingSeek.current = next;
			if (video.preload === "metadata") video.preload = "auto";
		} else {
			pendingSeek.current = null;
			video.currentTime = next;
		}
		setPosition(next);
	}
	function metadataLoaded(video: HTMLVideoElement) {
		metadata.current = true;
		const length = video.duration;
		setDuration(Number.isFinite(length) ? length : 0);
		flushPendingSeek(video);
	}
	function trackFailed(video: HTMLVideoElement, index: number) {
		const track = tracks[index];
		if (!track) return;
		const failed = video.textTracks?.[index];
		if (failed) failed.mode = "disabled";
		setFailedTracks((previous) => new Set(previous).add(track.src));
	}
	function loadFailed() {
		if (!automatic || plain || metadata.current) {
			setError(true);
			return;
		}
		preview.current = false;
		pendingSeek.current = null;
		setPlaying(false);
		setDuration(0);
		setPosition(0);
		setBuffer(0);
		setRate(1);
		setActiveTrack(defaultTrack);
		setFailedTracks(new Set());
		setPlain(true);
	}
	function flushPendingSeek(video: HTMLVideoElement) {
		const target = pendingSeek.current;
		if (target === null) return;
		const maxSeekable = video.seekable?.length ? video.seekable.end(video.seekable.length - 1) : 0;
		if (maxSeekable >= target) {
			pendingSeek.current = null;
			video.currentTime = target;
			setPosition(target);
		}
	}
	function keyboard(event: KeyboardEvent<HTMLElement>) {
		onKeyDown?.(event);
		const target = event.target as HTMLElement;
		if (
			event.defaultPrevented ||
			event.metaKey ||
			event.ctrlKey ||
			event.altKey ||
			target.isContentEditable ||
			target.closest("textarea,select,input:not([type=range]),[role=textbox]")
		)
			return;
		const key = event.key.toLowerCase();
		if (key === " " && target.closest("button")) return;
		if (key === " " || key === "k") toggle();
		else if (key === "m") setSilent(!silent);
		else if (key === "f") fullscreen();
		else if (key === "arrowright" || key === "arrowleft") {
			const rtl = getComputedStyle(event.currentTarget).direction === "rtl" || event.currentTarget.dir === "rtl";
			seek(position + ((key === "arrowright") !== rtl ? 5 : -5));
		} else if (target.matches("input") && (key === "home" || key === "end")) seek(key === "home" ? 0 : duration);
		else return;
		event.preventDefault();
	}
	function cycle() {
		const video = media.current;
		if (!video) return;
		const rates = playbackRates.filter((n) => Number.isFinite(n) && n > 0);
		const next = rates[(rates.indexOf(rate) + 1) % rates.length] ?? 1;
		try {
			video.playbackRate = next;
			setRate(video.playbackRate);
		} catch {
			return;
		}
	}
	function captions() {
		const list = media.current?.textTracks;
		const preferred = availableTracks.find((track) => track.default) ?? availableTracks[0];
		const next = cc ? undefined : preferred?.src;
		if (list)
			Array.from(list).forEach((track, i) => {
				track.mode = next !== undefined && tracks[i]?.src === next ? "showing" : "disabled";
			});
		setActiveTrack(next);
	}
	function picture() {
		const video = media.current;
		if (!video) return;
		const request =
			document.pictureInPictureElement === video ? document.exitPictureInPicture() : video.requestPictureInPicture();
		void request.catch(() => {});
	}
	function control(icon: keyof typeof paths, action: () => void, pressed?: boolean) {
		return (
			<Button
				type="button"
				className="ts-motion-press"
				aria-label={text[icon]}
				aria-pressed={pressed}
				onClick={action}
			>
				<Icon name={icon} />
			</Button>
		);
	}
	return (
		<section
			data-slot="video-player"
			ref={root}
			dir={dir ?? (ar ? "rtl" : undefined)}
			aria-label={name}
			tabIndex={unavailable ? undefined : 0}
			{...rest}
			onKeyDown={unavailable ? onKeyDown : keyboard}
			onPointerEnter={(event) => {
				onPointerEnter?.(event);
				const video = media.current;
				if (
					!video ||
					!previewOnHover ||
					event.pointerType === "touch" ||
					!video.paused ||
					playing ||
					prefersReducedMotion(video)
				)
					return;
				preview.current = true;
				video.muted = true;
				void video.play().catch(stopPreview);
			}}
			onPointerLeave={(event) => {
				onPointerLeave?.(event);
				stopPreview();
			}}
		>
			{title && <strong>{title}</strong>}
			{unavailable ? (
				<p role="status">{text.unavailable}</p>
			) : (
				<>
					<div data-slot="video-stage" data-theme="dark" style={{ aspectRatio }}>
						<video
							key={plain ? "plain" : "cors"}
							ref={media}
							aria-label={name}
							src={typeof src === "string" ? src : undefined}
							poster={poster}
							crossOrigin={mediaCrossOrigin}
							preload="metadata"
							autoPlay={autoPlay}
							loop={loop}
							muted={silent || preview.current}
							playsInline={playsInline}
							onLoadedMetadata={(event) => metadataLoaded(event.currentTarget)}
							onCanPlay={(event) => flushPendingSeek(event.currentTarget)}
							onTimeUpdate={(event) => {
								if (!event.currentTarget.seeking && pendingSeek.current === null) {
									setPosition(event.currentTarget.currentTime);
								}
							}}
							onSeeked={(event) => {
								if (pendingSeek.current === null) setPosition(event.currentTarget.currentTime);
							}}
							onProgress={(event) => {
								const ranges = event.currentTarget.buffered;
								setBuffer(ranges.length ? ranges.end(ranges.length - 1) : 0);
								flushPendingSeek(event.currentTarget);
							}}
							onPlay={() => {
								if (!preview.current) {
									setPlaying(true);
									onPlay?.();
								}
							}}
							onPause={() => {
								setPlaying(false);
								if (playing) {
									onPause?.();
								}
							}}
							onEnded={() => {
								if (preview.current) {
									stopPreview();
									return;
								}
								setPlaying(false);
								onEnded?.();
							}}
							onErrorCapture={(event) => {
								const video = event.currentTarget;
								if (event.target === video) loadFailed();
								if (!(event.target instanceof HTMLTrackElement)) return;
								const index = Array.from(video.querySelectorAll("track")).indexOf(event.target);
								trackFailed(video, index);
							}}
						>
							{typeof src !== "string" &&
								src.map((item, index) => (
									<source
										key={item.src}
										src={item.src}
										type={item.type}
										// The video fires no error when every source fails. The last source does.
										onError={index === src.length - 1 ? loadFailed : undefined}
									/>
								))}
							{tracks.map((track) => (
								<track key={track.src} {...track} kind={track.kind ?? "captions"} />
							))}
						</video>
						<Button
							type="button"
							data-video-overlay=""
							aria-label={playing ? text.pause : text.play}
							onClick={toggle}
						>
							{!playing && (
								<span>
									<Icon name="play" />
								</span>
							)}
						</Button>
					</div>
					<div data-slot="video-controls" data-theme="dark">
						<div
							data-slot="video-rail"
							style={
								{
									"--played": `${duration ? (position / duration) * 100 : 0}%`,
									"--buffered": `${duration ? (buffer / duration) * 100 : 0}%`,
								} as CSSProperties
							}
						>
							<input
								type="range"
								aria-label={text.seek}
								min={0}
								max={duration}
								step="any"
								value={position}
								aria-valuemin={0}
								aria-valuemax={duration}
								aria-valuenow={position}
								aria-valuetext={clock}
								onChange={(event) => seek(event.currentTarget.valueAsNumber)}
							/>
						</div>
						{control(playing ? "pause" : "play", toggle)}
						<span dir="ltr">{clock}</span>
						{control(silent ? "unmute" : "mute", () => setSilent(!silent), silent)}
						<Button
							type="button"
							className="ts-motion-press"
							dir="ltr"
							aria-label={`${text.speed} ${rate}×`}
							onClick={cycle}
						>
							{rate}×
						</Button>
						{availableTracks.length > 0 && control("captions", captions, cc)}
						{pip && control("pip", picture)}
						{control(full ? "exit" : "fullscreen", fullscreen)}
					</div>
				</>
			)}
			{caption && <p>{caption}</p>}
		</section>
	);
}
