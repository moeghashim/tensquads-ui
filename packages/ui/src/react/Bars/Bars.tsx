import type { CSSProperties } from "react";
import { useRevealOnce } from "../internal/motion/useRevealOnce.js";
import { Tooltip, TooltipContent, TooltipTrigger } from "../Tooltip/Tooltip.js";

export type BarsRow = { label: string; value: number; display: string; tone?: "default" | "info" };
export type BarsProps = { rows: BarsRow[]; style?: "ranked" | "progress"; caption?: string };

export function Bars({ rows, style = "ranked", caption }: BarsProps) {
	const { ref, pending, visible } = useRevealOnce<HTMLOListElement>();
	const sortedRows = [...rows].sort((a, b) => b.value - a.value);
	const max = Math.max(0, ...sortedRows.map(({ value }) => value)) || 1;
	return (
		<div className={`ts-bars ts-bars--${style}`} data-slot="bars">
			<ol ref={ref} className="ts-bars__list">
				{sortedRows.slice(0, 8).map((row, index) => (
					<li className="ts-bars__row" key={row.label}>
						<div className="ts-bars__labels">
							<span>{row.label}</span>
							<span>{row.display}</span>
						</div>
						<Tooltip>
							<TooltipTrigger
								render={
									<button
										type="button"
										className="ts-bars__track"
										aria-label={`${row.label}: ${row.display}`}
									/>
								}
							>
								<span
									className={
										row.tone === "info"
											? "ts-bars__fill ts-bars__fill--info ts-motion-reveal ts-motion-reveal--inline"
											: "ts-bars__fill ts-motion-reveal ts-motion-reveal--inline"
									}
									data-ts-pending={pending ? "" : undefined}
									data-ts-play={visible ? "" : undefined}
									style={
										{ inlineSize: `${(row.value / max) * 100}%`, "--motion-order": index } as CSSProperties
									}
								/>
							</TooltipTrigger>
							<TooltipContent>
								{row.label}: {row.display}
							</TooltipContent>
						</Tooltip>
					</li>
				))}
			</ol>
			{caption && <p className="ts-bars__caption">{caption}</p>}
		</div>
	);
}
