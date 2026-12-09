"use client";

import { type ComponentProps, useEffect, useRef } from "react";
import type { Locale } from "../../schemas/index.js";
import { Badge } from "../Badge/Badge.js";

export type HoursSpan = {
	start: number;
	end: number;
};

export type HoursGridRow = {
	id: string;
	label: string;
	spans: readonly HoursSpan[];
};

export type HoursGridGap = {
	start: number;
	end: number;
	label: string;
};

export type HoursGridProps = Omit<ComponentProps<"div">, "children"> & {
	caption: string;
	startHour: number;
	endHour: number;
	rows: readonly HoursGridRow[];
	highlightedRowId?: string;
	gap?: HoursGridGap;
	scrollToGap?: boolean;
	locale?: Locale;
};

type HourColumn = {
	offset: number;
	hour: number;
	shortLabel: string;
	minuteSuffix: string;
	isGap: boolean;
};

function normalizeSpanIntervals(span: HoursSpan): ReadonlyArray<readonly [number, number]> {
	if (!Number.isFinite(span.start) || !Number.isFinite(span.end)) return [];
	if (span.start < 0 || span.start >= 24 || span.end < 0 || span.end > 24) return [];
	const s = span.start;
	const e = span.end === 24 ? 0 : span.end;
	if (e > s) {
		return [
			[s, e],
			[s + 24, e + 24],
		];
	}
	return [
		[s - 24, e],
		[s, e + 24],
		[s + 24, e + 48],
	];
}

function isRtlElement(element: HTMLElement): boolean {
	const computed = getComputedStyle(element).direction;
	if (computed === "rtl") return true;
	if (computed === "ltr") return false;
	return element.closest("[dir]")?.getAttribute("dir")?.toLowerCase() === "rtl";
}

export function isHourInSpan(offset: number, span: HoursSpan): boolean {
	for (const [start, end] of normalizeSpanIntervals(span)) {
		if (offset >= start && offset < end) return true;
	}
	return false;
}

export function buildHourColumns(
	startHour: number,
	endHour: number,
	gap?: HoursGridGap,
	locale: Locale = "en",
): HourColumn[] {
	if (!Number.isInteger(startHour) || startHour < 0 || startHour > 23) return [];
	if (!Number.isInteger(endHour) || endHour < 0 || endHour > 24) return [];
	const start = startHour;
	const count = endHour > start ? endHour - start : 24 - start + endHour;

	const intlLocale = locale === "ar" ? "ar-EG-u-nu-arab" : "en-US";
	const hourFormatter = new Intl.NumberFormat(intlLocale, {
		minimumIntegerDigits: 2,
		useGrouping: false,
	});
	const zeroMinutes = hourFormatter.format(0);
	const minuteSuffix = `:${zeroMinutes}`;

	const columns: HourColumn[] = [];
	for (let index = 0; index < count; index++) {
		const offset = start + index;
		const hour = offset % 24;
		columns.push({
			offset,
			hour,
			shortLabel: hourFormatter.format(hour),
			minuteSuffix,
			isGap: gap ? isHourInSpan(offset, gap) : false,
		});
	}
	return columns;
}

function cellStatusText(open: boolean, isGap: boolean, locale: Locale): string {
	if (locale === "ar") {
		if (open) return "مفتوح";
		return isGap ? "مغلق، فجوة" : "مغلق";
	}
	if (open) return "open";
	return isGap ? "closed, gap" : "closed";
}

export function HoursGrid({
	caption,
	startHour,
	endHour,
	rows,
	highlightedRowId,
	gap,
	scrollToGap = true,
	locale = "en",
	className,
	...props
}: HoursGridProps) {
	const columns = buildHourColumns(startHour, endHour, gap, locale);
	const scrollRef = useRef<HTMLDivElement | null>(null);
	const initialScrollRef = useRef({ scrollToGap, hasGap: Boolean(gap) });

	useEffect(() => {
		if (!initialScrollRef.current.scrollToGap || !initialScrollRef.current.hasGap) return;
		const scrollEl = scrollRef.current;
		if (!scrollEl) return;
		const maxScroll = scrollEl.scrollWidth - scrollEl.clientWidth;
		if (maxScroll <= 0) return;
		const gapHeader = scrollEl.querySelector<HTMLElement>('th[data-slot="hours-grid-hour"][data-gap="true"]');
		if (!gapHeader) return;
		const scrollRect = scrollEl.getBoundingClientRect();
		const gapRect = gapHeader.getBoundingClientRect();
		if (gapRect.left >= scrollRect.left && gapRect.right <= scrollRect.right) return;
		if (isRtlElement(scrollEl)) {
			const offsetFromStart = -scrollEl.scrollLeft + (scrollRect.right - gapRect.right);
			scrollEl.scrollLeft = -Math.min(maxScroll, Math.max(0, offsetFromStart));
		} else {
			const offsetFromStart = scrollEl.scrollLeft + (gapRect.left - scrollRect.left);
			scrollEl.scrollLeft = Math.min(maxScroll, Math.max(0, offsetFromStart));
		}
	}, []);

	return (
		<div
			{...props}
			data-slot="hours-grid"
			data-has-gap={gap ? "true" : undefined}
			className={["ts-hours-grid", className].filter(Boolean).join(" ")}
		>
			{gap?.label ? (
				<div className="ts-hours-grid__header" data-slot="hours-grid-header">
					<Badge tone="success">{gap.label}</Badge>
				</div>
			) : null}
			{/* biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard focus lets users scroll the wide hours table inline. */}
			<div ref={scrollRef} className="ts-hours-grid__scroll" data-slot="hours-grid-scroll" tabIndex={0}>
				<table className="ts-hours-grid__table" data-slot="hours-grid-table">
					<caption>{caption}</caption>
					<thead>
						<tr>
							<td className="ts-hours-grid__corner" />
							{columns.map((column) => (
								<th
									key={column.offset}
									scope="col"
									data-slot="hours-grid-hour"
									data-hour={column.hour}
									data-gap={column.isGap ? "true" : undefined}
									className={["ts-hours-grid__hour", column.isGap && "ts-hours-grid__hour--gap"]
										.filter(Boolean)
										.join(" ")}
								>
									<span>{column.shortLabel}</span>
									<span className="ts-visually-hidden">{column.minuteSuffix}</span>
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{rows.map((row) => {
							const highlighted = highlightedRowId !== undefined && row.id === highlightedRowId;
							return (
								<tr
									key={row.id}
									data-slot="hours-grid-row"
									data-highlighted={highlighted ? "true" : undefined}
									className={["ts-hours-grid__row", highlighted && "ts-hours-grid__row--highlighted"]
										.filter(Boolean)
										.join(" ")}
								>
									<th
										scope="row"
										data-slot="hours-grid-label"
										title={row.label}
										className={["ts-hours-grid__label", highlighted && "ts-hours-grid__label--highlighted"]
											.filter(Boolean)
											.join(" ")}
									>
										{row.label}
									</th>
									{columns.map((column) => {
										const open = row.spans.some((span) => isHourInSpan(column.offset, span));
										const state = open
											? highlighted
												? "highlighted"
												: "open"
											: column.isGap
												? "gap"
												: "closed";
										return (
											<td
												key={column.offset}
												data-slot="hours-grid-cell"
												data-state={state}
												data-hour={column.hour}
												data-gap={column.isGap ? "true" : undefined}
												className="ts-hours-grid__cell"
											>
												<span
													className={`ts-hours-grid__bar ts-hours-grid__bar--${state}`}
													aria-hidden="true"
												/>
												<span className="ts-visually-hidden">
													{cellStatusText(open, column.isGap, locale)}
												</span>
											</td>
										);
									})}
								</tr>
							);
						})}
					</tbody>
				</table>
			</div>
		</div>
	);
}
