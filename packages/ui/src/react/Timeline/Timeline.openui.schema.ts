import { z } from "zod/v4";

const timelineEventSchema = z.object({
	id: z.string().min(1).describe("Stable identifier for the event"),
	title: z.string().min(1).describe("Short event title"),
	time: z.string().nullable().optional().describe("Visible timestamp text"),
	dateTime: z.string().nullable().optional().describe("Machine-readable ISO timestamp"),
	description: z.string().nullable().optional().describe("Optional detail line"),
	tone: z.enum(["default", "success", "info", "warning", "danger"]).default("default").describe("Event tone"),
	status: z.enum(["complete", "current", "upcoming"]).nullable().optional().describe("Optional process step status"),
});
export const timelinePropsSchema = z.object({
	label: z.string().min(1).describe("Accessible label for the timeline"),
	items: z.array(timelineEventSchema).min(1).describe("Chronological list of events"),
	orientation: z.enum(["vertical", "horizontal"]).default("vertical").describe("Layout direction of the timeline"),
});

export const TimelineOpenUISpec = {
	name: "Timeline",
	description:
		"A keyboard-navigable list of dated events with status tones and optional details. One item or more, each with its own id.",
	props: timelinePropsSchema,
};
