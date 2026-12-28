"use client";

import {
	type ComponentProps,
	type CSSProperties,
	type HTMLAttributes,
	type KeyboardEvent,
	type PointerEvent,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import type { Locale } from "../../schemas/index.js";
import { isolateCurrency } from "../internal/currency.js";
import { useRevealOnce } from "../internal/motion/useRevealOnce.js";
import { lineChartTicks } from "./axis.js";

export type LineChartSeries = { key: string; label: string; values: readonly (number | null)[] };
export type LineChartProps = Omit<ComponentProps<"div">, "children"> & {
	labels: readonly string[];
	series: readonly LineChartSeries[];
	highlight?: number | string | null;
	label?: string;
	locale?: Locale;
	formatValue?: (value: number) => string;
};

const COPY = {
	en: {
		chart: "Chart",
		empty: "No data yet",
		missing: "No data",
		first: "first",
		last: "last",
		lowest: "lowest",
		highest: "highest",
		comma: ", ",
	},
	ar: {
		chart: "رسم بياني",
		empty: "لا توجد بيانات بعد",
		missing: "لا توجد بيانات",
		first: "الأول",
		last: "الأخير",
		lowest: "الأدنى",
		highest: "الأعلى",
		comma: "، ",
	},
} as const;

/** The plot is drawn in a square of this size and stretched to its box. */
const SIZE = 1000;
/** The least space between two time labels, in pixels. */
const LABEL_GAP = 8;

// Bundlers replace `process.env.NODE_ENV`; a consumer need not have the types of Node.
declare const process: { env: { NODE_ENV?: string } };

let warnedSeries = false;

function warnThirdSeries() {
	if (warnedSeries) return;
	try {
		// A page without a bundler has no `process`.
		if (process.env.NODE_ENV === "production") return;
	} catch {
		return;
	}
	warnedSeries = true;
	console.warn("LineChart draws at most two series. The others are not drawn.");
}

const isValue = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);

const round = (value: number) => Math.round(value * 100) / 100;

/** The runs of values with no gap, as [index, value] pairs. */
function runs(values: readonly (number | null)[], count: number) {
	const found: [number, number][][] = [];
	let open = false;
	for (let index = 0; index < Math.min(values.length, count); index++) {
		const value = values[index];
		if (!isValue(value)) open = false;
		else {
			if (!open) found.push([]);
			found.at(-1)!.push([index, value]);
			open = true;
		}
	}
	return found;
}

function isRTL(element: Element) {
	const direction = getComputedStyle(element).direction || element.closest("[dir]")?.getAttribute("dir");
	return direction === "rtl";
}

type TimeLayout = {
	rtl: boolean;
	step: number;
	width: number;
	labelWidth: number;
	startRoom: number;
	endRoom: number;
};

/** Where a time label starts, from the inline start of the plot. It stays inside the chart. */
function labelStart(index: number, count: number, layout: TimeLayout) {
	const center = (count > 1 ? index / (count - 1) : 0.5) * layout.width;
	const end = layout.width + layout.endRoom - layout.labelWidth;
	return Math.max(-layout.startRoom, Math.min(end, center - layout.labelWidth / 2));
}

/** A long time axis shows about seven labels, also where more would fit. */
const leastStep = (count: number) => (count > 14 ? Math.ceil((count - 1) / 6) : 1);

function fits(count: number, layout: TimeLayout) {
	for (let index = layout.step; index < count; index += layout.step) {
		const before = labelStart(index - layout.step, count, layout) + layout.labelWidth;
		if (labelStart(index, count, layout) - before < LABEL_GAP) return false;
	}
	return true;
}

function useTimeLayout(labels: readonly string[]) {
	const plotRef = useRef<HTMLDivElement>(null);
	const measureRef = useRef<HTMLDivElement>(null);
	const [layout, setLayout] = useState<TimeLayout | null>(null);
	const count = labels.length;
	// Only the longest texts are measured, so a long axis adds no element for each point.
	const longest = useMemo(() => [...new Set(labels)].sort((a, b) => b.length - a.length).slice(0, 8), [labels]);
	useLayoutEffect(() => {
		const plot = plotRef.current;
		const measure = measureRef.current;
		if (!plot || !measure) return;
		let cancelled = false;
		const update = () => {
			const width = plot.offsetWidth;
			if (cancelled || width <= 0) return;
			const measured = Math.max(0, ...Array.from(measure.children, (element) => element.clientWidth)) + 1;
			const chartWidth = plot.parentElement!.clientWidth;
			const left = plot.offsetLeft;
			const right = chartWidth - left - width;
			const rtl = isRTL(plot);
			const next: TimeLayout = {
				rtl,
				step: leastStep(count),
				width,
				labelWidth: Math.min(measured, chartWidth),
				startRoom: rtl ? right : left,
				endRoom: rtl ? left : right,
			};
			while (next.step < count && !fits(count, next)) next.step++;
			setLayout((previous) =>
				previous &&
				previous.rtl === next.rtl &&
				previous.step === next.step &&
				previous.width === next.width &&
				previous.labelWidth === next.labelWidth &&
				previous.startRoom === next.startRoom &&
				previous.endRoom === next.endRoom
					? previous
					: next,
			);
		};
		const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
		observer?.observe(plot);
		// Inherited direction can change without resizing the plot.
		const directionObserver = new MutationObserver(update);
		for (let node: HTMLElement | null = plot; node; node = node.parentElement) {
			directionObserver.observe(node, { attributeFilter: ["dir", "class", "style"] });
		}
		update();
		void document.fonts?.ready.then(update);
		return () => {
			cancelled = true;
			observer?.disconnect();
			directionObserver.disconnect();
		};
	}, [count, longest]);
	return { plotRef, measureRef, longest, layout };
}

export function LineChart({
	labels,
	series,
	highlight,
	label,
	locale = "en",
	formatValue,
	className,
	...props
}: LineChartProps) {
	const copy = COPY[locale];
	const chartLabel = label ?? copy.chart;
	if (series.length > 2) warnThirdSeries();
	const drawn = series.slice(0, 2);
	const count = labels.length;
	const format =
		formatValue ??
		(locale === "ar" ? new Intl.NumberFormat("ar-EG-u-nu-arab", { maximumFractionDigits: 20 }).format : String);
	const valueAt = (item: LineChartSeries, index: number) => {
		const value = item.values[index];
		return isValue(value) ? value : null;
	};
	const all = drawn.flatMap((item) => item.values.slice(0, count).filter(isValue));
	const ticks = lineChartTicks(all);
	const bottom = ticks[0] ?? 0;
	const top = ticks.at(-1) ?? 1;
	const scale = Number.isFinite(top - bottom) ? 1 : 2;
	const span = top / scale - bottom / scale;
	/** Places as fractions of the plot, from its inline start and its top. */
	const x = (index: number) => (count > 1 ? index / (count - 1) : 0.5);
	const y = (value: number) => 1 - (value / scale - bottom / scale) / span;
	const point = (index: number, value: number) => `${round(x(index) * SIZE)} ${round(y(value) * SIZE)}`;
	const percent = (fraction: number) => `${round(fraction * 100)}%`;
	const place = (index: number, value: number): CSSProperties => ({
		insetInlineStart: percent(x(index)),
		insetBlockStart: percent(y(value)),
	});

	const paths = drawn.map((item, order) => {
		const found = runs(item.values, count);
		const lines = found.filter((run) => run.length > 1);
		const base = round(y(0) * SIZE);
		return {
			line: lines.map((run) => `M${run.map(([index, value]) => point(index, value)).join("L")}`).join(""),
			dots: found
				.filter((run) => run.length === 1)
				.map(([only]) => `M${point(...only!)}h0`)
				.join(""),
			// Only the period in question has a fill, and only on an axis that starts at zero or below.
			area:
				order === 0 && bottom <= 0
					? lines
							.map(
								(run) =>
									`M${round(x(run[0]![0]) * SIZE)} ${base}L${run.map(([index, value]) => point(index, value)).join("L")}L${round(x(run.at(-1)![0]) * SIZE)} ${base}Z`,
							)
							.join("")
					: "",
		};
	});

	const highlighted =
		typeof highlight === "number"
			? Number.isInteger(highlight) && highlight >= 0 && highlight < count
				? highlight
				: -1
			: typeof highlight === "string"
				? labels.indexOf(highlight)
				: -1;

	let lastWithData = -1;
	for (const item of drawn) {
		for (let index = Math.min(item.values.length, count) - 1; index > lastWithData; index--) {
			if (isValue(item.values[index])) lastWithData = index;
		}
	}

	const summary = drawn
		.map((item) => {
			const found = runs(item.values, count).flat();
			if (found.length === 0) return `${item.label}: ${copy.missing}`;
			let low = found[0]!;
			let high = found[0]!;
			for (const entry of found) {
				if (entry[1] < low[1]) low = entry;
				if (entry[1] > high[1]) high = entry;
			}
			const say = (word: string, [index, value]: [number, number]) => `${word} ${format(value)} (${labels[index]})`;
			return `${item.label}: ${[say(copy.first, found[0]!), say(copy.last, found.at(-1)!), say(copy.lowest, low), say(copy.highest, high)].join(copy.comma)}`;
		})
		.join(". ");

	const interactive = all.length > 0;
	const [cursor, setCursor] = useState<number | null>(null);
	const [shown, setShown] = useState(false);
	const active = Math.max(
		0,
		Math.min(count - 1, cursor ?? (highlighted >= 0 ? highlighted : Math.max(0, lastWithData))),
	);
	const open = shown && interactive;
	const boxRef = useRef<HTMLSpanElement>(null);
	const { plotRef, measureRef, longest, layout } = useTimeLayout(labels);
	const { ref: revealRef, pending, visible } = useRevealOnce<HTMLSpanElement>();

	useLayoutEffect(() => {
		const box = boxRef.current;
		const plot = plotRef.current;
		if (!open || !box || !plot) return;
		const width = plot.clientWidth;
		const at = (count > 1 ? active / (count - 1) : 0.5) * width;
		const gap = 12;
		let start = at - gap - box.offsetWidth;
		if (start < 0) start = at + gap;
		box.style.insetInlineStart = `${Math.max(0, Math.min(width - box.offsetWidth, start))}px`;
	});

	// A tap leaves no pointer over the plot, so the next press elsewhere closes the box.
	useEffect(() => {
		if (!open) return;
		const close = (event: Event) => {
			if (!plotRef.current?.contains(event.target as Node)) setShown(false);
		};
		document.addEventListener("pointerdown", close);
		return () => document.removeEventListener("pointerdown", close);
	}, [open, plotRef]);

	const follow = (event: PointerEvent<HTMLDivElement>) => {
		const box = event.currentTarget.getBoundingClientRect();
		if (!interactive || box.width <= 0) return;
		const rtl = isRTL(event.currentTarget);
		const fraction = (rtl ? box.right - event.clientX : event.clientX - box.left) / box.width;
		setCursor(Math.max(0, Math.min(count - 1, Math.round(fraction * (count - 1)))));
		setShown(true);
	};
	const keyboardFocus = (element: Element) => {
		try {
			return element.matches(":focus-visible");
		} catch {
			return true;
		}
	};
	const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		if (event.key === "Escape") {
			setShown(false);
			return;
		}
		const forward = isRTL(event.currentTarget) ? -1 : 1;
		const page = Math.max(1, Math.round(count / 10));
		const next = {
			ArrowRight: active + forward,
			ArrowLeft: active - forward,
			ArrowUp: active + 1,
			ArrowDown: active - 1,
			PageUp: active + page,
			PageDown: active - page,
			Home: 0,
			End: count - 1,
		}[event.key];
		if (next === undefined) return;
		event.preventDefault();
		setCursor(Math.max(0, Math.min(count - 1, next)));
		setShown(true);
	};

	const readout = (index: number) =>
		drawn.map((item) => {
			const value = valueAt(item, index);
			return { key: item.key, name: item.label, value, text: value === null ? copy.missing : format(value) };
		});
	const valueText = `${labels[active] ?? ""}: ${readout(active)
		.map(({ name, text }) => `${name} ${text}`)
		.join(copy.comma)}`;

	// With no value there is nothing to read, so the plot is not a control.
	const slider: HTMLAttributes<HTMLDivElement> = interactive
		? {
				role: "slider",
				tabIndex: 0,
				"aria-label": chartLabel,
				"aria-valuemin": 0,
				"aria-valuemax": count - 1,
				"aria-valuenow": active,
				"aria-valuetext": valueText,
				onKeyDown,
				// A press focuses the plot too, and it has opened the box already.
				onFocus: (event) => {
					if (keyboardFocus(event.currentTarget)) setShown(true);
				},
				onBlur: () => setShown(false),
				onPointerDown: follow,
				onPointerMove: follow,
				onPointerCancel: () => setShown(false),
				onPointerLeave: (event) => {
					if (event.pointerType !== "touch" && !keyboardFocus(event.currentTarget)) setShown(false);
				},
			}
		: {};

	const step = layout?.step ?? Math.max(1, count);
	const times: number[] = [];
	for (let index = 0; index < count; index += step) times.push(index);

	const dot = (index: number, order: number, value: number, kind: "mark" | "cursor") => (
		<span
			key={`${kind}-${order}`}
			className="ts-line-chart__dot"
			data-series={order}
			data-kind={kind}
			style={place(index, value)}
		/>
	);

	return (
		<div {...props} className={["ts-line-chart", className].filter(Boolean).join(" ")} data-slot="line-chart">
			<p className="ts-visually-hidden">
				{chartLabel}: {interactive ? summary : copy.empty}
			</p>
			<div className="ts-line-chart__grid">
				<div className="ts-line-chart__axis" aria-hidden="true">
					{ticks.map((tick) => (
						<span key={tick} style={{ insetBlockStart: percent(y(tick)) }}>
							{isolateCurrency(format(tick))}
						</span>
					))}
				</div>
				<div ref={plotRef} className="ts-line-chart__plot" data-open={open ? "" : undefined} {...slider}>
					{(ticks.length ? ticks : [0]).map((tick) => (
						<span
							key={tick}
							className="ts-line-chart__rule"
							data-zero={tick === 0 ? "" : undefined}
							style={{ insetBlockStart: percent(ticks.length ? y(tick) : 1) }}
							aria-hidden="true"
						/>
					))}
					<span
						ref={revealRef}
						dir={layout ? (layout.rtl ? "rtl" : "ltr") : undefined}
						className="ts-line-chart__lines ts-motion-reveal"
						data-ts-pending={pending ? "" : undefined}
						data-ts-play={visible ? "" : undefined}
						aria-hidden="true"
					>
						<svg viewBox={`0 0 ${SIZE} ${SIZE}`} preserveAspectRatio="none" focusable="false" aria-hidden="true">
							{paths[0]?.area && <path className="ts-line-chart__area" d={paths[0].area} />}
							{paths
								.map((path, order) => (
									// The period in question is painted last, on top.
									<g key={order} data-series={order}>
										{path.line && <path className="ts-line-chart__line" d={path.line} />}
										{path.dots && <path className="ts-line-chart__points" d={path.dots} />}
									</g>
								))
								.reverse()}
						</svg>
					</span>
					{!interactive && <span className="ts-line-chart__empty">{copy.empty}</span>}
					{highlighted >= 0 &&
						drawn.map((item, order) => {
							const value = valueAt(item, highlighted);
							return value === null ? null : dot(highlighted, order, value, "mark");
						})}
					{open && (
						<>
							<span
								className="ts-line-chart__cursor"
								style={{ insetInlineStart: percent(x(active)) }}
								aria-hidden="true"
							/>
							{readout(active).map(({ value }, order) =>
								value === null ? null : dot(active, order, value, "cursor"),
							)}
							<span ref={boxRef} className="ts-line-chart__box" aria-hidden="true">
								<span className="ts-line-chart__box-label">{labels[active]}</span>
								{readout(active).map(({ name, value, text }, order) => (
									<span className="ts-line-chart__box-row" key={order}>
										<span className="ts-line-chart__swatch" data-series={order} />
										<span className="ts-line-chart__box-name">{name}</span>
										<span className="ts-line-chart__box-value" data-missing={value === null ? "" : undefined}>
											{isolateCurrency(text)}
										</span>
									</span>
								))}
							</span>
						</>
					)}
				</div>
				<div className="ts-line-chart__times" aria-hidden="true">
					{times.map((index) => (
						<span
							key={index}
							data-placed={layout ? "" : undefined}
							style={
								layout
									? {
											insetInlineStart: `${labelStart(index, count, layout)}px`,
											inlineSize: `${layout.labelWidth}px`,
										}
									: undefined
							}
						>
							{labels[index]}
						</span>
					))}
				</div>
			</div>
			{drawn.length > 1 && (
				<ul className="ts-line-chart__legend">
					{drawn.map((item, order) => (
						<li key={order}>
							<span className="ts-line-chart__swatch" data-series={order} aria-hidden="true" />
							{item.label}
						</li>
					))}
				</ul>
			)}
			<div ref={measureRef} className="ts-line-chart__measure" aria-hidden="true">
				{longest.map((text) => (
					<span key={text}>{text}</span>
				))}
			</div>
		</div>
	);
}
