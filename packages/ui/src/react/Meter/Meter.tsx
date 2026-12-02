"use client";

import {
	Meter as UiMeter,
	MeterIndicator as UiMeterIndicator,
	MeterLabel as UiMeterLabel,
	MeterTrack as UiMeterTrack,
	MeterValue as UiMeterValue,
} from "@ui-sdk/react/meter";
import type { ComponentProps, ReactNode } from "react";

export type MeterTone = "neutral" | "success" | "warning" | "danger";

function classes<State>(className: string | ((state: State) => string | undefined) | undefined, own: string) {
	return typeof className === "function"
		? (state: State) => [own, className(state)].filter(Boolean).join(" ")
		: [own, className].filter(Boolean).join(" ");
}

function resolveMeterLocale(locale: string | undefined): string | undefined {
	if (locale === "ar") return "ar-EG-u-nu-arab";
	if (locale === "en") return "en-US";
	return locale;
}

function resolveMeterTone({
	tone,
	value,
	min = 0,
	max = 100,
	low,
	high,
	optimum,
}: {
	tone?: MeterTone;
	value: number;
	min?: number;
	max?: number;
	low?: number;
	high?: number;
	optimum?: number;
}): MeterTone {
	if (tone !== undefined) return tone;
	if (low === undefined && high === undefined && optimum === undefined) return "neutral";

	const effectiveMin = min;
	const effectiveMax = Math.max(effectiveMin, max);
	const clampedValue = Math.min(effectiveMax, Math.max(effectiveMin, value));
	const effectiveLow = low !== undefined ? Math.min(effectiveMax, Math.max(effectiveMin, low)) : effectiveMin;
	const effectiveHigh = high !== undefined ? Math.min(effectiveMax, Math.max(effectiveLow, high)) : effectiveMax;
	const effectiveOptimum =
		optimum !== undefined
			? Math.min(effectiveMax, Math.max(effectiveMin, optimum))
			: (effectiveMin + effectiveMax) / 2;

	const region = (n: number) => {
		if (n < effectiveLow) return 0;
		if (n > effectiveHigh) return 2;
		return 1;
	};

	const distance = Math.abs(region(clampedValue) - region(effectiveOptimum));
	if (distance === 0) return "success";
	if (distance === 1) return "warning";
	return "danger";
}

export type MeterProps = ComponentProps<typeof UiMeter> & {
	low?: number;
	high?: number;
	optimum?: number;
	tone?: MeterTone;
	label?: ReactNode;
	note?: ReactNode;
	showValue?: boolean;
};

export function Meter({
	low,
	high,
	optimum,
	tone,
	label,
	note,
	showValue = true,
	locale,
	className,
	children,
	value,
	min = 0,
	max = 100,
	...props
}: MeterProps) {
	const hasChildren = children !== undefined && children !== null;
	const resolvedTone = resolveMeterTone({ tone, value, min, max, low, high, optimum });
	return (
		<UiMeter
			{...props}
			value={value}
			min={min}
			max={max}
			locale={resolveMeterLocale(locale)}
			data-tone={resolvedTone}
			className={classes(className, `ts-meter ts-meter--${resolvedTone}`)}
		>
			{hasChildren ? (
				children
			) : (
				<>
					{label !== undefined && label !== null ? (
						<div className="ts-meter__head">
							<MeterLabel>{label}</MeterLabel>
							{showValue ? <MeterValue /> : null}
						</div>
					) : null}
					<MeterTrack>
						<MeterIndicator />
					</MeterTrack>
					{note !== undefined && note !== null ? <span className="ts-meter__note">{note}</span> : null}
				</>
			)}
		</UiMeter>
	);
}

export type MeterLabelProps = ComponentProps<typeof UiMeterLabel>;

export function MeterLabel({ className, ...props }: MeterLabelProps) {
	return <UiMeterLabel {...props} className={classes(className, "ts-meter__label")} />;
}

export type MeterValueProps = ComponentProps<typeof UiMeterValue>;

export function MeterValue({ className, ...props }: MeterValueProps) {
	return <UiMeterValue {...props} className={classes(className, "ts-meter__value")} />;
}

export type MeterTrackProps = ComponentProps<typeof UiMeterTrack>;

export function MeterTrack({ className, ...props }: MeterTrackProps) {
	return <UiMeterTrack {...props} className={classes(className, "ts-meter__track")} />;
}

export type MeterIndicatorProps = ComponentProps<typeof UiMeterIndicator>;

export function MeterIndicator({ className, ...props }: MeterIndicatorProps) {
	return <UiMeterIndicator {...props} className={classes(className, "ts-meter__indicator")} />;
}
