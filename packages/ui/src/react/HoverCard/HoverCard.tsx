"use client";

import {
	createHoverCardController,
	HoverCard as UiHoverCard,
	HoverCardArrow as UiHoverCardArrow,
	HoverCardContent as UiHoverCardContent,
	HoverCardTrigger as UiHoverCardTrigger,
} from "@ui-sdk/react/hover-card";
import type { ComponentProps } from "react";

function classes<State>(className: string | ((state: State) => string | undefined) | undefined, own: string) {
	return typeof className === "function"
		? (state: State) => [own, className(state)].filter(Boolean).join(" ")
		: [own, className].filter(Boolean).join(" ");
}

export { createHoverCardController };

export type HoverCardProps = ComponentProps<typeof UiHoverCard>;
export const HoverCard = UiHoverCard;

export type HoverCardTriggerProps = ComponentProps<typeof UiHoverCardTrigger>;
export function HoverCardTrigger({ className, ...props }: HoverCardTriggerProps) {
	return <UiHoverCardTrigger {...props} className={classes(className, "ts-hover-card__trigger")} />;
}

export type HoverCardContentProps<Payload = unknown> = ComponentProps<typeof UiHoverCardContent<Payload>>;
export function HoverCardContent<Payload = unknown>({
	className,
	sideOffset = 8,
	...props
}: HoverCardContentProps<Payload>) {
	return (
		<UiHoverCardContent {...props} sideOffset={sideOffset} className={classes(className, "ts-hover-card__content")} />
	);
}

export type HoverCardArrowProps = ComponentProps<typeof UiHoverCardArrow>;
export function HoverCardArrow({ className, ...props }: HoverCardArrowProps) {
	return <UiHoverCardArrow {...props} className={classes(className, "ts-hover-card__arrow")} />;
}
