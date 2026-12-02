"use client";

import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useFormValue } from "../../openui/use-form-value.js";
import { Field, FieldLabel } from "../Field/Field.js";
import { TimeInput } from "./TimeInput.js";

const timeString = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/, "Use HH:MM or HH:MM:SS.");

const timeInputProps = z.object({
	label: z.string().min(1),
	value: timeString.nullable().optional(),
	hourCycle: z.union([z.literal(12), z.literal(24)]).optional(),
	granularity: z.enum(["hour", "minute", "second"]).default("minute"),
	min: timeString.optional(),
	max: timeString.optional(),
	disabled: z.boolean().default(false),
	readOnly: z.boolean().default(false),
	name: z.string().min(1).optional(),
});

function StreamedTimeInput({ props }: { props: z.infer<typeof timeInputProps> }) {
	const locale = useContext(OpenUILocaleContext);
	const ar = locale === "ar";
	const name = props.name ?? props.label;
	const field = useFormValue(name, props.value ?? "", "TimeInput", true);
	const disabled = props.disabled || field.isStreaming;
	return createElement(
		Field,
		{ name, disabled },
		createElement(FieldLabel, null, props.label),
		createElement(TimeInput, {
			name,
			locale: ar ? "ar-EG-u-nu-arab" : "en-US",
			value: field.value || null,
			onValueChange: (next) => field.onValueChange(next ?? ""),
			hourCycle: props.hourCycle,
			granularity: props.granularity,
			min: props.min,
			max: props.max,
			disabled,
			readOnly: props.readOnly,
		}),
	);
}

export const TimeInputOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "TimeInput",
	description: "A segmented time input for hours, minutes, and optional seconds or day period.",
	props: timeInputProps,
	component: ({ props }) => {
		const parsed = timeInputProps.safeParse(props);
		return parsed.success ? createElement(StreamedTimeInput, { props: parsed.data }) : null;
	},
});

registerComponent(TimeInputOpenUI);
