import { Button as UiButton } from "@ui-sdk/react/button";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";
import { useState } from "react";
import type { Locale } from "../../schemas/index.js";

export type BranchDirection = "prev" | "next";

export type BranchChangeDetails = {
	direction: BranchDirection;
};

export type BranchSwitcherLabels = {
	group?: string;
	previous?: string;
	next?: string;
	formatCount?: (current: number, total: number) => string;
};

export type BranchSwitcherProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> & {
	value?: number;
	defaultValue?: number;
	total: number;
	onValueChange?: (value: number, details: BranchChangeDetails) => void;
	disabled?: boolean;
	locale?: Locale;
	labels?: BranchSwitcherLabels;
};

function clamp(value: number, total: number): number {
	const safeTotal = Math.max(1, Math.floor(total));
	return Math.min(safeTotal, Math.max(1, Math.floor(value)));
}

function formatNumber(value: number, locale: Locale): string {
	return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US").format(value);
}

function ChevronPrev() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.8"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d="m14.5 6-6 6 6 6" />
		</svg>
	);
}

function ChevronNext() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.8"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d="m9.5 6 6 6-6 6" />
		</svg>
	);
}

export function BranchSwitcher({
	value: controlledValue,
	defaultValue = 1,
	total,
	onValueChange,
	disabled = false,
	locale = "en",
	labels,
	className,
	onKeyDown,
	...props
}: BranchSwitcherProps) {
	const safeTotal = Math.max(1, Math.floor(total));
	const [uncontrolledValue, setUncontrolledValue] = useState(() => clamp(defaultValue, safeTotal));
	const current = clamp(controlledValue ?? uncontrolledValue, safeTotal);
	const ar = locale === "ar";
	const copy = {
		group: labels?.group ?? (ar ? "نسخ الرد" : "Reply versions"),
		previous: labels?.previous ?? (ar ? "النسخة السابقة" : "Previous version"),
		next: labels?.next ?? (ar ? "النسخة التالية" : "Next version"),
		count:
			labels?.formatCount?.(current, safeTotal) ??
			(ar
				? `${formatNumber(current, locale)} من ${formatNumber(safeTotal, locale)}`
				: `${formatNumber(current, locale)} of ${formatNumber(safeTotal, locale)}`),
	};

	const step = (direction: BranchDirection) => {
		if (disabled) return;
		const next = direction === "prev" ? current - 1 : current + 1;
		if (next < 1 || next > safeTotal) return;
		if (controlledValue === undefined) setUncontrolledValue(next);
		onValueChange?.(next, { direction });
	};

	const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		onKeyDown?.(event);
		if (event.defaultPrevented || disabled) return;
		if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
		const isRtl = typeof window !== "undefined" && window.getComputedStyle(event.currentTarget).direction === "rtl";
		const prevKey = isRtl ? "ArrowRight" : "ArrowLeft";
		event.preventDefault();
		step(event.key === prevKey ? "prev" : "next");
	};

	return (
		// biome-ignore lint/a11y/useSemanticElements: Non-form button group uses ARIA group role.
		<div
			{...props}
			role="group"
			aria-label={props["aria-label"] ?? copy.group}
			data-slot="branch-switcher"
			className={["ts-branch-switcher", className].filter(Boolean).join(" ")}
			onKeyDown={handleKeyDown}
		>
			<UiButton
				type="button"
				disabled={disabled || current <= 1}
				aria-label={copy.previous}
				data-slot="branch-prev"
				className="ts-branch-switcher__btn ts-motion-press"
				onClick={() => step("prev")}
			>
				<ChevronPrev />
			</UiButton>
			<span className="ts-branch-switcher__count" aria-live="polite" data-slot="branch-count">
				{copy.count}
			</span>
			<UiButton
				type="button"
				disabled={disabled || current >= safeTotal}
				aria-label={copy.next}
				data-slot="branch-next"
				className="ts-branch-switcher__btn ts-motion-press"
				onClick={() => step("next")}
			>
				<ChevronNext />
			</UiButton>
		</div>
	);
}

export type BranchSwitcherContentProps = ComponentProps<"div"> & {
	branchKey: string | number;
	direction?: BranchDirection;
	children?: ReactNode;
};

export function BranchSwitcherContent({
	branchKey,
	direction = "next",
	children,
	className,
	...props
}: BranchSwitcherContentProps) {
	return (
		<div
			{...props}
			key={branchKey}
			data-slot="branch-content"
			data-direction={direction}
			className={["ts-branch-content", className].filter(Boolean).join(" ")}
		>
			{children}
		</div>
	);
}
