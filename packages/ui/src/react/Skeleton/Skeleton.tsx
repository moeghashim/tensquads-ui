"use client";

import type { CSSProperties, HTMLAttributes, ReactNode } from "react";

export type SkeletonVariant = "text" | "title" | "circle" | "rect";

function toCssLength(value: string | number | undefined): string | undefined {
	if (value === undefined) return undefined;
	return typeof value === "number" ? `${value}px` : value;
}

export type SkeletonProps = HTMLAttributes<HTMLSpanElement> & {
	variant?: SkeletonVariant;
	lines?: number;
	width?: string | number;
	height?: string | number;
	label?: string;
};

export function Skeleton({
	variant = "text",
	lines = 1,
	width,
	height,
	label,
	className,
	style,
	...props
}: SkeletonProps) {
	const count = Math.max(1, Math.floor(lines));
	const dimensions = {
		...style,
		...(width !== undefined ? { "--ts-skeleton-width": toCssLength(width) } : null),
		...(height !== undefined ? { "--ts-skeleton-height": toCssLength(height) } : null),
	} as CSSProperties;

	const a11yProps = label
		? { role: "status" as const, "aria-label": label, "aria-busy": true as const }
		: { "aria-hidden": true as const };

	if (count > 1 && variant === "text") {
		const lineIds = Array.from({ length: count }, (_, index) => `line-${index + 1}`);
		return (
			<span
				{...a11yProps}
				{...props}
				data-slot="skeleton-group"
				className={["ts-skeleton-group", className].filter(Boolean).join(" ")}
				style={dimensions}
			>
				{lineIds.map((id, index) => (
					<span
						key={id}
						aria-hidden="true"
						data-slot="skeleton"
						data-variant="text"
						data-tail={index === count - 1 ? "" : undefined}
						className="ts-skeleton ts-skeleton--text"
					/>
				))}
			</span>
		);
	}

	return (
		<span
			{...a11yProps}
			{...props}
			data-slot="skeleton"
			data-variant={variant}
			className={["ts-skeleton", `ts-skeleton--${variant}`, className].filter(Boolean).join(" ")}
			style={dimensions}
		/>
	);
}

export type SkeletonResolveProps = HTMLAttributes<HTMLDivElement> & {
	loading: boolean;
	fallback: ReactNode;
	label?: string;
	children: ReactNode;
};

export function SkeletonResolve({ loading, fallback, label, children, className, ...props }: SkeletonResolveProps) {
	return (
		<div
			{...props}
			data-slot="skeleton-resolve"
			data-ts-resolving={loading ? "" : undefined}
			data-ts-resolved={!loading ? "" : undefined}
			aria-busy={loading || undefined}
			className={["ts-skeleton-resolve", "ts-motion-resolve", className].filter(Boolean).join(" ")}
		>
			{loading && label ? (
				<span className="ts-motion-sr-text" role="status">
					{label}
				</span>
			) : null}
			<div className="ts-skeleton-resolve__fallback" data-ts-skeleton="" aria-hidden="true">
				{fallback}
			</div>
			<div
				className="ts-skeleton-resolve__content"
				data-ts-content=""
				aria-hidden={loading || undefined}
				inert={loading || undefined}
			>
				{children}
			</div>
		</div>
	);
}
