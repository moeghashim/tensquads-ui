"use client";

import { createChange, definePrimitive } from "@ui-sdk/core";
import { createParts, usePart, usePrimitive } from "@ui-sdk/react/primitive";
import { type ComponentProps, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { AgentSlug, AgentState, Locale } from "../../schemas/index.js";
import { Badge } from "../Badge/Badge.js";
import { Button } from "../Button/Button.js";
import { animateReorderedItems, measureOffsets, stopLayoutMotion } from "../internal/motion/layout.js";
import { RollingDigits } from "../internal/motion/RollingDigits.js";
import { useAutoHeight } from "../internal/motion/useAutoHeight.js";
import {
	SegmentedControl,
	SegmentedControlIndicator,
	SegmentedControlItem,
} from "../SegmentedControl/SegmentedControl.js";
import { Squadmate } from "../Squadmate/Squadmate.js";

export type LiveRunState = "running" | "needs" | "done" | "failed";
export type LiveRunsFilter = "all" | "mine" | "needs";

export type LiveRun = {
	id: string;
	agent: AgentSlug;
	title: string;
	meta?: string;
	reference?: string;
	state: LiveRunState;
	startedAt?: string | number;
	endedAt?: string | number;
	durationSeconds?: number;
	mine?: boolean;
};

export function filterRuns(runs: readonly LiveRun[], filter: LiveRunsFilter) {
	if (filter === "mine") return runs.filter((run) => run.mine);
	if (filter === "needs") return runs.filter((run) => run.state === "needs");
	return runs;
}

export type LiveRunsProps = Omit<ComponentProps<"section">, "title"> & {
	runs: readonly LiveRun[];
	now?: string | number;
	filter?: LiveRunsFilter;
	defaultFilter?: LiveRunsFilter;
	onFilterChange?: (filter: LiveRunsFilter) => void;
	onOpen?: (run: LiveRun) => void;
	disabled?: boolean;
	title?: string;
	locale?: Locale;
	emptyTitle?: string;
	emptyDescription?: string;
};

const SQUAD_STATE: Record<LiveRunState, AgentState> = {
	running: "running",
	needs: "escalated",
	done: "done",
	failed: "blocked",
};

function toMillis(value: string | number | undefined): number | null {
	if (value === undefined) return null;
	if (typeof value === "number") return Number.isFinite(value) ? value : null;
	const parsed = Date.parse(value);
	return Number.isNaN(parsed) ? null : parsed;
}

function formatNumber(n: number, locale: Locale): string {
	return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US").format(n);
}

function formatDuration(totalSeconds: number, locale: Locale): string {
	const safe = Math.max(0, Math.floor(totalSeconds));
	const mins = Math.floor(safe / 60);
	const secs = safe % 60;
	const zero = formatNumber(0, locale);
	const m = formatNumber(mins, locale);
	const s = secs < 10 ? `${zero}${formatNumber(secs, locale)}` : formatNumber(secs, locale);
	return `${m}:${s}`;
}

function elapsedSeconds(run: LiveRun, nowMs: number | null): number | null {
	const startMs = toMillis(run.startedAt);
	const endMs = toMillis(run.endedAt);
	if (run.state === "running" || run.state === "needs") {
		if (startMs !== null && nowMs !== null) return Math.max(0, Math.floor((nowMs - startMs) / 1000));
		return run.durationSeconds ?? null;
	}
	if (run.durationSeconds !== undefined) return run.durationSeconds;
	if (startMs !== null && endMs !== null) return Math.max(0, Math.floor((endMs - startMs) / 1000));
	return null;
}

const liveRuns = definePrimitive({
	name: "live-runs",
	options: { filter: "string", defaultFilter: "string", onFilterChange: "callback" },
	controlled: ["filter"],
	state: (options: Pick<LiveRunsProps, "filter" | "defaultFilter" | "onFilterChange">) => ({
		filter: options.filter ?? options.defaultFilter ?? "all",
	}),
	sync: (options) => (options.filter !== undefined ? { filter: options.filter } : {}),
	api: (context) => {
		const change = createChange(context);
		return {
			setFilter: (filter: string | null) => {
				if (filter !== "all" && filter !== "mine" && filter !== "needs") return false;
				return change("filter", filter, { reason: "item-press" });
			},
		};
	},
	slots: (slot) => ({ root: slot({ state: (state) => state }), list: slot({}) }),
	agent: { actions: ["setFilter"] },
});
const { List } = createParts(liveRuns, { list: "ul" });

export function LiveRuns({ filter, defaultFilter, onFilterChange, ...props }: LiveRunsProps) {
	const handle = usePrimitive(liveRuns, { filter, defaultFilter, onFilterChange: (next) => onFilterChange?.(next) });
	const {
		runs,
		now,
		onOpen,
		disabled = false,
		title,
		locale = "en",
		emptyTitle,
		emptyDescription,
		...elementProps
	} = props;
	return usePart(
		handle,
		"root",
		{},
		{
			...elementProps,
			"aria-label": elementProps["aria-label"] ?? title ?? (locale === "ar" ? "العمليات الحية" : "Live runs"),
			className: ["ts-live-runs", elementProps.className].filter(Boolean).join(" "),
			children: (state) => (
				<LiveRunsContent
					runs={runs}
					now={now}
					onOpen={onOpen}
					disabled={disabled}
					title={title}
					locale={locale}
					emptyTitle={emptyTitle}
					emptyDescription={emptyDescription}
					activeFilter={state.filter}
					onFilterChange={handle.api.setFilter}
				/>
			),
		},
		"section",
	);
}

function LiveRunsContent({
	runs,
	now,
	activeFilter,
	onFilterChange,
	onOpen,
	disabled = false,
	title,
	locale = "en",
	emptyTitle,
	emptyDescription,
}: Omit<LiveRunsProps, "filter" | "defaultFilter" | "onFilterChange"> & {
	activeFilter: LiveRunsFilter;
	onFilterChange: (filter: string | null) => boolean;
}) {
	const ar = locale === "ar";

	const { outerRef, innerRef } = useAutoHeight("smooth");
	const listRef = useRef<HTMLUListElement | null>(null);
	const previousOffsetsRef = useRef<ReadonlyMap<string, number>>(new Map());
	const previousOrderKeyRef = useRef<string>("");

	const [seenStates, setSeenStates] = useState<Map<string, LiveRunState>>(
		() => new Map(runs.map((run) => [run.id, run.state])),
	);
	const [enteringIds, setEnteringIds] = useState<Set<string>>(() => new Set());
	const [settledIds, setSettledIds] = useState<Set<string>>(() => new Set());
	const [announcement, setAnnouncement] = useState("");

	const copy = ar
		? {
				title: title ?? "العمليات الحية",
				runningCount: (n: number) => `${formatNumber(n, "ar")} قيد العمل`,
				noneRunning: "لا عمليات نشطة الآن",
				filterLabel: "تصفية العمليات",
				all: "الكل",
				mine: "عملياتي",
				needs: "بانتظارك",
				open: "فتح",
				needsYou: "بانتظارك",
				failed: "فشل",
				running: "قيد العمل",
				done: "تم",
				emptyTitle: emptyTitle ?? "لا توجد عمليات الآن",
				emptyDescription: emptyDescription ?? "عندما تبدأ بترا أو أحد أعضاء الفريق مهمة، ستظهر هنا بمؤقت مباشر.",
				newRunAnnouncement: (name: string) => `عملية جديدة: ${name}`,
				stateAnnouncement: (name: string, label: string) => `${name}: ${label}`,
			}
		: {
				title: title ?? "Live runs",
				runningCount: (n: number) => `${formatNumber(n, "en")} running`,
				noneRunning: "Quiet right now",
				filterLabel: "Filter runs",
				all: "All",
				mine: "Mine",
				needs: "Needs you",
				open: "Open",
				needsYou: "Needs you",
				failed: "Failed",
				running: "Running",
				done: "Done",
				emptyTitle: emptyTitle ?? "No runs right now",
				emptyDescription:
					emptyDescription ?? "When Petra or a squadmate starts a job, it appears here with a live timer.",
				newRunAnnouncement: (name: string) => `New run: ${name}`,
				stateAnnouncement: (name: string, label: string) => `${name}: ${label}`,
			};

	const sortedRuns = useMemo(() => {
		const indexed = runs.map((run, index) => ({
			run,
			index,
			startMs: toMillis(run.startedAt),
		}));
		indexed.sort((a, b) => {
			if (a.startMs !== null && b.startMs !== null && a.startMs !== b.startMs) {
				return b.startMs - a.startMs;
			}
			if (a.startMs === null && b.startMs !== null) return 1;
			if (a.startMs !== null && b.startMs === null) return -1;
			return a.index - b.index;
		});
		return indexed.map(({ run }) => run);
	}, [runs]);

	const counts = useMemo(
		() => ({
			all: sortedRuns.length,
			mine: sortedRuns.filter((run) => Boolean(run.mine)).length,
			needs: sortedRuns.filter((run) => run.state === "needs").length,
			running: sortedRuns.filter((run) => run.state === "running").length,
		}),
		[sortedRuns],
	);

	const visibleRuns = useMemo(() => filterRuns(sortedRuns, activeFilter), [activeFilter, sortedRuns]);

	const stateLabels: Record<LiveRunState, string> = {
		running: copy.running,
		needs: copy.needsYou,
		done: copy.done,
		failed: copy.failed,
	};

	const runsSignature = sortedRuns.map((run) => `${run.id}:${run.state}`).join("|");
	const prevSignatureRef = useRef(runsSignature);

	useEffect(() => {
		if (prevSignatureRef.current === runsSignature) return;
		prevSignatureRef.current = runsSignature;

		const nextSeen = new Map<string, LiveRunState>();
		const added = new Set<string>();
		const newlySettled = new Set<string>();
		const messages: string[] = [];

		for (const run of sortedRuns) {
			nextSeen.set(run.id, run.state);
			const prev = seenStates.get(run.id);
			if (prev === undefined) {
				added.add(run.id);
				messages.push(copy.newRunAnnouncement(run.title));
			} else if (prev !== run.state) {
				if (run.state === "done") newlySettled.add(run.id);
				messages.push(copy.stateAnnouncement(run.title, stateLabels[run.state]));
			}
		}

		setSeenStates(nextSeen);
		if (added.size) setEnteringIds(added);
		if (newlySettled.size) {
			setSettledIds((current) => new Set([...current, ...newlySettled]));
		}
		if (messages.length) {
			setAnnouncement(messages.join(". "));
		}
	}, [runsSignature]);

	const orderKey = visibleRuns.map((run) => run.id).join("|");

	useLayoutEffect(() => {
		const list = listRef.current;
		if (!list) {
			previousOffsetsRef.current = new Map();
			previousOrderKeyRef.current = orderKey;
			return;
		}
		if (previousOrderKeyRef.current && previousOrderKeyRef.current !== orderKey) {
			animateReorderedItems(list, previousOffsetsRef.current);
		}
		previousOffsetsRef.current = measureOffsets(list);
		previousOrderKeyRef.current = orderKey;
	}, [orderKey]);

	useEffect(() => {
		const list = listRef.current;
		return () => {
			if (list) stopLayoutMotion(list);
		};
	}, []);

	const nowMs = toMillis(now);

	return (
		<>
			<div className="ts-live-runs__head" data-slot="live-runs-header">
				<div className="ts-live-runs__title-group">
					<span className="ts-live-runs__icon" aria-hidden="true">
						<svg
							viewBox="0 0 24 24"
							width="16"
							height="16"
							fill="none"
							stroke="currentColor"
							strokeWidth="1.8"
							strokeLinecap="round"
							strokeLinejoin="round"
							aria-hidden="true"
						>
							<path d="M3 12h4l2.5-6 4 12 2.5-6H21" />
						</svg>
					</span>
					<div className="ts-live-runs__copy">
						<h3 className="ts-live-runs__heading">{copy.title}</h3>
						<p className="ts-live-runs__subtitle">
							{counts.running > 0 ? copy.runningCount(counts.running) : copy.noneRunning}
						</p>
					</div>
				</div>
			</div>

			<div className="ts-live-runs__filters" data-slot="live-runs-filters">
				<SegmentedControl aria-label={copy.filterLabel} value={activeFilter} onValueChange={onFilterChange}>
					<SegmentedControlIndicator />
					<SegmentedControlItem value="all">
						{copy.all}
						<span className="ts-live-runs__filter-count">{formatNumber(counts.all, locale)}</span>
					</SegmentedControlItem>
					<SegmentedControlItem value="mine">
						{copy.mine}
						<span className="ts-live-runs__filter-count">{formatNumber(counts.mine, locale)}</span>
					</SegmentedControlItem>
					<SegmentedControlItem value="needs">
						{copy.needs}
						<span className="ts-live-runs__filter-count">{formatNumber(counts.needs, locale)}</span>
					</SegmentedControlItem>
				</SegmentedControl>
			</div>

			<div ref={outerRef}>
				<div ref={innerRef}>
					{visibleRuns.length === 0 ? (
						<div className="ts-live-runs__empty" data-slot="live-runs-empty">
							<strong>{copy.emptyTitle}</strong>
							<span>{copy.emptyDescription}</span>
						</div>
					) : (
						<List className="ts-live-runs__list" ref={listRef}>
							{visibleRuns.map((run) => {
								const seconds = elapsedSeconds(run, nowMs);
								const timerText = seconds !== null ? formatDuration(seconds, locale) : null;
								const justEntered = enteringIds.has(run.id);
								const justSettled = settledIds.has(run.id);

								return (
									<li
										key={run.id}
										className="ts-live-runs__row"
										data-slot="live-runs-item"
										data-state={run.state}
										data-ts-layout-key={run.id}
										data-ts-entering={justEntered ? "" : undefined}
									>
										<span className="ts-live-runs__avatar">
											<Squadmate
												agent={run.agent}
												state={SQUAD_STATE[run.state]}
												size={30}
												locale={locale}
											/>
										</span>
										<div className="ts-live-runs__main">
											<p className="ts-live-runs__row-title">{run.title}</p>
											{(run.meta || run.reference) && (
												<div className="ts-live-runs__meta">
													{run.meta && <span>{run.meta}</span>}
													{run.reference && (
														<bdi dir="ltr" className="ts-live-runs__ref">
															{run.reference}
														</bdi>
													)}
												</div>
											)}
										</div>
										<div className="ts-live-runs__end">
											{run.state === "running" && (
												<>
													{timerText && (
														<span className="ts-live-runs__timer">
															<bdi dir="ltr">
																<RollingDigits value={timerText} live="off" />
															</bdi>
														</span>
													)}
													<span className="ts-live-runs__spinner ts-motion-loading" aria-hidden="true" />
													<span className="ts-motion-sr-text">{copy.running}</span>
												</>
											)}
											{run.state === "needs" && (
												<>
													<Badge tone="warning">{copy.needsYou}</Badge>
													<Button
														variant="solid"
														size="sm"
														disabled={disabled}
														focusableWhenDisabled
														aria-label={`${copy.open}: ${run.title}`}
														onClick={() => {
															if (disabled) return;
															onOpen?.(run);
														}}
													>
														{copy.open}
													</Button>
												</>
											)}
											{run.state === "done" && (
												<>
													{timerText && (
														<span className="ts-live-runs__timer">
															<bdi dir="ltr">{timerText}</bdi>
														</span>
													)}
													<span
														className="ts-live-runs__check ts-motion-mark"
														data-ts-play={justSettled ? "" : undefined}
														aria-hidden="true"
													>
														<svg
															viewBox="0 0 24 24"
															fill="none"
															stroke="currentColor"
															strokeWidth="2.1"
															strokeLinecap="round"
															strokeLinejoin="round"
															aria-hidden="true"
														>
															<path data-ts-stroke="" pathLength={1} d="M5 12.5 9.5 17 19 7.5" />
														</svg>
													</span>
													<span className="ts-motion-sr-text">{copy.done}</span>
												</>
											)}
											{run.state === "failed" && (
												<>
													<Badge tone="danger">{copy.failed}</Badge>
													<span className="ts-live-runs__fail-mark" aria-hidden="true">
														<svg
															viewBox="0 0 24 24"
															fill="none"
															stroke="currentColor"
															strokeWidth="1.9"
															strokeLinecap="round"
															aria-hidden="true"
														>
															<path d="M7 7l10 10M17 7 7 17" />
														</svg>
													</span>
												</>
											)}
										</div>
									</li>
								);
							})}
						</List>
					)}
				</div>
			</div>
			<div className="ts-motion-sr-text" role="status" aria-live="polite" aria-atomic="true">
				{announcement}
			</div>
		</>
	);
}
