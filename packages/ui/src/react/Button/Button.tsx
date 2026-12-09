"use client";

import { Button as UiButton } from "@ui-sdk/react/button";
import type { ComponentProps } from "react";

export type ButtonVariant = "solid" | "soft" | "outline" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export type ButtonProps = ComponentProps<typeof UiButton> & {
	variant?: ButtonVariant;
	size?: ButtonSize;
	pill?: boolean;
	iconOnly?: boolean;
};

export function Button({
	variant = "solid",
	size = "md",
	pill = false,
	iconOnly = false,
	className,
	children,
	...props
}: ButtonProps) {
	if (iconOnly && !props["aria-label"]) {
		throw new Error("Button requires aria-label when iconOnly is true");
	}

	const classes = [
		"ts-button",
		"ts-motion-press",
		`ts-button--${variant}`,
		`ts-button--${size}`,
		pill && "ts-button--pill",
		iconOnly && "ts-button--icon-only",
	]
		.filter(Boolean)
		.join(" ");

	const customChildren = typeof children === "function" || typeof props.render === "function";

	return (
		<UiButton
			{...props}
			className={
				typeof className === "function"
					? (state) => [classes, className(state)].filter(Boolean).join(" ")
					: [classes, className].filter(Boolean).join(" ")
			}
		>
			{customChildren
				? children
				: (state) => (
						<span className="ts-motion-swap ts-button__swap">
							<span className="ts-button__content" data-ts-off={state.pending ? "" : undefined}>
								{children}
							</span>
							<span
								className="ts-button__spinner ts-motion-loading"
								aria-hidden="true"
								data-ts-off={state.pending ? undefined : ""}
							/>
						</span>
					)}
		</UiButton>
	);
}
