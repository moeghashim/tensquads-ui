"use client";

import { createElement } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import {
	Timeline,
	TimelineConnector,
	TimelineDescription,
	TimelineItem,
	TimelineMarker,
	TimelineTime,
	TimelineTitle,
} from "./Timeline.js";
import { TimelineOpenUISpec, type timelinePropsSchema } from "./Timeline.openui.schema.js";

function TimelineOpenUIView({ props }: { props: z.infer<typeof timelinePropsSchema> }) {
	return createElement(
		Timeline,
		{ "aria-label": props.label, orientation: props.orientation },
		props.items.map((item) =>
			createElement(
				TimelineItem,
				{
					key: item.id,
					value: item.id,
					tone: item.tone,
					status: item.status ?? undefined,
				},
				createElement(TimelineMarker, null),
				createElement(TimelineConnector, null),
				createElement(TimelineTitle, null, item.title),
				item.time ? createElement(TimelineTime, { dateTime: item.dateTime ?? undefined }, item.time) : null,
				item.description ? createElement(TimelineDescription, null, item.description) : null,
			),
		),
	);
}

export const TimelineOpenUI: OpenUIComponentDefinition = defineComponent({
	...TimelineOpenUISpec,
	component: TimelineOpenUIView,
});

registerComponent(TimelineOpenUI);
