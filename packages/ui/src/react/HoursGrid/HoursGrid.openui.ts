import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { HoursGrid } from "./HoursGrid.js";

const HoursSpanSchema = z.object({
	start: z.number().min(0).lt(24).describe("Opening hour on the 24-hour clock (e.g. 12 or 11.5)"),
	end: z
		.number()
		.min(0)
		.max(24)
		.describe(
			"Closing hour on the 24-hour clock (0 or 24 for midnight); crosses midnight when end <= start; equal endpoints or 0 to 24 cover 24 hours",
		),
});

const HoursRowSchema = z.object({
	id: z.string().min(1).describe("Stable identifier for the row"),
	label: z.string().min(1).describe("Visible row label"),
	spans: z.array(HoursSpanSchema).describe("Open hour intervals for this row"),
});

const HoursGapSchema = z.object({
	start: z.number().min(0).lt(24).describe("Start hour of the uncovered gap window"),
	end: z.number().min(0).max(24).describe("End hour of the uncovered gap window (0 or 24 for midnight)"),
	label: z.string().min(1).describe("Visible text describing the gap"),
});

const HoursGridPropsSchema = z.object({
	caption: z.string().min(1).describe("Accessible table caption describing the hours view"),
	startHour: z.number().int().min(0).max(23).describe("First hour column on the 24-hour clock"),
	endHour: z
		.number()
		.int()
		.min(0)
		.max(24)
		.describe("Exclusive end hour; may be less than or equal to startHour to cross midnight"),
	rows: z.array(HoursRowSchema).min(1).describe("Rows of entities and their open spans"),
	highlightedRowId: z.string().nullable().optional().describe("Optional row ID highlighted as the owner's plan"),
	gap: HoursGapSchema.nullable().optional().describe("Optional uncovered gap window with a visible label"),
	locale: z.enum(["en", "ar"]).optional().describe("Locale for Intl hour formatting and screen-reader status labels"),
});

function HoursGridOpenUIView({ props }: { props: z.infer<typeof HoursGridPropsSchema> }) {
	const contextLocale = useContext(OpenUILocaleContext);
	return createElement(HoursGrid, {
		caption: props.caption,
		startHour: props.startHour,
		endHour: props.endHour,
		rows: props.rows,
		highlightedRowId: props.highlightedRowId ?? undefined,
		gap: props.gap ?? undefined,
		locale: props.locale ?? contextLocale,
	});
}

export const HoursGridOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "HoursGrid",
	description:
		"An hours-by-row coverage table with open spans, an optional highlighted plan row, and a marked gap window.",
	props: HoursGridPropsSchema,
	component: HoursGridOpenUIView,
});

registerComponent(HoursGridOpenUI);
