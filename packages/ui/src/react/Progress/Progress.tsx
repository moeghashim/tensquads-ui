"use client";

import {
	Progress as UiProgress,
	ProgressIndicator as UiProgressIndicator,
	ProgressLabel as UiProgressLabel,
	ProgressTrack as UiProgressTrack,
	ProgressValue as UiProgressValue,
} from "@ui-sdk/react/progress";
import type { ComponentProps, ReactNode } from "react";

export type ProgressTone = "default" | "success" | "danger";

function classes<State>(className: string | ((state: State) => string | undefined) | undefined, own: string) {
	return typeof className === "function"
		? (state: State) => [own, className(state)].filter(Boolean).join(" ")
		: [own, className].filter(Boolean).join(" ");
}

function resolveProgressLocale(locale: string | undefined): string | undefined {
	if (locale === "ar") return "ar-EG-u-nu-arab";
	if (locale === "en") return "en-US";
	return locale;
}

export type ProgressProps = ComponentProps<typeof UiProgress> & {
	tone?: ProgressTone;
	label?: ReactNode;
	showValue?: boolean;
};

export function Progress({
	tone = "default",
	label,
	showValue = true,
	locale,
	className,
	children,
	value,
	...props
}: ProgressProps) {
	const hasChildren = children !== undefined && children !== null;
	const indeterminate = value === null || value === undefined;
	return (
		<UiProgress
			{...props}
			value={value}
			locale={resolveProgressLocale(locale)}
			data-tone={tone}
			className={classes(className, `ts-progress ts-progress--${tone}`)}
		>
			{hasChildren ? (
				children
			) : (
				<>
					{label !== undefined && label !== null ? (
						<div className="ts-progress__head">
							<ProgressLabel>{label}</ProgressLabel>
							{showValue && !indeterminate ? <ProgressValue /> : null}
						</div>
					) : null}
					<ProgressTrack>
						<ProgressIndicator />
					</ProgressTrack>
				</>
			)}
		</UiProgress>
	);
}

export type ProgressLabelProps = ComponentProps<typeof UiProgressLabel>;

export function ProgressLabel({ className, ...props }: ProgressLabelProps) {
	return <UiProgressLabel {...props} className={classes(className, "ts-progress__label")} />;
}

export type ProgressValueProps = ComponentProps<typeof UiProgressValue>;

export function ProgressValue({ className, ...props }: ProgressValueProps) {
	return <UiProgressValue {...props} className={classes(className, "ts-progress__value")} />;
}

export type ProgressTrackProps = ComponentProps<typeof UiProgressTrack>;

export function ProgressTrack({ className, ...props }: ProgressTrackProps) {
	return <UiProgressTrack {...props} className={classes(className, "ts-progress__track")} />;
}

export type ProgressIndicatorProps = ComponentProps<typeof UiProgressIndicator>;

export function ProgressIndicator({ className, ...props }: ProgressIndicatorProps) {
	return <UiProgressIndicator {...props} className={classes(className, "ts-progress__indicator")} />;
}
