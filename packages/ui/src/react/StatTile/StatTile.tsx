"use client";

import type { ComponentProps, CSSProperties } from "react";
import { isolateCurrency } from "../internal/currency.js";
import { RollingDigits } from "../internal/motion/RollingDigits.js";
import { useRevealOnce } from "../internal/motion/useRevealOnce.js";

export type StatTileDelta = { text: string; tone: "positive" | "negative" | "neutral" } | null;
export type StatTileProps = ComponentProps<"article"> & {
	label: string;
	value: string;
	glyph?: string;
	unit?: string;
	foot?: string;
	delta?: StatTileDelta;
	series?: number[] | null;
};

function Sparkline({ series, label }: { series: number[]; label: string }) {
	const { ref, pending, visible } = useRevealOnce<SVGSVGElement>();
	const width = 112;
	const height = 32;
	const values = series.length > 1 ? series : [];
	const min = Math.min(...values);
	const max = Math.max(...values);
	const range = max - min || 1;
	const points = values.map((value, index) => {
		const x = (index / (values.length - 1)) * width;
		const y = height - 3 - ((value - min) / range) * (height - 6);
		return [Number(x.toFixed(2)), Number(y.toFixed(2))] as const;
	});
	const pointString = points.map(([x, y]) => `${x},${y}`).join(" ");
	const last = points.at(-1);
	if (!last) return null;
	return (
		<svg
			ref={ref}
			className="ts-stat-tile__sparkline"
			viewBox={`0 0 ${width} ${height}`}
			preserveAspectRatio="none"
			role="img"
			aria-label={label}
		>
			<g
				className="ts-motion-reveal ts-motion-reveal--inline ts-stat-tile__sparkline-plot"
				data-ts-pending={pending ? "" : undefined}
				data-ts-play={visible ? "" : undefined}
			>
				<polygon points={`0,${height} ${pointString} ${width},${height}`} />
				<polyline points={pointString} />
				<path className="ts-stat-tile__sparkline-dot" d={`M${last[0]} ${last[1]}h0`} />
			</g>
		</svg>
	);
}

export function StatTile({
	label,
	value,
	glyph,
	unit,
	foot,
	delta,
	series,
	className,
	style,
	"aria-live": ariaLive,
	...props
}: StatTileProps) {
	const valueChars = Math.max(1, Array.from(value.replace(/\p{Cf}/gu, "").trim()).length);
	const rollingLive = ariaLive === "off" ? "off" : "polite";
	return (
		<article
			{...props}
			aria-live={ariaLive === "off" ? undefined : ariaLive}
			data-slot="stat-tile"
			className={["ts-stat-tile", className].filter(Boolean).join(" ")}
			style={{ "--ts-stat-tile-chars": valueChars, ...style } as CSSProperties}
		>
			<div className="ts-stat-tile__label-row">
				{glyph && (
					<span className="ts-stat-tile__glyph" aria-hidden="true">
						{glyph}
					</span>
				)}
				<span className="ts-stat-tile__label">{isolateCurrency(label)}</span>
			</div>
			<div className="ts-stat-tile__main">
				<div className="ts-stat-tile__measure">
					<span className="ts-stat-tile__value">
						<RollingDigits value={value} live={rollingLive} />
					</span>
					{unit && <span className="ts-stat-tile__unit">{isolateCurrency(unit)}</span>}
				</div>
				{series && series.length > 1 && <Sparkline series={series} label={label} />}
			</div>
			{(delta || foot) && (
				<div className="ts-stat-tile__footer">
					{delta && (
						<span className={`ts-stat-tile__delta ts-stat-tile__delta--${delta.tone}`}>
							{isolateCurrency(delta.text)}
						</span>
					)}
					{foot && <span className="ts-stat-tile__foot">{isolateCurrency(foot)}</span>}
				</div>
			)}
		</article>
	);
}
