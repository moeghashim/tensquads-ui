"use client";

import { createElement, useContext, useRef } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { useIsStreaming } from "../../openui/react-lang.js";
import { registerComponent } from "../../openui/registration-store.js";
import { ActivityFeed } from "./ActivityFeed.js";
import { ActivityFeedOpenUISpec, activityFeedPropsSchema } from "./ActivityFeed.openui.schema.js";

function ActivityFeedOpenUIView({ props }: { props: z.infer<typeof activityFeedPropsSchema> }) {
	const locale = useContext(OpenUILocaleContext);
	const streaming = useIsStreaming();
	const lastParsedProps = useRef<z.infer<typeof activityFeedPropsSchema> | null>(null);
	const parsed = activityFeedPropsSchema.safeParse(props);
	if (!parsed.success && !streaming) throw parsed.error;
	if (parsed.success) lastParsedProps.current = parsed.data;
	const data = lastParsedProps.current;
	if (!data) return null;
	return createElement(ActivityFeed, {
		heading: data.heading,
		steps: data.steps.map((step) => ({
			id: step.id,
			label: step.label,
			state: step.state,
			count: step.count ?? undefined,
			countLabel: step.countLabel ?? undefined,
			detail: step.detail ?? undefined,
		})),
		squadmate: data.squadmate ?? undefined,
		subtitle: data.subtitle ?? undefined,
		animated: data.animated ?? undefined,
		locale,
	});
}

export const ActivityFeedOpenUI: OpenUIComponentDefinition = defineComponent({
	...ActivityFeedOpenUISpec,
	component: ActivityFeedOpenUIView,
});

registerComponent(ActivityFeedOpenUI);
