"use client";

import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext } from "react";
import type { z } from "zod/v4";
import { ActionHandlerContext } from "../../openui/action-handler.js";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useUnsent } from "../../openui/unfinished.js";
import { InsightCard } from "./InsightCard.js";
import { InsightCardOpenUISpec, InsightCardPropsSchema } from "./InsightCard.openui.schema.js";

function InsightCardOpenUIView({ props }: { props: z.infer<typeof InsightCardPropsSchema> }) {
	const contextLocale = useContext(OpenUILocaleContext);
	const onAction = useContext(ActionHandlerContext);
	const isStreaming = useIsStreaming();
	const unsent = useUnsent(Boolean(props.actionLabel));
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
		disabled: isStreaming || unsent,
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
	...InsightCardOpenUISpec,
	component: ({ props }) => {
		const parsed = InsightCardPropsSchema.safeParse(props);
		return parsed.success ? createElement(InsightCardOpenUIView, { props: parsed.data }) : null;
	},
});

registerComponent(InsightCardOpenUI);
