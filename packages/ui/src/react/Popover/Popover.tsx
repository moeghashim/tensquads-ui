"use client";

import {
	createPopoverController,
	Popover as UiPopover,
	PopoverArrow as UiPopoverArrow,
	PopoverClose as UiPopoverClose,
	PopoverContent as UiPopoverContent,
	PopoverDescription as UiPopoverDescription,
	PopoverShortcut as UiPopoverShortcut,
	PopoverTitle as UiPopoverTitle,
	PopoverTrigger as UiPopoverTrigger,
} from "@ui-sdk/react/popover";
import type { ComponentProps } from "react";

function classes<State>(className: string | ((state: State) => string | undefined) | undefined, own: string) {
	return typeof className === "function"
		? (state: State) => [own, className(state)].filter(Boolean).join(" ")
		: [own, className].filter(Boolean).join(" ");
}

export { createPopoverController };

export type PopoverProps = ComponentProps<typeof UiPopover>;
export const Popover = UiPopover;

export type PopoverTriggerProps = ComponentProps<typeof UiPopoverTrigger>;
export function PopoverTrigger({ className, ...props }: PopoverTriggerProps) {
	return <UiPopoverTrigger {...props} className={classes(className, "ts-popover__trigger")} />;
}

export type PopoverContentProps<Payload = unknown> = ComponentProps<typeof UiPopoverContent<Payload>>;
export function PopoverContent<Payload = unknown>({
	className,
	sideOffset = 8,
	...props
}: PopoverContentProps<Payload>) {
	return <UiPopoverContent {...props} sideOffset={sideOffset} className={classes(className, "ts-popover__content")} />;
}

export type PopoverTitleProps = ComponentProps<typeof UiPopoverTitle>;
export function PopoverTitle({ className, ...props }: PopoverTitleProps) {
	return <UiPopoverTitle {...props} className={classes(className, "ts-popover__title")} />;
}

export type PopoverDescriptionProps = ComponentProps<typeof UiPopoverDescription>;
export function PopoverDescription({ className, ...props }: PopoverDescriptionProps) {
	return <UiPopoverDescription {...props} className={classes(className, "ts-popover__description")} />;
}

export type PopoverCloseProps = ComponentProps<typeof UiPopoverClose>;
export function PopoverClose({ className, ...props }: PopoverCloseProps) {
	return <UiPopoverClose {...props} className={classes(className, "ts-popover__close")} />;
}

export type PopoverArrowProps = ComponentProps<typeof UiPopoverArrow>;
export function PopoverArrow({ className, ...props }: PopoverArrowProps) {
	return <UiPopoverArrow {...props} className={classes(className, "ts-popover__arrow")} />;
}

export type PopoverShortcutProps = ComponentProps<typeof UiPopoverShortcut>;
export function PopoverShortcut({ className, ...props }: PopoverShortcutProps) {
	return <UiPopoverShortcut {...props} className={classes(className, "ts-popover__shortcut")} />;
}
