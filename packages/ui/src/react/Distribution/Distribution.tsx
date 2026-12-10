"use client";

import type { CSSProperties } from "react";
import type { Locale } from "../../schemas/index.js";
import { useRevealOnce } from "../internal/motion/useRevealOnce.js";

export type DistributionPart = { label: string; value: number };
export type DistributionProps = { parts: DistributionPart[]; label?: string; locale?: Locale };

export function Distribution({ parts, label, locale = "en" }: DistributionProps) {
	const format =
		locale === "ar" ? new Intl.NumberFormat("ar-EG-u-nu-arab", { maximumFractionDigits: 20 }).format : String;
	const { ref, pending, visible } = useRevealOnce<HTMLDivElement>();
	const sorted = [...parts].sort((a, b) => b.value - a.value);
	const folded =
		sorted.length > 6
			? [
					...sorted.slice(0, 5),
					{
						label: locale === "ar" ? "أخرى" : "Other",
						value: sorted.slice(5).reduce((sum, part) => sum + part.value, 0),
					},
				]
			: sorted;
	const total = folded.reduce((sum, part) => sum + part.value, 0);
	const formattedTotal = format(total);
	return (
		<div className="ts-distribution" data-slot="distribution">
			<p className="ts-visually-hidden">
				{label ?? (locale === "ar" ? "التوزيع" : "Distribution")}:{" "}
				{folded.map(({ label: name, value }) => `${name}, ${format(value)}`).join("; ")}
			</p>
			<div ref={ref} className="ts-distribution__bar" aria-hidden="true">
				{folded.map((part, index) => (
					<span
						key={part.label}
						title={`${part.label}: ${format(part.value)}`}
						className={`ts-distribution__segment ts-distribution__segment--${Math.min(5, 5 - index)} ts-motion-reveal ts-motion-reveal--inline`}
						data-ts-pending={pending ? "" : undefined}
						data-ts-play={visible ? "" : undefined}
						style={{ flexGrow: (part.value / (total || 1)) * 100, "--motion-order": index } as CSSProperties}
					/>
				))}
			</div>
			<ul className="ts-distribution__key">
				{folded.map((part, index) => (
					<li key={part.label}>
						<span
							className={`ts-distribution__swatch ts-distribution__segment--${Math.min(5, 5 - index)}`}
							aria-hidden="true"
						/>
						<span>{part.label}</span>
						<strong>{format(part.value)}</strong>
						<span className="ts-visually-hidden">
							{locale === "ar" ? " من " : " of "}
							{formattedTotal}
						</span>
					</li>
				))}
			</ul>
		</div>
	);
}
