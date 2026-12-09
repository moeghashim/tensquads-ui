"use client";

import {
	createCheckboxController,
	createCheckboxGroupController,
	Checkbox as UiCheckbox,
	CheckboxGroup as UiCheckboxGroup,
	CheckboxIndicator as UiCheckboxIndicator,
} from "@ui-sdk/react/checkbox";
import type { ComponentProps } from "react";

export type CheckboxProps = ComponentProps<typeof UiCheckbox>;
export type CheckboxGroupProps<T extends string = string> = ComponentProps<typeof UiCheckboxGroup<T>>;
export type CheckboxIndicatorProps = ComponentProps<typeof UiCheckboxIndicator>;

export { createCheckboxController, createCheckboxGroupController };

export function Checkbox(props: CheckboxProps) {
	return <UiCheckbox {...props} className={joinClassName("ts-checkbox", props.className)} />;
}

export function CheckboxGroup<T extends string = string>(props: CheckboxGroupProps<T>) {
	return <UiCheckboxGroup {...props} className={joinClassName("ts-checkbox-group", props.className)} />;
}

export function CheckboxIndicator({ children, ...props }: CheckboxIndicatorProps) {
	return (
		<UiCheckboxIndicator {...props} className={joinClassName("ts-checkbox__indicator", props.className)}>
			{children !== undefined
				? children
				: (state) => (
						<svg
							aria-hidden="true"
							viewBox="0 0 16 16"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
						>
							{state.indeterminate ? (
								<path data-ts-stroke="" pathLength={1} d="M3.5 8h9" />
							) : (
								<path data-ts-stroke="" pathLength={1} d="M3.5 8.5l3 3 6-7" />
							)}
						</svg>
					)}
		</UiCheckboxIndicator>
	);
}

function joinClassName<S>(
	base: string,
	className: string | ((state: S) => string | undefined) | undefined,
): string | ((state: S) => string) {
	if (typeof className === "function") return (state) => [base, className(state)].filter(Boolean).join(" ");
	return [base, className].filter(Boolean).join(" ");
}
