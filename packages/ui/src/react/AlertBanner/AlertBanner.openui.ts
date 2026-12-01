"use client";

import { useFormName, useIsStreaming, useTriggerAction } from "@openuidev/react-lang";
import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { defineComponent } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Button } from "../Button/Button.js";
import { AlertBanner } from "./AlertBanner.js";

const alertBannerPropsSchema = z.object({
	tone: z.enum(["info", "success", "warning", "danger"]).default("info").describe("Status tone of the banner"),
	title: z.string().min(1).describe("Short banner heading"),
	description: z.string().min(1).nullable().optional().describe("Optional supporting explanation"),
	actionLabel: z.string().min(1).nullable().optional().describe("Optional button label for a primary action"),
	dismissible: z.boolean().optional().describe("Whether the banner can be dismissed"),
});

function AlertBannerOpenUIView({ props }: { props: z.infer<typeof alertBannerPropsSchema> }) {
	const locale = useContext(OpenUILocaleContext);
	const triggerAction = useTriggerAction();
	const formName = useFormName();
	const isStreaming = useIsStreaming();
	const label = props.actionLabel;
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
						disabled: isStreaming,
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
		dismissible: props.dismissible && !isStreaming,
		onDismiss: () => {
			triggerAction(locale === "ar" ? "إغلاق" : "Dismiss", formName ?? "AlertBanner", {
				type: "AlertBannerDismiss",
			});
		},
		locale,
	});
}

export const AlertBannerOpenUI = defineComponent({
	name: "AlertBanner",
	description:
		"An inline status or alert banner with tone, title, description, optional action, and optional dismiss.",
	props: alertBannerPropsSchema,
	component: ({ props }) => {
		const parsed = alertBannerPropsSchema.safeParse(props);
		return parsed.success ? createElement(AlertBannerOpenUIView, { props: parsed.data }) : null;
	},
});

registerComponent(AlertBannerOpenUI);
