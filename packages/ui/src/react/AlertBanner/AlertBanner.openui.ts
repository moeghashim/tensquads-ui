"use client";

import { createElement, useContext, useRef, useState } from "react";
import type { z } from "zod/v4";
import { ActionHandlerContext } from "../../openui/action-handler.js";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { useFormName, useGetFieldValue, useTriggerAction } from "../../openui/react-lang.js";
import { registerComponent } from "../../openui/registration-store.js";
import { UnsentContext, useControlsDisabled, useUnsent } from "../../openui/unfinished.js";
import { Button } from "../Button/Button.js";
import { AlertBanner } from "./AlertBanner.js";
import { AlertBannerOpenUISpec, alertBannerPropsSchema } from "./AlertBanner.openui.schema.js";

function AlertBannerOpenUIView({ props }: { props: z.infer<typeof alertBannerPropsSchema> }) {
	const locale = useContext(OpenUILocaleContext);
	const onAction = useContext(ActionHandlerContext);
	const triggerAction = useTriggerAction();
	const formName = useFormName();
	const getFieldValue = useGetFieldValue();
	const controlsDisabled = useControlsDisabled();
	const noteId = useContext(UnsentContext)?.noteId;
	const [open, setOpen] = useState(true);
	const pendingRef = useRef(false);
	const label = props.actionLabel;
	const unsent = useUnsent(open && Boolean(label || props.dismissible));
	return createElement(AlertBanner, {
		tone: props.tone,
		title: props.title,
		description: props.description ?? undefined,
		action: label
			? createElement(
					Button,
					{
						variant: "soft",
						size: "sm",
						type: "button",
						"aria-describedby": noteId,
						disabled: controlsDisabled || unsent,
						onClick: () => {
							triggerAction(label, formName ?? "AlertBanner", {
								type: "AlertBannerAction",
								params: { label },
							});
						},
					},
					label,
				)
			: undefined,
		open,
		dismissible: props.dismissible && !controlsDisabled && !unsent,
		onDismiss: () => {
			if (pendingRef.current || !open) return;
			const event = {
				type: "AlertBannerDismiss",
				params: {},
				humanFriendlyMessage: locale === "ar" ? "إغلاق" : "Dismiss",
				formName: formName ?? "AlertBanner",
				formState: formName ? { [formName]: getFieldValue(undefined, formName) } : {},
			};
			try {
				const result = onAction?.(event);
				if (result && typeof result === "object" && "then" in result) {
					pendingRef.current = true;
					void Promise.resolve(result).then(
						(accepted) => {
							pendingRef.current = false;
							if (accepted !== false) setOpen(false);
						},
						() => {
							pendingRef.current = false;
						},
					);
					return;
				}
				if (result !== false) setOpen(false);
			} catch {
				pendingRef.current = false;
			}
		},
		locale,
	});
}

export const AlertBannerOpenUI: OpenUIComponentDefinition = defineComponent({
	...AlertBannerOpenUISpec,
	component: ({ props }) => {
		const parsed = alertBannerPropsSchema.safeParse(props);
		return parsed.success ? createElement(AlertBannerOpenUIView, { props: parsed.data }) : null;
	},
});

registerComponent(AlertBannerOpenUI);
