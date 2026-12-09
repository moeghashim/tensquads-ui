"use client";

import {
	confirm,
	createAlertDialogController,
	createConfirm,
	AlertDialog as UiAlertDialog,
	AlertDialogBackdrop as UiAlertDialogBackdrop,
	AlertDialogClose as UiAlertDialogClose,
	AlertDialogContent as UiAlertDialogContent,
	AlertDialogDescription as UiAlertDialogDescription,
	AlertDialogShortcut as UiAlertDialogShortcut,
	AlertDialogTitle as UiAlertDialogTitle,
	AlertDialogTrigger as UiAlertDialogTrigger,
} from "@ui-sdk/react/alert-dialog";
import type { ComponentProps } from "react";

function classes<State>(className: string | ((state: State) => string | undefined) | undefined, own: string) {
	return typeof className === "function"
		? (state: State) => [own, className(state)].filter(Boolean).join(" ")
		: [own, className].filter(Boolean).join(" ");
}

export { confirm, createAlertDialogController, createConfirm };

export type AlertDialogProps = ComponentProps<typeof UiAlertDialog>;
export const AlertDialog = UiAlertDialog;

export type AlertDialogTriggerProps = ComponentProps<typeof UiAlertDialogTrigger>;
export function AlertDialogTrigger({ className, ...props }: AlertDialogTriggerProps) {
	return <UiAlertDialogTrigger {...props} className={classes(className, "ts-alert-dialog__trigger")} />;
}

export type AlertDialogBackdropProps = ComponentProps<typeof UiAlertDialogBackdrop>;
export function AlertDialogBackdrop({ className, ...props }: AlertDialogBackdropProps) {
	return <UiAlertDialogBackdrop {...props} className={classes(className, "ts-alert-dialog__backdrop")} />;
}

export type AlertDialogContentProps<Payload = unknown> = ComponentProps<typeof UiAlertDialogContent<Payload>>;
export function AlertDialogContent<Payload = unknown>({ className, ...props }: AlertDialogContentProps<Payload>) {
	return <UiAlertDialogContent {...props} className={classes(className, "ts-alert-dialog__content")} />;
}

export type AlertDialogTitleProps = ComponentProps<typeof UiAlertDialogTitle>;
export function AlertDialogTitle({ className, ...props }: AlertDialogTitleProps) {
	return <UiAlertDialogTitle {...props} className={classes(className, "ts-alert-dialog__title")} />;
}

export type AlertDialogDescriptionProps = ComponentProps<typeof UiAlertDialogDescription>;
export function AlertDialogDescription({ className, ...props }: AlertDialogDescriptionProps) {
	return <UiAlertDialogDescription {...props} className={classes(className, "ts-alert-dialog__description")} />;
}

export type AlertDialogCloseProps = ComponentProps<typeof UiAlertDialogClose> & {
	"data-agent-confirm"?: string;
};
export function AlertDialogClose({ className, ...props }: AlertDialogCloseProps) {
	return <UiAlertDialogClose {...props} className={classes(className, "ts-alert-dialog__close")} />;
}

export type AlertDialogShortcutProps = ComponentProps<typeof UiAlertDialogShortcut>;
export function AlertDialogShortcut({ className, ...props }: AlertDialogShortcutProps) {
	return <UiAlertDialogShortcut {...props} className={classes(className, "ts-alert-dialog__shortcut")} />;
}
