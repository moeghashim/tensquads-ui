"use client";

import { definePrimitive } from "@ui-sdk/core";
import { createParts } from "@ui-sdk/react/primitive";
import { type ComponentProps, type CSSProperties, Fragment, useLayoutEffect, useRef, useState } from "react";
import { ICON_PATHS } from "../../icons/icons.js";
import type { Locale } from "../../schemas/index.js";
import { formatRollingValue } from "../internal/motion/format.js";
import { RollingDigits } from "../internal/motion/RollingDigits.js";

export type SearchActivitySourceState = "queued" | "reading" | "done";
export type SearchActivityState = "searching" | "done";

export type SearchActivitySource = {
	id: string;
	label: string;
	state: SearchActivitySourceState;
};

export type SearchActivityFinding = { id: string; label: string };

export type SearchActivityLabels = {
	sourceCount: (count: string, n: number) => string;
	query: string;
	sourceList: string;
	findings: string;
	queued: string;
	reading: string;
	sourceDone: string;
	searching: string;
	done: string;
	found: (label: string) => string;
};

export type SearchActivityProps = Omit<ComponentProps<"div">, "children"> & {
	state: SearchActivityState;
	query?: string;
	sources: readonly SearchActivitySource[];
	sourceCount?: number;
	status?: string;
	findings?: readonly SearchActivityFinding[];
	locale?: Locale;
	labels?: Partial<SearchActivityLabels>;
};

const arabicPlural = new Intl.PluralRules("ar");

const DEFAULT_LABELS: Record<Locale, SearchActivityLabels> = {
	en: {
		sourceCount: (count, n) => `${count} ${n === 1 ? "source" : "sources"}`,
		query: "Search",
		sourceList: "Sources",
		findings: "Found so far",
		queued: "Waiting",
		reading: "Reading",
		sourceDone: "Done",
		searching: "Searching",
		done: "Search done",
		found: (label) => `Found: ${label}`,
	},
	ar: {
		sourceCount: (count, n) => {
			const rule = arabicPlural.select(n);
			if (rule === "one") return "مصدر واحد";
			if (rule === "two") return "مصدران";
			if (rule === "few") return `${count} مصادر`;
			return `${count} ${rule === "many" ? "مصدرًا" : "مصدر"}`;
		},
		query: "البحث",
		sourceList: "المصادر",
		findings: "ما وجدناه حتى الآن",
		queued: "في الانتظار",
		reading: "قيد القراءة",
		sourceDone: "تم",
		searching: "جارٍ البحث",
		done: "اكتمل البحث",
		found: (label) => `تم العثور على: ${label}`,
	},
};

// Places in the comp's 320 by 148 field; the hub sits at 160, 74 (comp/mock.mjs PILLS and FAR).
const FIELD = { width: 320, height: 148, hubX: 160, hubY: 74, ringReach: 175 } as const;
const PLACES: readonly (readonly [number, number])[] = [
	[46, 30],
	[118, 20],
	[40, 84],
	[84, 126],
	[272, 30],
	[204, 20],
	[280, 86],
	[232, 126],
];
const DOTS: readonly (readonly [number, number])[] = [
	[102, 60],
	[222, 58],
	[160, 128],
	[16, 54],
	[306, 56],
	[134, 104],
	[190, 106],
	[150, 22],
	[18, 120],
	[302, 124],
];

const percent = (value: number, total: number) => `${((value / total) * 100).toFixed(3)}%`;

function joinAnnouncement(parts: readonly string[], locale: Locale) {
	return parts.join(locale === "ar" ? "، " : ". ");
}

type SearchActivityPrimitiveOptions = {
	state: SearchActivityState;
	sources: readonly SearchActivitySource[];
	findings: readonly SearchActivityFinding[];
	locale: Locale;
	labels: SearchActivityLabels;
};

const searchActivityPrimitive = definePrimitive({
	name: "search-activity",
	options: {
		state: "string",
		sources: "value",
		findings: "value",
		locale: "string",
		labels: "value",
	},
	state: (options: SearchActivityPrimitiveOptions) => ({
		activityState: options.state,
		reading: options.sources.some((source) => source.state === "reading"),
		announcement: "",
		announcementKey: "",
	}),
	sync: (options) => ({
		activityState: options.state,
		reading: options.sources.some((source) => source.state === "reading"),
	}),
	api: (context) => {
		let known = new Set(context.options().findings.map((finding) => finding.id));
		let previousState = context.options().state;

		context.onOptions((options) => {
			const added = options.findings.filter((finding) => !known.has(finding.id));
			const parts = added.map((finding) => options.labels.found(finding.label));
			const removed = options.findings.length < known.size;
			known = new Set(options.findings.map((finding) => finding.id));
			const finished = previousState !== "done" && options.state === "done";
			const restarted = previousState === "done" && options.state !== "done";
			previousState = options.state;
			if (finished) parts.push(options.labels.done);
			if (parts.length > 0) {
				context.store.set({
					announcement: joinAnnouncement(parts, options.locale),
					announcementKey: JSON.stringify(added.map((finding) => finding.id)),
				});
			} else if (restarted || removed) {
				context.store.set({ announcement: "", announcementKey: "" });
			}
		});

		return {};
	},
	slots: (slot) => ({
		root: slot({
			attrs: (state) => ({
				"data-state": state.activityState,
				"data-reading": state.reading && state.activityState === "searching" ? "" : undefined,
			}),
		}),
		live: slot<object, { announcement: string; announcementKey: string }>({
			role: "status",
			attrs: () => ({
				"aria-live": "polite",
				"aria-atomic": "true",
			}),
			state: (state) => ({ announcement: state.announcement, announcementKey: state.announcementKey }),
		}),
	}),
});

const { Root: SearchActivityRoot, Live: SearchActivityLive } = createParts(searchActivityPrimitive, {
	root: "div",
	live: "div",
});

type MotionMemory = {
	states: ReadonlyMap<string, SearchActivitySourceState>;
	from: ReadonlyMap<string, SearchActivitySourceState>;
	findings: ReadonlySet<string>;
	fresh: ReadonlySet<string>;
	query: string | undefined;
	queryRun: number;
	status: string;
	statusRun: number;
};

function rememberFirst(
	sources: readonly SearchActivitySource[],
	findings: readonly SearchActivityFinding[],
	query: string | undefined,
	status: string,
): MotionMemory {
	return {
		states: new Map(sources.map((source) => [source.id, source.state])),
		from: new Map(),
		findings: new Set(findings.map((finding) => finding.id)),
		fresh: new Set(),
		query,
		queryRun: 0,
		status,
		statusRun: 0,
	};
}

// Animations play only for changes seen after mount, so streamed or remounted values never replay.
function advance(
	memory: MotionMemory,
	sources: readonly SearchActivitySource[],
	findings: readonly SearchActivityFinding[],
	query: string | undefined,
	status: string,
): MotionMemory {
	let changed = false;
	const states = new Map<string, SearchActivitySourceState>();
	const from = new Map<string, SearchActivitySourceState>();
	for (const source of sources) {
		states.set(source.id, source.state);
		const previous = memory.states.get(source.id);
		if (previous === undefined) {
			changed = true;
		} else if (previous !== source.state) {
			if (source.state !== "queued") from.set(source.id, previous);
			changed = true;
		} else {
			const played = memory.from.get(source.id);
			if (played !== undefined) from.set(source.id, played);
		}
	}
	if (states.size !== memory.states.size) changed = true;

	const fresh = new Set<string>();
	for (const finding of findings) {
		if (!memory.findings.has(finding.id)) {
			fresh.add(finding.id);
			changed = true;
		} else if (memory.fresh.has(finding.id)) fresh.add(finding.id);
	}
	if (findings.length !== memory.findings.size) changed = true;

	let { queryRun, statusRun } = memory;
	if (query !== memory.query) {
		changed = true;
		queryRun = query ? queryRun + 1 : 0;
	}
	if (status !== memory.status) {
		changed = true;
		statusRun += 1;
	}

	if (!changed) return memory;
	return {
		states,
		from,
		findings: new Set(findings.map((finding) => finding.id)),
		fresh,
		query,
		queryRun,
		status,
		statusRun,
	};
}

function useMotionMemory(
	sources: readonly SearchActivitySource[],
	findings: readonly SearchActivityFinding[],
	query: string | undefined,
	status: string,
) {
	const [memory, setMemory] = useState(() => rememberFirst(sources, findings, query, status));
	const next = advance(memory, sources, findings, query, status);
	if (next !== memory) setMemory(next);
	return next;
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? () => undefined : useLayoutEffect;

function CheckIcon() {
	return (
		<svg
			viewBox="0 0 16 16"
			fill="none"
			stroke="currentColor"
			strokeWidth="2.2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
			focusable="false"
		>
			<path d={ICON_PATHS.check} pathLength={1} />
		</svg>
	);
}

function SearchIcon() {
	return (
		<svg
			className="ts-search-activity__icon"
			viewBox="0 0 16 16"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.75"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
			focusable="false"
		>
			<path d={ICON_PATHS.search} />
		</svg>
	);
}

function QueryText({ query, run }: { query: string; run: number }) {
	const ref = useRef<HTMLSpanElement>(null);
	useIsomorphicLayoutEffect(() => {
		const element = ref.current;
		if (!element || run === 0) return;
		// The caret starts at the inline start of the text and runs to its end as the text is uncovered.
		const sign = getComputedStyle(element).direction === "rtl" ? 1 : -1;
		element.parentElement?.style.setProperty("--search-activity-caret-from", `${sign * element.offsetWidth}px`);
	}, [run]);
	return (
		<span
			ref={ref}
			className="ts-search-activity__query-text"
			data-slot="search-activity-query"
			data-typing={run > 0 ? "" : undefined}
			style={{ "--search-activity-letters": Math.max(1, Array.from(query).length) } as CSSProperties}
		>
			{query}
		</span>
	);
}

function SourceCount({ count, locale, labels }: { count: number; locale: Locale; labels: SearchActivityLabels }) {
	const formatted = formatRollingValue(count, locale);
	const text = labels.sourceCount(formatted, count);
	const at = text.indexOf(formatted);
	return (
		<span className="ts-search-activity__count" data-slot="search-activity-count">
			<span className="ts-motion-sr-text">{text}</span>
			<span className="ts-search-activity__count-visual" aria-hidden="true">
				{at < 0 ? (
					text
				) : (
					<>
						{text.slice(0, at)}
						<RollingDigits value={formatted} live="off" />
						{text.slice(at + formatted.length)}
					</>
				)}
			</span>
		</span>
	);
}

function byId<T extends { id: string }>(items: readonly T[]) {
	return Array.from(new Map(items.map((item) => [item.id, item])).values());
}

export function SearchActivity({
	state,
	query,
	sources: sourceItems,
	sourceCount,
	status,
	findings: findingItems = [],
	locale = "en",
	labels: labelOverrides,
	className,
	...props
}: SearchActivityProps) {
	const sources = byId(sourceItems);
	const findings = byId(findingItems);
	const labels: SearchActivityLabels = { ...DEFAULT_LABELS[locale], ...labelOverrides };
	const statusText = status ?? (state === "done" ? labels.done : labels.searching);
	const drawn = PLACES.flatMap(([x, y], index) => {
		const source = sources[index];
		return source ? [{ ...source, x: percent(x, FIELD.width), y: percent(y, FIELD.height) }] : [];
	});
	const memory = useMotionMemory(drawn, findings, query, statusText);
	const packetOrders = (source: SearchActivitySource) =>
		state === "searching" && source.state === "reading" ? ["first", "second"] : [];
	const count = sourceCount ?? sources.filter((source) => source.state === "done").length;
	const stateWord = { queued: labels.queued, reading: labels.reading, done: labels.sourceDone };
	const hubX = percent(FIELD.hubX, FIELD.width);
	const hubY = percent(FIELD.hubY, FIELD.height);

	return (
		<SearchActivityRoot
			{...props}
			state={state}
			sources={drawn}
			findings={findings}
			locale={locale}
			labels={labels}
			className={["ts-search-activity", className].filter(Boolean).join(" ")}
		>
			<div className="ts-search-activity__sheet" data-slot="search-activity-sheet">
				<p className="ts-search-activity__search" data-slot="search-activity-search">
					<SearchIcon />
					<span className="ts-search-activity__query">
						{query ? (
							<Fragment key={memory.queryRun}>
								<span className="ts-motion-sr-text">{`${labels.query}: `}</span>
								<QueryText query={query} run={memory.queryRun} />
								{memory.queryRun > 0 ? (
									<span
										className="ts-search-activity__caret"
										aria-hidden="true"
										style={
											{ "--search-activity-letters": Math.max(1, Array.from(query).length) } as CSSProperties
										}
									/>
								) : null}
							</Fragment>
						) : null}
					</span>
					<SourceCount count={count} locale={locale} labels={labels} />
				</p>

				<div className="ts-search-activity__field" data-slot="search-activity-field" aria-hidden="true">
					<div className="ts-search-activity__stage">
						<svg className="ts-search-activity__lines" aria-hidden="true" focusable="false">
							{drawn.map((source) => {
								const from = memory.from.get(source.id);
								return (
									<g key={source.id} data-state={source.state}>
										<line
											className="ts-search-activity__line"
											data-state={source.state}
											data-from={from}
											x1={hubX}
											y1={hubY}
											x2={source.x}
											y2={source.y}
											pathLength={1}
										/>
									</g>
								);
							})}
						</svg>
						{memory.queryRun > 0 ? (
							<span key={memory.queryRun} className="ts-search-activity__ring" data-play="" />
						) : null}
						{DOTS.map(([x, y]) => {
							const distance = Math.hypot(x - FIELD.hubX, y - FIELD.hubY) / FIELD.ringReach;
							return (
								<span
									key={`${memory.queryRun}-${x}-${y}`}
									className="ts-search-activity__dot"
									data-play={memory.queryRun > 0 ? "" : undefined}
									style={
										{
											"--search-activity-x": percent(x, FIELD.width),
											"--search-activity-y": percent(y, FIELD.height),
											"--search-activity-reach": distance.toFixed(3),
										} as CSSProperties
									}
								/>
							);
						})}
						{drawn.flatMap((source) =>
							packetOrders(source).map((order) => (
								<span
									key={`${source.id}-${order}`}
									className="ts-search-activity__packet"
									data-order={order}
									style={{ "--search-activity-x": source.x, "--search-activity-y": source.y } as CSSProperties}
								/>
							)),
						)}
						{drawn.flatMap((source) =>
							packetOrders(source).map((order) => (
								<span key={`${source.id}-${order}`} className="ts-search-activity__beat" data-order={order} />
							)),
						)}
						<span className="ts-search-activity__hub" data-slot="search-activity-hub">
							<SearchIcon />
						</span>
						{drawn.map((source, index) => {
							const from = memory.from.get(source.id);
							return (
								<span
									key={source.id}
									className="ts-search-activity__pill"
									data-slot="search-activity-pill"
									data-place={index}
									style={{ "--search-activity-x": source.x, "--search-activity-y": source.y } as CSSProperties}
									data-state={source.state}
									data-from={from}
								>
									<span className="ts-search-activity__mark">
										<span className="ts-search-activity__pulse" />
										<CheckIcon />
									</span>
									<span className="ts-search-activity__pill-label">{source.label}</span>
								</span>
							);
						})}
					</div>
				</div>

				<p className="ts-search-activity__status" data-slot="search-activity-status">
					<span className="ts-search-activity__live-dot" aria-hidden="true" />
					<span
						key={memory.statusRun}
						className="ts-search-activity__status-text"
						data-play={memory.statusRun > 0 ? "" : undefined}
					>
						{statusText}
					</span>
				</p>
			</div>

			<ul className="ts-search-activity__sources" data-slot="search-activity-sources" aria-label={labels.sourceList}>
				{sources.map((source) => (
					<li key={source.id} data-slot="search-activity-source" data-state={source.state}>
						{`${source.label}: ${stateWord[source.state]}`}
					</li>
				))}
			</ul>

			<div className="ts-search-activity__findings" data-slot="search-activity-findings">
				<p className="ts-search-activity__findings-label">{labels.findings}</p>
				{findings.length > 0 ? (
					<ul className="ts-search-activity__chips" aria-label={labels.findings}>
						{findings.map((finding) => (
							<li
								key={finding.id}
								className="ts-search-activity__chip"
								data-slot="search-activity-finding"
								data-play={memory.fresh.has(finding.id) ? "" : undefined}
							>
								<CheckIcon />
								{finding.label}
							</li>
						))}
					</ul>
				) : (
					<div className="ts-search-activity__chips" />
				)}
			</div>

			<SearchActivityLive className="ts-search-activity__live">
				{({ announcement, announcementKey }) =>
					announcement ? <span key={announcementKey}>{announcement}</span> : null
				}
			</SearchActivityLive>
		</SearchActivityRoot>
	);
}
