"use client";

import {
	Progress as UiProgress,
	ProgressIndicator as UiProgressIndicator,
	ProgressTrack as UiProgressTrack,
} from "@ui-sdk/react/progress";
import {
	Component,
	type ComponentPropsWithoutRef,
	createRef,
	type ReactNode,
	useEffect,
	useId,
	useRef,
	useState,
} from "react";
import type { Locale } from "../../schemas/index.js";
import { Badge } from "../Badge/Badge.js";
import { Button } from "../Button/Button.js";
import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "../Dialog/Dialog.js";
import { animateLayoutChanges, measureLayout, stopLayoutMotion } from "../internal/motion/layout.js";
import { prefersReducedMotion } from "../internal/motion/spring.js";
import {
	SegmentedControl,
	SegmentedControlIndicator,
	SegmentedControlItem,
} from "../SegmentedControl/SegmentedControl.js";
import { VideoPlayer, type VideoSource } from "../VideoPlayer/VideoPlayer.js";
import { isSafeMediaUrl } from "../VideoPlayer/VideoPlayer.openui.schema.js";

export type GenerationJobType = "image" | "video" | "audio";
export type GenerationJobStatus = "queued" | "running" | "done" | "failed";
export type GenerationFilter = "all" | GenerationJobType;

export type GenerationJob = {
	id: string;
	type: GenerationJobType;
	prompt: string;
	status: GenerationJobStatus;
	position?: number;
	progress?: number;
	eta?: number | string;
	src?: string;
	videoSrc?: string | readonly VideoSource[];
	seconds?: number;
	error?: string;
	meta?: string;
};

export function filterJobs(jobs: readonly GenerationJob[], filter: GenerationFilter) {
	return filter === "all" ? jobs : jobs.filter((job) => job.type === filter);
}

export type GenerationQueueLabels = {
	title: string;
	filterLabel: string;
	all: string;
	images: string;
	video: string;
	audio: string;
	typeImage: string;
	typeVideo: string;
	typeAudio: string;
	ready: string;
	failed: string;
	failedDefault: string;
	queued: string;
	cancel: string;
	retry: string;
	open: string;
	emptyTitle: string;
	emptyBody: string;
};

export type GenerationQueueProps = Omit<ComponentPropsWithoutRef<"div">, "title"> & {
	jobs: readonly GenerationJob[];
	title?: string;
	filter?: GenerationFilter;
	defaultFilter?: GenerationFilter;
	onFilterChange?: (filter: GenerationFilter) => void;
	onCancel?: (job: GenerationJob) => void;
	onRetry?: (job: GenerationJob) => void;
	onOpen?: (job: GenerationJob) => void;
	locale?: Locale;
	disabled?: boolean;
	labels?: Partial<GenerationQueueLabels>;
};

const WAVE_HEIGHTS = [26, 52, 78, 44, 92, 66, 38, 84, 58, 42, 74, 34] as const;

const DEFAULTS: Record<Locale, GenerationQueueLabels> = {
	en: {
		title: "Generation queue",
		filterLabel: "Filter by media type",
		all: "All",
		images: "Images",
		video: "Video",
		audio: "Audio",
		typeImage: "Image",
		typeVideo: "Video",
		typeAudio: "Audio",
		ready: "Ready",
		failed: "Failed",
		failedDefault: "Generation failed",
		queued: "Queued",
		cancel: "Cancel",
		retry: "Retry",
		open: "Open",
		emptyTitle: "No generations yet",
		emptyBody: "New image, video and audio jobs will appear here.",
	},
	ar: {
		title: "طابور التوليد",
		filterLabel: "تصفية حسب نوع الوسائط",
		all: "الكل",
		images: "صور",
		video: "فيديو",
		audio: "صوت",
		typeImage: "صورة",
		typeVideo: "فيديو",
		typeAudio: "صوت",
		ready: "جاهز",
		failed: "فشل",
		failedDefault: "فشل التوليد",
		queued: "في الانتظار",
		cancel: "إلغاء",
		retry: "إعادة المحاولة",
		open: "فتح",
		emptyTitle: "لا توجد عمليات توليد بعد",
		emptyBody: "ستظهر عمليات توليد الصور والفيديو والصوت الجديدة هنا.",
	},
};

function formatNumber(value: number, locale: Locale): string {
	return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US").format(value);
}

function formatPercent(value: number, locale: Locale): string {
	const clamped = Math.max(0, Math.min(100, Math.round(value)));
	return locale === "ar" ? `${formatNumber(clamped, "ar")}٪` : `${formatNumber(clamped, "en")}%`;
}

function formatDuration(seconds: number, locale: Locale): string {
	const total = Math.max(0, Math.round(seconds));
	const mins = Math.floor(total / 60);
	const secs = total % 60;
	const m = formatNumber(mins, locale);
	const s = secs < 10 ? `${formatNumber(0, locale)}${formatNumber(secs, locale)}` : formatNumber(secs, locale);
	return `${m}:${s}`;
}

function formatEta(eta: number | string, locale: Locale): string {
	if (typeof eta === "string") return eta;
	const secs = Math.max(0, Math.round(eta));
	return locale === "ar" ? `متبقي ${formatNumber(secs, "ar")} ث` : `${formatNumber(secs, "en")}s left`;
}

function formatPosition(position: number, locale: Locale): string {
	return locale === "ar"
		? `في الانتظار #${formatNumber(position, "ar")}`
		: `#${formatNumber(position, "en")} in queue`;
}

function formatGenerating(count: number, locale: Locale): string {
	return locale === "ar" ? `${formatNumber(count, "ar")} قيد التوليد` : `${formatNumber(count, "en")} generating`;
}

function formatLiveSummary(running: number, queued: number, failed: number, locale: Locale): string {
	if (running === 0 && queued === 0 && failed === 0) {
		return locale === "ar" ? "لا توجد عمليات توليد نشطة" : "No active generations";
	}
	if (locale === "ar") {
		return `${formatNumber(running, "ar")} قيد التوليد، ${formatNumber(queued, "ar")} في الانتظار، ${formatNumber(failed, "ar")} فشل`;
	}
	return `${formatNumber(running, "en")} generating, ${formatNumber(queued, "en")} queued, ${formatNumber(failed, "en")} failed`;
}

function MediaIcon({ type }: { type: GenerationJobType }) {
	if (type === "image") {
		return (
			<svg
				viewBox="0 0 24 24"
				width="14"
				height="14"
				fill="none"
				stroke="currentColor"
				strokeWidth="1.7"
				strokeLinecap="round"
				strokeLinejoin="round"
				aria-hidden="true"
			>
				<rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
				<circle cx="9" cy="10" r="1.5" />
				<path d="m20.5 16-4.5-4.5-5 5-2.5-2.5L3.5 19" />
			</svg>
		);
	}
	if (type === "video") {
		return (
			<svg
				viewBox="0 0 24 24"
				width="14"
				height="14"
				fill="none"
				stroke="currentColor"
				strokeWidth="1.7"
				strokeLinecap="round"
				strokeLinejoin="round"
				aria-hidden="true"
			>
				<rect x="3.5" y="5.5" width="13" height="13" rx="2" />
				<path d="m16.5 10 4-2.5v9l-4-2.5" />
			</svg>
		);
	}
	return (
		<svg
			viewBox="0 0 24 24"
			width="14"
			height="14"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.8"
			strokeLinecap="round"
			aria-hidden="true"
		>
			<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4" />
		</svg>
	);
}

function PlayIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			width="14"
			height="14"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.9"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="M8 6.5v11l9-5.5-9-5.5Z" />
		</svg>
	);
}

function ClockIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			width="14"
			height="14"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.8"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<circle cx="12" cy="12" r="8.5" />
			<path d="M12 7.5V12l3 2" />
		</svg>
	);
}

function RetryIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			width="14"
			height="14"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.8"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="M4 12a8 8 0 1 1 2.3 5.6" />
			<path d="M4 7v5h5" />
		</svg>
	);
}

type TileProps = {
	job: GenerationJob;
	locale: Locale;
	labels: GenerationQueueLabels;
	disabled: boolean;
	resolvedFromRunning: boolean;
	onCancel?: (job: GenerationJob) => void;
	onRetry?: (job: GenerationJob) => void;
	onOpen?: (job: GenerationJob) => void;
};

function playableSource({ type, status, videoSrc }: GenerationJob) {
	if (type !== "video" || status !== "done" || !videoSrc) return;
	if (typeof videoSrc === "string") return isSafeMediaUrl(videoSrc) ? videoSrc : undefined;
	return videoSrc.length && videoSrc.every((source) => isSafeMediaUrl(source.src)) ? videoSrc : undefined;
}

function GenerationTile({ job, locale, labels, disabled, resolvedFromRunning, onCancel, onRetry, onOpen }: TileProps) {
	const titleId = useId();
	const videoSrc = playableSource(job);
	const preview = useRef<HTMLVideoElement>(null);
	function stopPreview() {
		const video = preview.current;
		if (!video || video.hidden) return;
		video.hidden = true;
		video.pause();
		video.currentTime = 0;
	}
	const openButton = (
		<Button
			size="sm"
			variant="soft"
			aria-describedby={titleId}
			disabled={disabled}
			onClick={() => {
				stopPreview();
				onOpen?.(job);
			}}
		>
			{labels.open}
		</Button>
	);
	const typeLabel =
		job.type === "image" ? labels.typeImage : job.type === "video" ? labels.typeVideo : labels.typeAudio;
	const tagText =
		job.seconds !== undefined && (job.type === "video" || job.type === "audio") ? (
			<bdi dir="ltr">{formatDuration(job.seconds, locale)}</bdi>
		) : (
			<span>{typeLabel}</span>
		);

	const progressValue = job.progress !== undefined ? Math.max(0, Math.min(100, job.progress)) : null;
	const filledFrames = progressValue !== null ? Math.round((progressValue / 100) * 4) : 2;
	const litBars =
		job.status === "done" ? 7 : progressValue !== null ? Math.round((progressValue / 100) * WAVE_HEIGHTS.length) : 6;
	const isVisualMedia = job.type === "image" || job.type === "video";
	const isMediaResolve = isVisualMedia && (job.status === "running" || job.status === "done");

	return (
		<article
			className="ts-generation-queue__tile"
			data-slot="generation-queue-tile"
			data-ts-layout-key={job.id}
			data-type={job.type}
			data-state={job.status}
			aria-labelledby={titleId}
			onPointerEnter={(event) => {
				const video = preview.current;
				if (!video || disabled || event.pointerType === "touch" || prefersReducedMotion(video)) return;
				video.hidden = false;
				video.muted = true;
				void video.play().catch(() => {
					if (video.paused) video.hidden = true;
				});
			}}
			onPointerLeave={stopPreview}
			onPointerCancel={stopPreview}
		>
			<div
				className={["ts-generation-queue__media", isMediaResolve && "ts-motion-resolve"].filter(Boolean).join(" ")}
				data-slot="generation-queue-media"
				data-state={job.status}
				data-ts-resolving={isVisualMedia && job.status === "running" ? "" : undefined}
				data-ts-resolved={isVisualMedia && job.status === "done" && resolvedFromRunning ? "" : undefined}
			>
				<span className="ts-generation-queue__tag" data-slot="generation-queue-tag">
					<span className="ts-motion-swap ts-motion-swap--icon" aria-hidden="true">
						<span data-ts-off={job.status === "failed" ? undefined : ""}>
							<RetryIcon />
						</span>
						<span data-ts-off={job.status === "failed" ? "" : undefined}>
							<MediaIcon type={job.type} />
						</span>
					</span>
					{tagText}
				</span>

				{job.status === "done" && job.type === "image" && (
					<div className="ts-generation-queue__art ts-generation-queue__art--photo" data-ts-content="">
						{job.src ? (
							<img className="ts-generation-queue__img" src={job.src} alt={job.prompt} />
						) : (
							<div className="ts-generation-queue__shape" aria-hidden="true">
								<MediaIcon type="image" />
							</div>
						)}
					</div>
				)}

				{job.status === "done" && job.type === "video" && (
					<>
						<div className="ts-generation-queue__art ts-generation-queue__art--photo" data-ts-content="">
							{job.src ? (
								<img className="ts-generation-queue__img" src={job.src} alt={job.prompt} />
							) : (
								<div className="ts-generation-queue__shape" aria-hidden="true">
									<PlayIcon />
								</div>
							)}
							{videoSrc && (
								<video
									key={JSON.stringify(videoSrc)}
									ref={preview}
									className="ts-generation-queue__preview"
									hidden
									muted
									playsInline
									loop
									preload="none"
									inert
									src={typeof videoSrc === "string" ? videoSrc : undefined}
								>
									{typeof videoSrc !== "string" &&
										videoSrc.map((source) => <source key={source.src} src={source.src} type={source.type} />)}
								</video>
							)}
						</div>
						<div className="ts-generation-queue__playhead" aria-hidden="true">
							<PlayIcon />
							<span className="ts-generation-queue__playhead-track">
								<span className="ts-generation-queue__playhead-fill" />
							</span>
							{job.seconds !== undefined && <bdi dir="ltr">{formatDuration(job.seconds, locale)}</bdi>}
						</div>
					</>
				)}

				{job.status === "done" && job.type === "audio" && (
					<div className="ts-generation-queue__audio-done">
						<div className="ts-generation-queue__wave ts-generation-queue__wave--done" aria-hidden="true">
							{WAVE_HEIGHTS.map((height, index) => (
								<i
									key={height}
									data-on={index < litBars ? "true" : "false"}
									style={{ blockSize: `${height}%` }}
								/>
							))}
						</div>
					</div>
				)}

				{job.status === "running" && job.type === "image" && (
					<div className="ts-generation-queue__art ts-generation-queue__art--blur" data-ts-skeleton="">
						<span className="ts-generation-queue__spinner ts-motion-loading" aria-hidden="true" />
					</div>
				)}

				{job.status === "running" && job.type === "video" && (
					<div className="ts-generation-queue__filmstrip" data-ts-skeleton="" aria-hidden="true">
						{[0, 1, 2, 3].map((frame) => (
							<span key={frame} data-filled={frame < filledFrames ? "true" : "false"} />
						))}
					</div>
				)}

				{job.status === "running" && job.type === "audio" && (
					<div className="ts-generation-queue__wave" aria-hidden="true">
						{WAVE_HEIGHTS.map((height, index) => (
							<i key={height} data-on={index < litBars ? "true" : "false"} style={{ blockSize: `${height}%` }} />
						))}
					</div>
				)}

				{job.status === "queued" && (
					<span className="ts-generation-queue__queue-pill">
						<ClockIcon />
						<span>{job.position !== undefined ? formatPosition(job.position, locale) : labels.queued}</span>
					</span>
				)}

				{job.status === "failed" && (
					<div className="ts-generation-queue__fail-center">
						<span>{job.error ?? labels.failedDefault}</span>
						<Button
							size="sm"
							variant="outline"
							aria-describedby={titleId}
							disabled={disabled}
							onClick={() => onRetry?.(job)}
						>
							<RetryIcon />
							<span>{labels.retry}</span>
						</Button>
					</div>
				)}
			</div>

			<div className="ts-generation-queue__body" data-slot="generation-queue-body">
				<p id={titleId} className="ts-generation-queue__title">
					{job.prompt}
				</p>

				{job.status === "running" && (
					<div className="ts-generation-queue__prog">
						<UiProgress className="ts-generation-queue__progress" value={progressValue} aria-label={job.prompt}>
							<UiProgressTrack className="ts-generation-queue__progress-track">
								<UiProgressIndicator className="ts-generation-queue__progress-fill" />
							</UiProgressTrack>
						</UiProgress>
						<div className="ts-generation-queue__sub">
							<span className="ts-generation-queue__metrics">
								{progressValue !== null && <span>{formatPercent(progressValue, locale)}</span>}
								{job.eta !== undefined && <span>{formatEta(job.eta, locale)}</span>}
							</span>
							<Button
								size="sm"
								variant="ghost"
								aria-describedby={titleId}
								disabled={disabled}
								onClick={() => onCancel?.(job)}
							>
								{labels.cancel}
							</Button>
						</div>
					</div>
				)}

				{job.status === "queued" && (
					<div className="ts-generation-queue__sub">
						<span className="ts-generation-queue__meta-group">
							{job.meta && (
								<bdi dir="ltr" className="ts-generation-queue__mono">
									{job.meta}
								</bdi>
							)}
							{!job.meta && (
								<span>{job.position !== undefined ? formatPosition(job.position, locale) : labels.queued}</span>
							)}
						</span>
						<Button
							size="sm"
							variant="ghost"
							aria-describedby={titleId}
							disabled={disabled}
							onClick={() => onCancel?.(job)}
						>
							{labels.cancel}
						</Button>
					</div>
				)}

				{job.status === "done" && (
					<div className="ts-generation-queue__sub">
						<span className="ts-generation-queue__meta-group">
							{job.meta && (
								<bdi dir="ltr" className="ts-generation-queue__mono">
									{job.meta}
								</bdi>
							)}
							<Badge tone="success">{labels.ready}</Badge>
						</span>
						{videoSrc && !onOpen ? (
							<Dialog>
								<DialogTrigger render={openButton} />
								<DialogBackdrop />
								<DialogContent>
									<DialogTitle>{job.prompt}</DialogTitle>
									<VideoPlayer
										src={videoSrc}
										poster={job.src && isSafeMediaUrl(job.src) ? job.src : undefined}
										title={job.prompt}
										locale={locale}
									/>
									<DialogClose render={<Button variant="outline" />}>
										{locale === "ar" ? "إغلاق" : "Close"}
									</DialogClose>
								</DialogContent>
							</Dialog>
						) : (
							(job.type === "image" || videoSrc) && openButton
						)}
					</div>
				)}

				{job.status === "failed" && (
					<div className="ts-generation-queue__sub">
						<span className="ts-generation-queue__meta-group">
							{job.meta && (
								<bdi dir="ltr" className="ts-generation-queue__mono">
									{job.meta}
								</bdi>
							)}
						</span>
						<Badge tone="danger">{labels.failed}</Badge>
					</div>
				)}
			</div>
		</article>
	);
}

type GridProps = { children: ReactNode };
type GridSnapshot = ReturnType<typeof measureLayout>;

class GenerationGrid extends Component<GridProps, Record<string, never>, GridSnapshot> {
	private gridRef = createRef<HTMLDivElement>();

	getSnapshotBeforeUpdate() {
		return measureLayout(this.gridRef.current!);
	}

	componentDidUpdate(_previousProps: GridProps, _previousState: Record<string, never>, first: GridSnapshot) {
		animateLayoutChanges(this.gridRef.current!, first);
	}

	componentWillUnmount() {
		stopLayoutMotion(this.gridRef.current!);
	}

	render() {
		return (
			<div ref={this.gridRef} className="ts-generation-queue__grid" data-slot="generation-queue-grid">
				{this.props.children}
			</div>
		);
	}
}

export function GenerationQueue(props: GenerationQueueProps) {
	return <GenerationQueueContent {...props} />;
}

export function GenerationQueueContent({
	lockedJobIds,
	jobs,
	title,
	filter,
	defaultFilter = "all",
	onFilterChange,
	onCancel,
	onRetry,
	onOpen,
	locale = "en",
	disabled = false,
	labels: labelOverrides,
	className,
	...props
}: GenerationQueueProps & { lockedJobIds?: ReadonlySet<string> }) {
	const headingId = useId();
	const [localFilter, setLocalFilter] = useState<GenerationFilter>(defaultFilter);
	const activeFilter = filter ?? localFilter;
	const labels = { ...DEFAULTS[locale], ...labelOverrides };
	const resolvedTitle = title ?? labels.title;

	const previousStatusesRef = useRef<Map<string, GenerationJobStatus>>(new Map());
	const resolvedIdsRef = useRef<Set<string>>(new Set());

	for (const job of jobs) {
		const previous = previousStatusesRef.current.get(job.id);
		if (previous === "running" && job.status === "done") {
			resolvedIdsRef.current.add(job.id);
		} else if (job.status !== "done") {
			resolvedIdsRef.current.delete(job.id);
		}
	}

	useEffect(() => {
		const nextMap = new Map<string, GenerationJobStatus>();
		for (const job of jobs) nextMap.set(job.id, job.status);
		previousStatusesRef.current = nextMap;
	}, [jobs]);

	const counts = {
		all: jobs.length,
		image: 0,
		video: 0,
		audio: 0,
	};
	let runningCount = 0;
	let queuedCount = 0;
	let failedCount = 0;

	for (const job of jobs) {
		counts[job.type] += 1;
		if (job.status === "running") runningCount += 1;
		else if (job.status === "queued") queuedCount += 1;
		else if (job.status === "failed") failedCount += 1;
	}

	const visibleJobs = filterJobs(jobs, activeFilter);
	const liveSummary = formatLiveSummary(runningCount, queuedCount, failedCount, locale);

	const filterOptions: readonly { value: GenerationFilter; label: string; count: number }[] = [
		{ value: "all", label: labels.all, count: counts.all },
		{ value: "image", label: labels.images, count: counts.image },
		{ value: "video", label: labels.video, count: counts.video },
		{ value: "audio", label: labels.audio, count: counts.audio },
	];

	return (
		<div
			{...props}
			data-slot="generation-queue"
			className={["ts-generation-queue", className].filter(Boolean).join(" ")}
		>
			<div className="ts-generation-queue__head" data-slot="generation-queue-header">
				<div className="ts-generation-queue__copy">
					<h3 id={headingId} className="ts-generation-queue__heading">
						{resolvedTitle}
					</h3>
					<p className="ts-generation-queue__subtitle">{formatGenerating(runningCount, locale)}</p>
				</div>

				<SegmentedControl
					className="ts-generation-queue__filters"
					aria-label={labels.filterLabel}
					value={activeFilter}
					onValueChange={(next) => {
						if (next === "all" || next === "image" || next === "video" || next === "audio") {
							if (filter === undefined) setLocalFilter(next);
							onFilterChange?.(next);
						}
					}}
				>
					<SegmentedControlIndicator />
					{filterOptions.map((option) => (
						<SegmentedControlItem
							key={option.value}
							value={option.value}
							className="ts-generation-queue__filter-item"
						>
							<span>{option.label}</span>
							<span className="ts-generation-queue__filter-count">{formatNumber(option.count, locale)}</span>
						</SegmentedControlItem>
					))}
				</SegmentedControl>
			</div>

			<div
				role="status"
				aria-live="polite"
				aria-atomic="true"
				className="ts-generation-queue__sr-only"
				data-slot="generation-queue-live"
			>
				{liveSummary}
			</div>

			{visibleJobs.length > 0 ? (
				<GenerationGrid>
					{visibleJobs.map((job) => (
						<GenerationTile
							key={job.id}
							job={job}
							locale={locale}
							labels={labels}
							disabled={disabled || Boolean(lockedJobIds?.has(job.id))}
							resolvedFromRunning={resolvedIdsRef.current.has(job.id)}
							onCancel={onCancel}
							onRetry={onRetry}
							onOpen={onOpen}
						/>
					))}
				</GenerationGrid>
			) : (
				<div className="ts-generation-queue__empty" data-slot="generation-queue-empty">
					<strong>{labels.emptyTitle}</strong>
					<span>{labels.emptyBody}</span>
				</div>
			)}
		</div>
	);
}
