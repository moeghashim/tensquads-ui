import { createElement } from "react";
import { z } from "zod/v4";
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

const timelineEventSchema = z.object({
	id: z.string().min(1).describe("Stable identifier for the event"),
	title: z.string().min(1).describe("Short event title"),
	time: z.string().nullable().optional().describe("Visible timestamp text"),
	dateTime: z.string().nullable().optional().describe("Machine-readable ISO timestamp"),
	description: z.string().nullable().optional().describe("Optional detail line"),
	tone: z.enum(["default", "success", "info", "warning", "danger"]).default("default").describe("Event tone"),
	status: z.enum(["complete", "current", "upcoming"]).nullable().optional().describe("Optional process step status"),
});

const timelinePropsSchema = z.object({
	label: z.string().min(1).describe("Accessible label for the timeline"),
	items: z.array(timelineEventSchema).min(1).describe("Chronological list of events"),
	orientation: z.enum(["vertical", "horizontal"]).default("vertical").describe("Layout direction of the timeline"),
});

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
	name: "Timeline",
	description: "A keyboard-navigable list of dated events with status tones and optional details.",
	props: timelinePropsSchema,
	component: TimelineOpenUIView,
});

registerComponent(TimelineOpenUI);
