"use client";

import { type CSSProperties, type KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "../../schemas/index.js";
import { isolateCurrency } from "../internal/currency.js";
import { useRevealOnce } from "../internal/motion/useRevealOnce.js";
import { Tooltip, TooltipContent, TooltipTrigger } from "../Tooltip/Tooltip.js";

export type BarChartSegment = { key: string; value: number };
export type BarChartPoint = { label: string; value?: number; segments?: BarChartSegment[] };
export type BarChartKey = { key: string; label: string; tone: "muted" | "subtle" | "strong" | "success" | "danger" };
export type BarChartProps = {
	points: BarChartPoint[];
	keys?: BarChartKey[];
	highlight?: [number, number] | null;
	label?: string;
	locale?: Locale;
	formatValue?: (value: number) => string;
};

function niceAxisMaximum(value: number) {
	if (value <= 0) return 1;
	// The smallest "round" maximum at or above the data whose half is also whole, so the
	// three grid lines (0, half, max) read as whole numbers and bars fill most of the plot.
	const magnitude = 10 ** Math.floor(Math.log10(value));
	for (const m of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) {
		const candidate = Math.round(m * magnitude * 1e6) / 1e6;
		if (candidate >= value && Number.isInteger(candidate / 2)) return candidate;
	}
	return 10 * magnitude;
}

function compactDateLabel(label: string) {
	const match = label.match(/^(?:([\p{L}.]+) (\p{Nd}{1,2})|(\p{Nd}{1,2}) ([\p{L}.]+))$/u);
	return match ? { day: match[2] ?? match[3]!, month: match[1] ?? match[4]! } : null;
}

export type TickLayoutInput = {
	count: number;
	availableWidth: number;
	gap: number;
	paddingInline: number;
	fullLabelWidth: number;
	compactLabelWidth: number;
	canCompact: boolean;
};

export type TickLayout = {
	compact: boolean;
	minPlotWidth: number | null;
};

export function resolveTickLayout({
	count,
	availableWidth,
	gap,
	paddingInline,
	fullLabelWidth,
	compactLabelWidth,
	canCompact,
}: TickLayoutInput): TickLayout {
	if (count <= 0 || availableWidth <= 0) return { compact: false, minPlotWidth: null };
	const requiredWidth = (labelWidth: number) =>
		Math.ceil(count * labelWidth + gap * Math.max(0, count - 1) + paddingInline);
	const fullRequired = requiredWidth(fullLabelWidth);
	if (fullRequired <= availableWidth) return { compact: false, minPlotWidth: null };
	if (canCompact) {
		const compactRequired = requiredWidth(compactLabelWidth);
		return {
			compact: true,
			minPlotWidth: compactRequired > availableWidth ? compactRequired : null,
		};
	}
	return {
		compact: false,
		minPlotWidth: fullRequired > availableWidth ? fullRequired : null,
	};
}

function useTickLayout(points: BarChartPoint[]) {
	const scrollRef = useRef<HTMLElement>(null);
	const ticksRef = useRef<HTMLDivElement>(null);
	const measureRef = useRef<HTMLDivElement>(null);
	const dates = useMemo(() => points.map((point) => compactDateLabel(point.label)), [points]);
	const [layout, setLayout] = useState<TickLayout>({ compact: false, minPlotWidth: null });
	const requestedLayout = useRef(layout);
	// The plot starts at the newest point and stays there until the reader scrolls away.
	const atNewest = useRef(true);
	useEffect(() => {
		const scroll = scrollRef.current;
		const canvas = scroll?.firstElementChild;
		if (!scroll || !canvas || typeof ResizeObserver === "undefined") return;
		let placed = 0;
		const onScroll = () => {
			const hidden = scroll.scrollWidth - scroll.clientWidth;
			if (Math.abs(scroll.scrollLeft) >= hidden - 1) atNewest.current = true;
			else if (scroll.scrollLeft !== placed) atNewest.current = false;
		};
		const observer = new ResizeObserver(() => {
			if (!atNewest.current) return;
			// scrollLeft moves only the plot, never the page. It counts down from 0 in right-to-left.
			const hidden = scroll.scrollWidth - scroll.clientWidth;
			scroll.scrollLeft = getComputedStyle(scroll).direction === "rtl" ? -hidden : hidden;
			placed = scroll.scrollLeft;
		});
		observer.observe(scroll);
		observer.observe(canvas);
		scroll.addEventListener("scroll", onScroll, { passive: true });
		return () => {
			observer.disconnect();
			scroll.removeEventListener("scroll", onScroll);
		};
	}, []);
	useEffect(() => {
		const scroll = scrollRef.current;
		const ticks = ticksRef.current;
		const measure = measureRef.current;
		if (!scroll || !ticks || !measure || typeof ResizeObserver === "undefined") return;
		let cancelled = false;
		const update = () => {
			if (cancelled || !points.length) return;
			const style = getComputedStyle(ticks);
			const gap = Number.parseFloat(style.columnGap) || 0;
			const paddingInline =
				(Number.parseFloat(style.paddingInlineStart) || 0) + (Number.parseFloat(style.paddingInlineEnd) || 0);
			const availableWidth = scroll.clientWidth || scroll.getBoundingClientRect().width;
			if (availableWidth <= 0) return;
			const widest = (selector: string) =>
				Math.max(
					0,
					...Array.from(measure.querySelectorAll(selector), (element) => element.getBoundingClientRect().width),
				);
			const next = resolveTickLayout({
				count: points.length,
				availableWidth,
				gap,
				paddingInline,
				fullLabelWidth: widest("[data-full]"),
				compactLabelWidth: widest("[data-compact]"),
				canCompact: dates.every(Boolean),
			});
			// A streamed reply can remeasure on every character, before a queued layout update commits.
			const previous = requestedLayout.current;
			if (previous.compact === next.compact && previous.minPlotWidth === next.minPlotWidth) return;
			requestedLayout.current = next;
			setLayout(next);
		};
		const observer = new ResizeObserver(update);
		observer.observe(scroll);
		update();
		void document.fonts?.ready.then(update);
		return () => {
			cancelled = true;
			observer.disconnect();
		};
	}, [points, dates]);
	return { scrollRef, ticksRef, measureRef, dates, ...layout };
}

export function BarChart({ points, keys = [], highlight, label, locale = "en", formatValue }: BarChartProps) {
	const { scrollRef, ticksRef, measureRef, dates, compact, minPlotWidth } = useTickLayout(points);
	const [active, setActive] = useState(0);
	const activeIndex = Math.min(active, Math.max(0, points.length - 1));
	const refs = useRef<Array<HTMLButtonElement | null>>([]);
	const { ref: revealRef, pending, visible } = useRevealOnce<HTMLDivElement>();
	const chartLabel = label ?? (locale === "ar" ? "رسم بياني" : "Chart");
	const dataMax = Math.max(
		1,
		...points.map((point) => point.value ?? point.segments?.reduce((sum, part) => sum + part.value, 0) ?? 0),
	);
	const integerData = points.every((point) =>
		point.value !== undefined
			? Number.isInteger(point.value)
			: (point.segments?.every((part) => Number.isInteger(part.value)) ?? true),
	);
	const max = integerData ? niceAxisMaximum(dataMax) : dataMax;
	const format =
		formatValue ??
		(locale === "ar" ? new Intl.NumberFormat("ar-EG-u-nu-arab", { maximumFractionDigits: 20 }).format : String);
	const summary = points
		.map(
			({ label: pointLabel, value, segments }) =>
				`${pointLabel}: ${format(value ?? segments?.reduce((sum, part) => sum + part.value, 0) ?? 0)}`,
		)
		.join(", ");
	const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
		const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
		if (step) {
			event.preventDefault();
			const direction = getComputedStyle(event.currentTarget).direction;
			const next = Math.max(0, Math.min(points.length - 1, index + (direction === "rtl" ? -step : step)));
			setActive(next);
			refs.current[next]?.focus();
		}
	};
	return (
		<div className="ts-bar-chart" data-slot="bar-chart">
			<p className="ts-visually-hidden">
				{chartLabel}: {summary}
			</p>
			<div className="ts-bar-chart__viewport">
				<div className="ts-bar-chart__axis" aria-hidden="true">
					{[0, 1, 2].map((line) => (
						<div className="ts-bar-chart__gridline" key={line} style={{ gridRow: line + 1 }}>
							<span>{isolateCurrency(format((max * (2 - line)) / 2))}</span>
						</div>
					))}
				</div>
				{/* biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard users need to scroll the plot horizontally when narrow. */}
				<section ref={scrollRef} className="ts-bar-chart__scroll" aria-label={chartLabel} tabIndex={0}>
					<div
						className="ts-bar-chart__canvas"
						style={
							{
								minInlineSize: minPlotWidth ? `${minPlotWidth}px` : undefined,
								"--ts-bar-chart-count": Math.max(1, points.length),
							} as CSSProperties
						}
					>
						<div className="ts-bar-chart__plot">
							{[0, 1, 2].map((line) => (
								<div
									className="ts-bar-chart__rule"
									key={line}
									style={{ gridRow: line + 1 }}
									aria-hidden="true"
								/>
							))}
							<div ref={revealRef} className="ts-bar-chart__columns">
								{points.map((point, index) => {
									const parts = point.segments?.length
										? point.segments
										: [{ key: "value", value: point.value ?? 0 }];
									const total = parts.reduce((sum, part) => sum + part.value, 0);
									const isHighlighted = highlight
										? index >= highlight[0] && index <= highlight[1]
										: index === points.length - 1;
									const accessibleName = `${point.label}: ${format(total)}`;
									return (
										<Tooltip key={`${point.label}-${index}`}>
											<TooltipTrigger
												render={
													<button
														ref={(element) => {
															refs.current[index] = element;
														}}
														type="button"
														className="ts-bar-chart__column"
														aria-label={accessibleName}
														tabIndex={index === activeIndex ? 0 : -1}
														onFocus={() => setActive(index)}
														onKeyDown={(event) => onKeyDown(event, index)}
													/>
												}
											>
												<span
													className="ts-bar-chart__stack ts-motion-reveal"
													aria-hidden="true"
													data-ts-pending={pending ? "" : undefined}
													data-ts-play={visible ? "" : undefined}
													style={
														{
															blockSize: `${(total / max) * 100}%`,
															"--motion-order": index,
														} as CSSProperties
													}
												>
													{parts
														.filter((part) => part.value !== 0)
														.map((part) => (
															<span
																key={part.key}
																className={`ts-bar-chart__segment ts-bar-chart__segment--${keys.find((item) => item.key === part.key)?.tone ?? (isHighlighted ? "strong" : "muted")}`}
																style={{ flexGrow: (part.value / total) * 100 }}
															/>
														))}
												</span>
											</TooltipTrigger>
											<TooltipContent>
												{point.label}: {isolateCurrency(format(total))}
												{parts.length > 1 &&
													parts.map((part) => (
														<span key={part.key}>
															{locale === "ar" ? "، " : " · "}
															{keys.find((item) => item.key === part.key)?.label ?? part.key}:{" "}
															{isolateCurrency(format(part.value))}
														</span>
													))}
											</TooltipContent>
										</Tooltip>
									);
								})}
							</div>
						</div>
						<div ref={ticksRef} className="ts-bar-chart__ticks" aria-hidden="true">
							{points.map((point, index) => (
								<span className="ts-bar-chart__tick" key={`${point.label}-${index}`}>
									<span>{compact ? dates[index]?.day : point.label}</span>
								</span>
							))}
						</div>
					</div>
				</section>
				{compact && points.length > 0 && (
					<div className="ts-bar-chart__month" aria-hidden="true">
						{[...new Set(dates.map((date) => date?.month))].join(" / ")}
					</div>
				)}
			</div>
			<div ref={measureRef} className="ts-bar-chart__measure" aria-hidden="true">
				{points.map((point, index) => (
					<span key={`${point.label}-${index}`}>
						<span data-full>{point.label}</span>
						<span data-compact>{dates[index]?.day ?? point.label}</span>
					</span>
				))}
			</div>
			{keys.length > 1 && (
				<ul className="ts-bar-chart__legend">
					{keys.map((item) => (
						<li key={item.key}>
							<span className={`ts-bar-chart__swatch ts-bar-chart__segment--${item.tone ?? "muted"}`} />
							{item.label}
						</li>
					))}
				</ul>
			)}
		</div>
	);
}
