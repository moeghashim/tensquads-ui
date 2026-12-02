"use client";

import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Meter } from "./Meter.js";

const meterPropsSchema = z.object({
	label: z.string().min(1).describe("Visible label describing the measurement"),
	value: z.number().describe("Current reading within the range"),
	min: z.number().nullable().optional().describe("Minimum range value (default 0)"),
	max: z.number().nullable().optional().describe("Maximum range value (default 100)"),
	low: z.number().nullable().optional().describe("Lower threshold for tone calculation"),
	high: z.number().nullable().optional().describe("Upper threshold for tone calculation"),
	optimum: z.number().nullable().optional().describe("Target value for tone calculation"),
	tone: z
		.enum(["neutral", "success", "warning", "danger"])
		.nullable()
		.optional()
		.describe("Optional explicit tone override"),
	note: z.string().min(1).nullable().optional().describe("Optional supporting note below the track"),
});

function MeterOpenUIView({ props }: { props: z.infer<typeof meterPropsSchema> }) {
	const locale = useContext(OpenUILocaleContext);
	return createElement(Meter, {
		label: props.label,
		value: props.value,
		min: props.min ?? undefined,
		max: props.max ?? undefined,
		low: props.low ?? undefined,
		high: props.high ?? undefined,
		optimum: props.optimum ?? undefined,
		tone: props.tone ?? undefined,
		note: props.note ?? undefined,
		locale,
	});
}

export const MeterOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "Meter",
	description: "A measurement bar within a known range with threshold-derived or overridden tone.",
	props: meterPropsSchema,
	component: ({ props }) => {
		const parsed = meterPropsSchema.safeParse(props);
		return parsed.success ? createElement(MeterOpenUIView, { props: parsed.data }) : null;
	},
});

registerComponent(MeterOpenUI);
