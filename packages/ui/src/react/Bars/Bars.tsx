"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import type { Locale } from "../../schemas/index.js";
import { isolateCurrency } from "../internal/currency.js";
import { useRevealOnce } from "../internal/motion/useRevealOnce.js";
import { Tooltip, TooltipContent, TooltipTrigger } from "../Tooltip/Tooltip.js";

export type BarsRow = {
	label: string;
	value: number;
	display: string;
	tone?: "default" | "info";
	highlight?: boolean;
};

export type BarsTarget = {
	value: number;
	label: string;
};

export type BarsProps = {
	rows: BarsRow[];
	style?: "ranked" | "progress";
	caption?: string;
	target?: BarsTarget;
	highlightLabel?: string;
	locale?: Locale;
};

export function Bars({ rows, style = "ranked", caption, target, highlightLabel, locale }: BarsProps) {
	const rootRef = useRef<HTMLDivElement>(null);
	const [detectedLocale, setDetectedLocale] = useState<Locale>("en");
	const { ref, pending, visible } = useRevealOnce<HTMLOListElement>();

	useEffect(() => {
		if (locale) return;
		const lang = rootRef.current?.closest("[lang]")?.getAttribute("lang") ?? document.documentElement.lang;
		setDetectedLocale(lang?.toLowerCase().startsWith("ar") ? "ar" : "en");
	}, [locale]);

	const resolvedLocale = locale ?? detectedLocale;
	const resolvedHighlightLabel = highlightLabel ?? (resolvedLocale === "ar" ? "أنت" : "You");

	const sortedRows = [...rows].sort((a, b) => b.value - a.value);
	const visibleRows = sortedRows.slice(0, 8);
	const hasHighlight = visibleRows.some((row) => row.highlight);
	const hasTarget = target !== undefined;
	const hasBadge = hasHighlight && resolvedHighlightLabel !== "";
	const hasLegend = hasBadge || hasTarget;
	const max = Math.max(0, ...sortedRows.map(({ value }) => value), target?.value ?? 0) || 1;
	const targetPct = target !== undefined ? Math.min(100, Math.max(0, (target.value / max) * 100)) : null;

	return (
		<div ref={rootRef} className={`ts-bars ts-bars--${style}`} data-slot="bars">
			<ol ref={ref} className="ts-bars__list">
				{visibleRows.map((row, index) => {
					const badge = row.highlight && resolvedHighlightLabel !== "";
					const rowAriaLabel = badge
						? `${row.label} (${resolvedHighlightLabel}): ${row.display}`
						: `${row.label}: ${row.display}`;
					const fillClass = row.highlight
						? "ts-bars__fill ts-bars__fill--highlight ts-motion-reveal ts-motion-reveal--inline"
						: row.tone === "info"
							? "ts-bars__fill ts-bars__fill--info ts-motion-reveal ts-motion-reveal--inline"
							: "ts-bars__fill ts-motion-reveal ts-motion-reveal--inline";

					return (
						<li className="ts-bars__row" data-highlight={row.highlight ? "true" : undefined} key={row.label}>
							<div className="ts-bars__labels">
								{badge ? (
									<span className="ts-bars__label-group">
										<span>{row.label}</span>
										<span className="ts-bars__highlight-tag" data-slot="bars-highlight-label">
											{resolvedHighlightLabel}
										</span>
									</span>
								) : (
									<span>{row.label}</span>
								)}
								<span>{isolateCurrency(row.display)}</span>
							</div>
							<Tooltip>
								<TooltipTrigger
									render={
										<button
											type="button"
											className="ts-bars__track"
											data-has-target={hasTarget ? "true" : undefined}
											aria-label={rowAriaLabel}
										/>
									}
								>
									<span
										className={fillClass}
										data-ts-pending={pending ? "" : undefined}
										data-ts-play={visible ? "" : undefined}
										style={
											{ inlineSize: `${(row.value / max) * 100}%`, "--motion-order": index } as CSSProperties
										}
									/>
									{targetPct !== null && (
										<span
											className="ts-bars__target"
											data-slot="bars-target"
											aria-hidden="true"
											style={{ "--ts-bars-target": `${targetPct}%` } as CSSProperties}
										/>
									)}
								</TooltipTrigger>
								<TooltipContent>{isolateCurrency(rowAriaLabel)}</TooltipContent>
							</Tooltip>
						</li>
					);
				})}
			</ol>
			{hasLegend && (
				<ul className="ts-bars__legend" data-slot="bars-legend">
					{hasBadge && (
						<li>
							<span className="ts-bars__swatch ts-bars__swatch--highlight" aria-hidden="true" />
							<span>{resolvedHighlightLabel}</span>
						</li>
					)}
					{target && (
						<li>
							<span className="ts-bars__swatch ts-bars__swatch--target" aria-hidden="true" />
							<span>{isolateCurrency(target.label)}</span>
						</li>
					)}
				</ul>
			)}
			{caption && <p className="ts-bars__caption">{isolateCurrency(caption)}</p>}
		</div>
	);
}
