import type { ComponentProps } from "react";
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
	locale?: Locale;
};

type HourColumn = {
	offset: number;
	hour: number;
	shortLabel: string;
	minuteSuffix: string;
	isGap: boolean;
};

function normalizeClockHour(value: number): number {
	const truncated = Math.trunc(value);
	return ((truncated % 24) + 24) % 24;
}

function normalizeSpanIntervals(span: HoursSpan): ReadonlyArray<readonly [number, number]> {
	if (!Number.isFinite(span.start) || !Number.isFinite(span.end)) return [];
	if (span.start === span.end) return [];
	if (span.end > span.start && span.end > 24) {
		return [[span.start, span.end]];
	}
	if (span.start === 0 && span.end === 24) {
		return [
			[0, 24],
			[24, 48],
		];
	}
	const s = ((span.start % 24) + 24) % 24;
	const e = ((span.end % 24) + 24) % 24;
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
	const start = normalizeClockHour(startHour);
	const rawEnd = Math.trunc(endHour);
	const endMod = normalizeClockHour(rawEnd);
	const count =
		rawEnd === 24 && start === 0 ? 24 : endMod > start ? endMod - start : endMod < start ? 24 - start + endMod : 24;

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
	locale = "en",
	className,
	...props
}: HoursGridProps) {
	const columns = buildHourColumns(startHour, endHour, gap, locale);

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
			<div className="ts-hours-grid__scroll" data-slot="hours-grid-scroll" tabIndex={0}>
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
