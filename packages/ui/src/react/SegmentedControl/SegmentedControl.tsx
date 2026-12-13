"use client";

import {
	SegmentedControl as UiSegmentedControl,
	SegmentedControlIndicator as UiSegmentedControlIndicator,
	SegmentedControlItem as UiSegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import { type ComponentProps, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { animateLayoutFromRect, stopLayoutMotion } from "../internal/motion/layout.js";

export type SegmentedControlProps = ComponentProps<typeof UiSegmentedControl>;
export type SegmentedControlItemProps = ComponentProps<typeof UiSegmentedControlItem>;
export type SegmentedControlIndicatorProps = ComponentProps<typeof UiSegmentedControlIndicator>;

export function SegmentedControl({
	className,
	ref,
	value,
	defaultValue,
	onValueChange,
	controller,
	...props
}: SegmentedControlProps) {
	const rootRef = useRef<HTMLDivElement | null>(null);
	const uncontrolled = value === undefined && controller === undefined;
	const [localValue, setLocalValue] = useState(defaultValue);

	useEffect(() => {
		const scope = rootRef.current;
		return () => {
			if (scope) stopLayoutMotion(scope);
		};
	}, []);

	return (
		<UiSegmentedControl
			{...props}
			ref={(node) => {
				rootRef.current = node;
				if (typeof ref === "function") ref(node);
				else if (ref && "current" in ref) ref.current = node;
			}}
			controller={controller}
			defaultValue={uncontrolled ? undefined : defaultValue}
			value={uncontrolled ? localValue : value}
			onValueChange={(next, details) => {
				const commit = () => {
					onValueChange?.(next, details);
					if (!details.canceled && uncontrolled) setLocalValue(next ?? undefined);
				};
				const scope = rootRef.current;
				const indicator = scope?.querySelector<HTMLElement>(
					'[data-slot="segmented-control-indicator"][data-ts-layout-key]',
				);
				if (!scope || !indicator || details.reason === "reset") return commit();
				const from = indicator.getBoundingClientRect();
				flushSync(commit);
				animateLayoutFromRect(indicator, from, scope);
			}}
			className={
				typeof className === "function"
					? (state) => `ts-segmented-control ${className(state) ?? ""}`
					: ["ts-segmented-control", className].filter(Boolean).join(" ")
			}
		/>
	);
}

export function SegmentedControlItem(props: SegmentedControlItemProps) {
	const className = props.className;
	return (
		<UiSegmentedControlItem
			{...props}
			className={
				typeof className === "function"
					? (state) => `ts-segmented-control__item ${className(state) ?? ""}`
					: ["ts-segmented-control__item", className].filter(Boolean).join(" ")
			}
		/>
	);
}

export function SegmentedControlIndicator(props: SegmentedControlIndicatorProps) {
	const className = props.className;
	return (
		<UiSegmentedControlIndicator
			data-ts-layout-key="segmented-indicator"
			{...props}
			className={
				typeof className === "function"
					? (state) => `ts-segmented-control__indicator ${className(state) ?? ""}`
					: ["ts-segmented-control__indicator", className].filter(Boolean).join(" ")
			}
		/>
	);
}
