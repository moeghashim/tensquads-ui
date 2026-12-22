"use client";

import {
	type ChangeDetails,
	createChange,
	createFocusRecovery,
	createRovingFocus,
	definePrimitive,
	selects,
} from "@ui-sdk/core";
import { createParts } from "@ui-sdk/react/primitive";
import { type CSSProperties, type HTMLAttributes, useId, useMemo, useState } from "react";
import type { Locale } from "../../schemas/index.js";
import { isolateCurrency } from "../internal/currency.js";

export interface ScatterPlotPoint {
	id: string;
	label: string;
	x: number;
	y: number;
	detail?: string;
}

export interface ScatterPlotHighlight {
	x: number;
	y: number;
	label: string;
}

export interface ScatterPlotProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
	points: readonly ScatterPlotPoint[];
	xLabel: string;
	yLabel: string;
	xDomain?: readonly [number, number];
	yDomain?: readonly [number, number];
	formatX?: (value: number) => string;
	formatY?: (value: number) => string;
	highlight?: ScatterPlotHighlight | null;
	selectedId?: string | null;
	defaultSelectedId?: string | null;
	onSelectedChange?: (id: string | null) => void;
	label?: string;
	locale?: Locale;
}

interface ScatterPlotOptions {
	selectedId?: string | null;
	defaultSelectedId?: string | null;
	pointIds: string[];
	onSelectedIdChange?: (value: string | null, details: ChangeDetails) => void;
	onSelectedChange?: (id: string | null) => void;
}

interface ScatterPlotState {
	selectedId: string | null;
	focused: string | null;
}

interface PointSlotProps {
	value: string;
	label: string;
	selected: boolean;
}

const ScatterPlotPrimitive = definePrimitive({
	name: "scatter-plot",
	options: {
		selectedId: "string",
		defaultSelectedId: "string",
		pointIds: "list",
		onSelectedIdChange: "callback",
		onSelectedChange: "callback",
	},
	controlled: ["selectedId"],
	state: (options: ScatterPlotOptions): ScatterPlotState => ({
		selectedId: options.selectedId !== undefined ? options.selectedId : (options.defaultSelectedId ?? null),
		focused: null,
	}),
	sync: (options: ScatterPlotOptions) => ({
		...(options.selectedId !== undefined ? { selectedId: options.selectedId } : {}),
	}),
	api: (context) => {
		const change = createChange(context);
		const roving = createRovingFocus<ScatterPlotState, PointSlotProps>(context, {
			slot: "point",
			key: "focused",
			orientation: () => "both",
			loop: () => true,
			preferred: (item) => item.key === context.store.get().selectedId,
			claims: (state, item) => state.selectedId === null || item.key === state.selectedId,
		});
		const recovery = createFocusRecovery<PointSlotProps>({
			fallback: () => roving.items()[0]?.el ?? null,
		});

		const select = (id: string | null, details?: Partial<ChangeDetails>) => {
			if (id !== null && !context.options().pointIds.includes(id)) return false;
			const ok = change("selectedId", id, { reason: "imperative", ...details });
			if (ok) context.options().onSelectedChange?.(id);
			return ok;
		};

		return {
			roving,
			recovery,
			select,
		};
	},
	slots: (slot) => ({
		root: slot<{ label: string; describedBy?: string }>({
			props: { label: "string", describedBy: "string" },
			role: "region",
			attrs: (_state, { props }) => ({
				"aria-label": props.label,
				"aria-describedby": props.describedBy || undefined,
			}),
		}),
		plot: slot({
			attrs: () => ({}),
		}),
		point: slot<PointSlotProps>({
			role: "button",
			focus: "roving",
			props: {
				value: "string",
				label: "string",
				selected: "boolean",
			},
			keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End", "Enter", "Space"],
			selects: selects({ focused: ({ key }) => [key, null] }),
			attrs: (state, part) => ({
				type: "button",
				tabindex: part.api.roving.tabIndex(state, part),
				"aria-label": part.props.label,
				"aria-pressed": String(part.props.selected),
				"data-selected": part.props.selected ? "" : undefined,
			}),
			press: ({ props, api }, event) => {
				api.select(props.value, { reason: "item-press", event });
			},
			on: {
				keydown: (event, { el, api }) => {
					if (el) api.roving.keydown(event, el);
				},
			},
			bind: (el, part) => {
				const offRoving = part.api.roving.bind(el, part);
				const offRecovery = part.api.recovery.bind(el, part);
				return () => {
					offRecovery();
					offRoving();
				};
			},
		}),
		highlight: slot({
			attrs: () => ({}),
		}),
		detail: slot({
			attrs: () => ({}),
		}),
	}),
	agent: {
		actions: ["select"],
	},
});

const Parts = createParts(ScatterPlotPrimitive, {
	root: "div",
	plot: "div",
	point: "button",
	highlight: "div",
	detail: "div",
});

function clamp(value: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, value));
}

function cleanToStep(value: number, step: number): number {
	if (!Number.isFinite(value)) return value;
	const decimals = Math.max(0, Math.ceil(-Math.log10(step)) + 3);
	const rounded = decimals > 100 ? value : Number(value.toFixed(decimals));
	return Object.is(rounded, -0) ? 0 : rounded;
}

function niceStep(roughStep: number): number {
	if (!Number.isFinite(roughStep) || roughStep <= 0) return 1;
	const magnitude = 10 ** Math.floor(Math.log10(roughStep));
	const normalized = roughStep / magnitude;
	const tolerance = normalized * 1e-9;
	for (const factor of [1, 2, 2.5, 5, 10]) {
		if (factor >= normalized - tolerance) {
			return Number((factor * magnitude).toPrecision(12)) || roughStep;
		}
	}
	return Number((10 * magnitude).toPrecision(12)) || roughStep;
}

export function computeScatterDomain(
	values: readonly number[],
	explicitDomain?: readonly [number, number],
): readonly [number, number] {
	if (
		explicitDomain &&
		Number.isFinite(explicitDomain[0]) &&
		Number.isFinite(explicitDomain[1]) &&
		explicitDomain[1] > explicitDomain[0]
	) {
		return [explicitDomain[0], explicitDomain[1]];
	}
	const finite = values.filter((value) => Number.isFinite(value));
	if (finite.length === 0) return [0, 10];
	const dataMin = Math.min(...finite);
	const dataMax = Math.max(...finite);
	if (dataMin === dataMax) {
		const pad = dataMin === 0 ? 1 : Math.abs(dataMin) * 0.1;
		return [cleanToStep(dataMin - pad, pad), cleanToStep(dataMax + pad, pad)];
	}
	const span = dataMax - dataMin;
	const pad = span * 0.12;
	const rawMin = dataMin >= 0 ? Math.max(0, dataMin - pad) : dataMin - pad;
	const rawMax = dataMax + pad;
	const step = niceStep((rawMax - rawMin) / 4);
	let min = cleanToStep(Math.floor(rawMin / step) * step, step);
	let max = cleanToStep(Math.ceil(rawMax / step) * step, step);
	if (dataMin >= 0 && min < 0) min = 0;
	if (max <= min) max = cleanToStep(min + step, step);
	return [min, max];
}

export function computeScatterTicks(min: number, max: number, targetCount = 5): number[] {
	const span = max - min;
	if (!Number.isFinite(span) || span <= 0) return Number.isFinite(min) ? [min] : [];
	const step = niceStep(span / targetCount);
	const tolerance = step * 1e-9;
	const firstIndex = Math.ceil((min - tolerance) / step);
	const ticks: number[] = [];
	for (let offset = 0; offset <= 20; offset++) {
		const candidate = cleanToStep((firstIndex + offset) * step, step);
		if (candidate > max) break;
		if (
			Number.isFinite(candidate) &&
			candidate >= min &&
			(ticks.length === 0 || candidate > ticks[ticks.length - 1]!)
		) {
			ticks.push(candidate);
		}
	}
	if (ticks.length < 2) {
		return [...new Set([min, cleanToStep(min + span / 2, step), max])].filter(
			(tick) => Number.isFinite(tick) && tick >= min && tick <= max,
		);
	}
	return ticks;
}

function defaultNumberFormatter(locale: Locale): (value: number) => string {
	const formatter = new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US", {
		maximumFractionDigits: 2,
	});
	return (value) => formatter.format(value);
}

function formatPointName(
	point: ScatterPlotPoint,
	xLabel: string,
	yLabel: string,
	formattedX: string,
	formattedY: string,
	locale: Locale,
): string {
	if (locale === "ar") {
		return `${point.label}، ${yLabel} ${formattedY}، ${xLabel} ${formattedX}`;
	}
	return `${point.label}, ${yLabel} ${formattedY}, ${xLabel} ${formattedX}`;
}

export function ScatterPlot({
	points,
	xLabel,
	yLabel,
	xDomain,
	yDomain,
	formatX,
	formatY,
	highlight,
	selectedId,
	defaultSelectedId,
	onSelectedChange,
	label,
	locale = "en",
	className,
	...rest
}: ScatterPlotProps) {
	const summaryId = useId();

	const sortedPoints = useMemo(
		() =>
			points
				.map((point, index) => ({ point, index }))
				.sort((a, b) => a.point.x - b.point.x || a.point.y - b.point.y || a.index - b.index)
				.map(({ point }) => point),
		[points],
	);
	const pointIds = useMemo(() => sortedPoints.map((point) => point.id), [sortedPoints]);

	const [uncontrolledSelectedId, setUncontrolledSelectedId] = useState<string | null>(defaultSelectedId ?? null);
	const activeSelectedId = selectedId !== undefined ? selectedId : uncontrolledSelectedId;

	const handleSelectedChange = (nextId: string | null) => {
		if (selectedId === undefined) setUncontrolledSelectedId(nextId);
		onSelectedChange?.(nextId);
	};

	const xValues = useMemo(() => {
		const values = sortedPoints.map((point) => point.x);
		if (highlight) values.push(highlight.x);
		return values;
	}, [sortedPoints, highlight]);

	const yValues = useMemo(() => {
		const values = sortedPoints.map((point) => point.y);
		if (highlight) values.push(highlight.y);
		return values;
	}, [sortedPoints, highlight]);

	const [resolvedXMin, resolvedXMax] = useMemo(() => computeScatterDomain(xValues, xDomain), [xValues, xDomain]);
	const [resolvedYMin, resolvedYMax] = useMemo(() => computeScatterDomain(yValues, yDomain), [yValues, yDomain]);

	const xTicks = useMemo(() => computeScatterTicks(resolvedXMin, resolvedXMax, 5), [resolvedXMin, resolvedXMax]);
	const yTicks = useMemo(() => computeScatterTicks(resolvedYMin, resolvedYMax, 4), [resolvedYMin, resolvedYMax]);

	const fallbackFormat = useMemo(() => defaultNumberFormatter(locale), [locale]);
	const resolvedFormatX = formatX ?? fallbackFormat;
	const resolvedFormatY = formatY ?? fallbackFormat;

	const xSpan = resolvedXMax - resolvedXMin;
	const ySpan = resolvedYMax - resolvedYMin;
	const xPct = (value: number) =>
		clamp(((value - resolvedXMin) / (Number.isFinite(xSpan) && xSpan > 0 ? xSpan : 1)) * 100, 0, 100);
	const yPct = (value: number) =>
		clamp(((resolvedYMax - value) / (Number.isFinite(ySpan) && ySpan > 0 ? ySpan : 1)) * 100, 0, 100);

	const regionLabel = label ?? (locale === "ar" ? `${yLabel} مقابل ${xLabel}` : `${yLabel} by ${xLabel}`);

	const highlightSummary = highlight
		? locale === "ar"
			? `${highlight.label}: ${yLabel} ${resolvedFormatY(highlight.y)}، ${xLabel} ${resolvedFormatX(highlight.x)}`
			: `${highlight.label}: ${yLabel} ${resolvedFormatY(highlight.y)}, ${xLabel} ${resolvedFormatX(highlight.x)}`
		: null;

	const selectedPoint = sortedPoints.find((point) => point.id === activeSelectedId) ?? null;
	const rootClassName = ["ts-scatter-plot", className].filter(Boolean).join(" ");

	return (
		<Parts.Root
			{...rest}
			label={regionLabel}
			describedBy={highlightSummary ? summaryId : undefined}
			selectedId={activeSelectedId}
			pointIds={pointIds}
			onSelectedChange={handleSelectedChange}
			className={rootClassName}
		>
			{highlightSummary ? (
				<p id={summaryId} className="ts-visually-hidden">
					{highlightSummary}
				</p>
			) : null}

			<div className="ts-scatter-plot__layout">
				<div className="ts-scatter-plot__y-title" aria-hidden="true">
					{yLabel}
				</div>

				<div className="ts-scatter-plot__y-axis" aria-hidden="true">
					{yTicks.map((tick) => (
						<span
							key={tick}
							className="ts-scatter-plot__y-tick"
							style={{ "--ts-scatter-y": `${yPct(tick).toFixed(3)}%` } as CSSProperties}
						>
							{isolateCurrency(resolvedFormatY(tick))}
						</span>
					))}
				</div>

				<Parts.Plot className="ts-scatter-plot__plot">
					<div className="ts-scatter-plot__grid" aria-hidden="true">
						{yTicks.map((tick) => (
							<span
								key={`y-${tick}`}
								className="ts-scatter-plot__gridline ts-scatter-plot__gridline--y"
								style={{ "--ts-scatter-y": `${yPct(tick).toFixed(3)}%` } as CSSProperties}
							/>
						))}
						{xTicks.map((tick) => (
							<span
								key={`x-${tick}`}
								className="ts-scatter-plot__gridline ts-scatter-plot__gridline--x"
								style={{ "--ts-scatter-x": `${xPct(tick).toFixed(3)}%` } as CSSProperties}
							/>
						))}
					</div>

					<div className="ts-scatter-plot__layer">
						{highlight ? (
							<Parts.Highlight
								className="ts-scatter-plot__highlight"
								aria-hidden="true"
								style={
									{
										"--ts-scatter-x": `${xPct(highlight.x).toFixed(3)}%`,
										"--ts-scatter-y": `${yPct(highlight.y).toFixed(3)}%`,
									} as CSSProperties
								}
							>
								<span className="ts-scatter-plot__highlight-label">{highlight.label}</span>
								<span className="ts-scatter-plot__highlight-ring" />
								<span className="ts-scatter-plot__highlight-dot" />
							</Parts.Highlight>
						) : null}

						{sortedPoints.map((point) => {
							const isSelected = activeSelectedId === point.id;
							const formattedX = resolvedFormatX(point.x);
							const formattedY = resolvedFormatY(point.y);
							const pointName = formatPointName(point, xLabel, yLabel, formattedX, formattedY, locale);
							return (
								<Parts.Point
									key={point.id}
									value={point.id}
									label={pointName}
									selected={isSelected}
									className="ts-scatter-plot__point"
									style={
										{
											"--ts-scatter-x": `${xPct(point.x).toFixed(3)}%`,
											"--ts-scatter-y": `${yPct(point.y).toFixed(3)}%`,
										} as CSSProperties
									}
								>
									<span className="ts-scatter-plot__dot" aria-hidden="true" />
								</Parts.Point>
							);
						})}
					</div>
				</Parts.Plot>

				<div className="ts-scatter-plot__x-axis" aria-hidden="true">
					{xTicks.map((tick) => (
						<span
							key={tick}
							className="ts-scatter-plot__x-tick"
							style={{ "--ts-scatter-x": `${xPct(tick).toFixed(3)}%` } as CSSProperties}
						>
							{isolateCurrency(resolvedFormatX(tick))}
						</span>
					))}
				</div>

				<div className="ts-scatter-plot__x-title" aria-hidden="true">
					{xLabel}
				</div>
			</div>

			{selectedPoint ? (
				<Parts.Detail className="ts-scatter-plot__detail">
					<span className="ts-scatter-plot__detail-name">{selectedPoint.label}</span>
					<span className="ts-scatter-plot__detail-values">
						{isolateCurrency(resolvedFormatX(selectedPoint.x))}
						{locale === "ar" ? "، " : " · "}
						{isolateCurrency(resolvedFormatY(selectedPoint.y))}
					</span>
					{selectedPoint.detail ? (
						<span className="ts-scatter-plot__detail-note">{selectedPoint.detail}</span>
					) : null}
				</Parts.Detail>
			) : null}
		</Parts.Root>
	);
}
