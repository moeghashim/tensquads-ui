"use client";

import {
	createTimeInputController,
	TimeInput as UiTimeInput,
	TimeInputSegment as UiTimeInputSegment,
} from "@ui-sdk/react/time-input";
import type { ComponentProps } from "react";

export type TimeInputProps = ComponentProps<typeof UiTimeInput>;
export type TimeInputSegmentProps = ComponentProps<typeof UiTimeInputSegment>;

export { createTimeInputController };

function ClockIcon() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 16 16"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<circle cx="8" cy="8" r="6" />
			<path d="M8 4.5v3.5l2.5 1.5" />
		</svg>
	);
}

export function TimeInput({ children, className, ...props }: TimeInputProps) {
	return (
		<UiTimeInput {...props} className={joinClassName("ts-time-input", className)}>
			{children !== undefined
				? children
				: (state) => (
						<>
							<span className="ts-time-input__icon" aria-hidden="true">
								<ClockIcon />
							</span>
							<span className="ts-time-input__segments" dir="ltr">
								{state.segments.map((segment) => (
									<TimeInputSegment key={segment.key} segment={segment} />
								))}
							</span>
						</>
					)}
		</UiTimeInput>
	);
}

export function TimeInputSegment(props: TimeInputSegmentProps) {
	return <UiTimeInputSegment {...props} className={joinClassName("ts-time-input__segment", props.className)} />;
}

function joinClassName<S>(
	base: string,
	className: string | ((state: S) => string | undefined) | undefined,
): string | ((state: S) => string) {
	if (typeof className === "function") return (state) => [base, className(state)].filter(Boolean).join(" ");
	return [base, className].filter(Boolean).join(" ");
}
