"use client";

import { createElement, useContext } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useFormValue } from "../../openui/use-form-value.js";
import { Field, FieldLabel } from "../Field/Field.js";
import { TimeInput } from "./TimeInput.js";
import { TimeInputOpenUISpec, timeInputProps } from "./TimeInput.openui.schema.js";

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
	...TimeInputOpenUISpec,
	component: ({ props }) => {
		const parsed = timeInputProps.safeParse(props);
		return parsed.success ? createElement(StreamedTimeInput, { props: parsed.data }) : null;
	},
});

registerComponent(TimeInputOpenUI);
