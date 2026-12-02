"use client";

import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useFormValue } from "../../openui/use-form-value.js";
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack, SliderValue } from "./Slider.js";

const sliderProps = z
	.object({
		label: z.string().min(1),
		value: z.number().default(50),
		min: z.number().default(0),
		max: z.number().default(100),
		step: z.number().positive().default(1),
		disabled: z.boolean().default(false),
		name: z.string().min(1).optional(),
	})
	.refine(({ min, max }) => min < max, "Minimum must be less than maximum.")
	.refine(({ value, min, max }) => value >= min && value <= max, "Initial value must be within bounds.")
	.refine(({ value, min, step }) => {
		const steps = (value - min) / step;
		return Number.isFinite(steps) && Math.abs(steps - Math.round(steps)) <= 1e-8;
	}, "Initial value must align with the step from minimum.");

function StreamedSlider({ props }: { props: z.infer<typeof sliderProps> }) {
	const locale = useContext(OpenUILocaleContext);
	const name = props.name ?? props.label;
	const min = props.min;
	const max = props.max;
	const step = props.step;
	const initial = props.value;
	const field = useFormValue(name, String(initial), "Slider", true);
	const numericValue = Number(field.value);
	const currentValue = Number.isFinite(numericValue) ? numericValue : initial;
	const disabled = props.disabled || field.isStreaming;
	return createElement(
		Slider,
		{
			name,
			min,
			max,
			step,
			locale: locale === "ar" ? "ar-EG-u-nu-arab" : "en-US",
			value: currentValue,
			onValueChange: (next) => field.onValueChange(String(Array.isArray(next) ? (next[0] ?? initial) : next)),
			disabled,
		},
		createElement(
			"div",
			{ className: "ts-slider-head" },
			createElement("span", { className: "ts-field__label" }, props.label),
			createElement(SliderValue),
		),
		createElement(
			SliderControl,
			null,
			createElement(
				SliderTrack,
				null,
				createElement(SliderIndicator),
				createElement(SliderThumb, { "aria-label": props.label }),
			),
		),
	);
}

export const SliderOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "Slider",
	description: "An accessible range slider for choosing a numeric value within bounds.",
	props: sliderProps,
	component: ({ props }) => {
		const parsed = sliderProps.safeParse(props);
		return parsed.success ? createElement(StreamedSlider, { props: parsed.data }) : null;
	},
});

registerComponent(SliderOpenUI);
