"use client";

import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { ActionHandlerContext } from "../../openui/action-handler.js";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { AgentSlugSchema } from "../../schemas/index.js";
import { InsightCard } from "./InsightCard.js";

const InsightCardMetricSchema = z.object({
	value: z.string().min(1).describe("Formatted headline fact or metric value in neutral text"),
	label: z.string().min(1).describe("Short label explaining the metric"),
});

const InsightCardPropsSchema = z.object({
	title: z.string().min(1).describe("Short insight heading"),
	finding: z.string().min(1).describe("Evidence sentence supporting the insight"),
	metric: InsightCardMetricSchema.nullable().optional().describe("Optional neutral metric value and label"),
	squadmate: AgentSlugSchema.nullable().optional().describe("Optional squadmate slug who found the insight"),
	actionLabel: z
		.string()
		.min(1)
		.nullable()
		.optional()
		.describe("Optional toggle button label (accessible name stays fixed when pressed)"),
	appliedLabel: z
		.string()
		.min(1)
		.nullable()
		.optional()
		.describe("Optional visible label shown while the action is applied"),
	applied: z.boolean().nullable().optional().describe("Optional controlled applied state"),
	defaultApplied: z.boolean().nullable().optional().describe("Optional initial applied state"),
	locale: z
		.enum(["en", "ar"])
		.nullable()
		.optional()
		.describe("Locale for squadmate attribution and default applied text"),
});

function InsightCardOpenUIView({ props }: { props: z.infer<typeof InsightCardPropsSchema> }) {
	const contextLocale = useContext(OpenUILocaleContext);
	const onAction = useContext(ActionHandlerContext);
	const isStreaming = useIsStreaming();
	const locale = props.locale ?? contextLocale;

	return createElement(InsightCard, {
		title: props.title,
		finding: props.finding,
		metric: props.metric ?? undefined,
		squadmate: props.squadmate ?? undefined,
		actionLabel: props.actionLabel ?? undefined,
		appliedLabel: props.appliedLabel ?? undefined,
		applied: props.applied ?? undefined,
		defaultApplied: props.defaultApplied ?? undefined,
		disabled: isStreaming,
		locale,
		onAppliedChange: (nextApplied) => {
			const label = nextApplied
				? (props.actionLabel ?? props.title)
				: (props.appliedLabel ?? props.actionLabel ?? props.title);
			return onAction?.({
				type: "InsightCardAction",
				params: { title: props.title, applied: nextApplied },
				humanFriendlyMessage: label,
				formName: "InsightCard",
				formState: {},
			});
		},
	});
}

export const InsightCardOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "InsightCard",
	description:
		"A research finding card with title, evidence sentence, optional neutral metric, optional squadmate attribution, and an optional toggle action.",
	props: InsightCardPropsSchema,
	component: ({ props }) => {
		const parsed = InsightCardPropsSchema.safeParse(props);
		return parsed.success ? createElement(InsightCardOpenUIView, { props: parsed.data }) : null;
	},
});

registerComponent(InsightCardOpenUI);
