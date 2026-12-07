"use client";

import { type ChangeDetails, createChange, definePrimitive, isRTL } from "@ui-sdk/core";
import { createParts } from "@ui-sdk/react/primitive";
import type { ComponentProps, ReactNode } from "react";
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

type BranchSwitcherReason = "arrow-key" | "click" | "imperative";

type BranchSwitcherPrimitiveOptions = {
	value?: number;
	defaultValue?: number;
	total: number;
	disabled?: boolean;
	onValueChange?: (value: number, details: ChangeDetails<BranchSwitcherReason> & BranchChangeDetails) => void;
};

type BranchSwitcherState = {
	value: number;
	total: number;
	disabled: boolean;
};

function clamp(value: number, total: number): number {
	const safeTotal = Math.max(1, Math.floor(total));
	return Math.min(safeTotal, Math.max(1, Math.floor(value)));
}

function formatNumber(value: number, locale: Locale): string {
	return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US").format(value);
}

function isSideDisabled(state: BranchSwitcherState, side: BranchDirection): boolean {
	const current = clamp(state.value, state.total);
	return state.disabled || (side === "prev" ? current <= 1 : current >= state.total);
}

const branchSwitcher = definePrimitive({
	name: "branch-switcher",
	options: {
		value: "number",
		defaultValue: "number",
		total: "number",
		disabled: "boolean",
		onValueChange: "callback",
	},
	controlled: ["value"],
	state: (options: BranchSwitcherPrimitiveOptions): BranchSwitcherState => {
		const total = Math.max(1, Math.floor(options.total));
		return {
			value: clamp(options.value ?? options.defaultValue ?? 1, total),
			total,
			disabled: options.disabled ?? false,
		};
	},
	sync: (options: BranchSwitcherPrimitiveOptions) => {
		const total = Math.max(1, Math.floor(options.total));
		return {
			total,
			disabled: options.disabled ?? false,
			...(options.value === undefined ? {} : { value: clamp(options.value, total) }),
		};
	},
	api: (context) => {
		const change = createChange(context);
		let focusedSide: BranchDirection | null = null;

		const activeSide = (): BranchDirection | null => {
			for (const side of ["prev", "next"] as const) {
				const el = context.element(side) as HTMLButtonElement | undefined;
				if (el && el.ownerDocument.activeElement === el) {
					return side;
				}
			}
			return null;
		};

		const recoverFocus = () => {
			const state = context.store.get();
			const currentActive = activeSide();
			const lostSide =
				currentActive && isSideDisabled(state, currentActive)
					? currentActive
					: focusedSide && isSideDisabled(state, focusedSide)
						? focusedSide
						: null;
			if (!lostSide) return;
			focusedSide = null;
			const lostEl = context.element(lostSide) as HTMLButtonElement | undefined;
			if (!lostEl) return;
			const doc = lostEl.ownerDocument;
			if (doc.activeElement !== lostEl && doc.activeElement !== doc.body) return;
			const otherSide: BranchDirection = lostSide === "prev" ? "next" : "prev";
			if (isSideDisabled(state, otherSide)) return;
			const otherEl = context.element(otherSide) as HTMLButtonElement | undefined;
			if (otherEl) {
				otherEl.disabled = false;
				otherEl.focus();
			}
		};

		const unsubscribe = context.store.subscribe(recoverFocus);
		context.onDestroy(unsubscribe);

		const step = (direction: BranchDirection, reason: BranchSwitcherReason, event?: Event) => {
			const state = context.store.get();
			if (state.disabled) return false;
			const current = clamp(state.value, state.total);
			const next = direction === "prev" ? current - 1 : current + 1;
			if (next < 1 || next > state.total) return false;
			const active = activeSide();
			if (active) focusedSide = active;
			return change("value", next, { reason, event, direction });
		};

		return {
			step,
			previous: (event?: Event) => step("prev", "imperative", event),
			next: (event?: Event) => step("next", "imperative", event),
			trackFocus: (side: BranchDirection) => {
				focusedSide = side;
			},
			trackBlur: (side: BranchDirection, el?: HTMLButtonElement) => {
				if (focusedSide === side && !el?.disabled) {
					focusedSide = null;
				}
			},
		};
	},
	slots: (slot) => ({
		root: slot<{ label: string }>({
			props: { label: "string" },
			role: "group",
			attrs: (_state, { props }) => ({
				"aria-label": props.label,
			}),
			on: {
				keydown: (event, { el, api, store }) => {
					if (!el || event.defaultPrevented || store.get().disabled) return;
					if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
					if (event.altKey || event.ctrlKey || event.metaKey) return;
					const prevKey = isRTL(el) ? "ArrowRight" : "ArrowLeft";
					event.preventDefault();
					api.step(event.key === prevKey ? "prev" : "next", "arrow-key", event);
				},
			},
		}),
		prev: slot<{ label: string }>({
			props: { label: "string" },
			attrs: (state, { props }) => ({
				type: "button",
				disabled: isSideDisabled(state, "prev") ? "" : undefined,
				"aria-label": props.label,
			}),
			press: ({ api }, event) => {
				api.step("prev", "click", event);
			},
			bind: (el, { api }) => {
				if (el.ownerDocument.activeElement === el) {
					api.trackFocus("prev");
				}
			},
			on: {
				focus: (_event, { api }) => {
					api.trackFocus("prev");
				},
				blur: (_event, { el, api }) => {
					api.trackBlur("prev", el as HTMLButtonElement | undefined);
				},
			},
		}),
		count: slot<Record<never, never>, { current: number; total: number }>({
			state: (state) => ({
				current: clamp(state.value, state.total),
				total: state.total,
			}),
			attrs: () => ({
				"aria-live": "polite",
			}),
		}),
		next: slot<{ label: string }>({
			props: { label: "string" },
			attrs: (state, { props }) => ({
				type: "button",
				disabled: isSideDisabled(state, "next") ? "" : undefined,
				"aria-label": props.label,
			}),
			press: ({ api }, event) => {
				api.step("next", "click", event);
			},
			bind: (el, { api }) => {
				if (el.ownerDocument.activeElement === el) {
					api.trackFocus("next");
				}
			},
			on: {
				focus: (_event, { api }) => {
					api.trackFocus("next");
				},
				blur: (_event, { el, api }) => {
					api.trackBlur("next", el as HTMLButtonElement | undefined);
				},
			},
		}),
	}),
	agent: {
		actions: ["previous", "next"],
	},
});

const { Root, Prev, Count, Next } = createParts(branchSwitcher, {
	root: "div",
	prev: "button",
	count: "span",
	next: "button",
});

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
	value,
	defaultValue = 1,
	total,
	onValueChange,
	disabled = false,
	locale = "en",
	labels,
	className,
	"aria-label": ariaLabel,
	...props
}: BranchSwitcherProps) {
	const ar = locale === "ar";
	const groupLabel = ariaLabel ?? labels?.group ?? (ar ? "نسخ الرد" : "Reply versions");
	const previousLabel = labels?.previous ?? (ar ? "النسخة السابقة" : "Previous version");
	const nextLabel = labels?.next ?? (ar ? "النسخة التالية" : "Next version");

	return (
		<Root
			{...props}
			value={value}
			defaultValue={value === undefined ? defaultValue : undefined}
			total={total}
			disabled={disabled}
			onValueChange={
				onValueChange ? (next, details) => onValueChange(next, { direction: details.direction }) : undefined
			}
			label={groupLabel}
			className={["ts-branch-switcher", className].filter(Boolean).join(" ")}
		>
			<Prev label={previousLabel} className="ts-branch-switcher__btn ts-motion-press">
				<ChevronPrev />
			</Prev>
			<Count className="ts-branch-switcher__count">
				{({ current, total: safeTotal }) =>
					labels?.formatCount?.(current, safeTotal) ??
					(ar
						? `${formatNumber(current, locale)} من ${formatNumber(safeTotal, locale)}`
						: `${formatNumber(current, locale)} of ${formatNumber(safeTotal, locale)}`)
				}
			</Count>
			<Next label={nextLabel} className="ts-branch-switcher__btn ts-motion-press">
				<ChevronNext />
			</Next>
		</Root>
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
