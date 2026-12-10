"use client";

import { createElement, useContext } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useFormValue } from "../../openui/use-form-value.js";
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack, SliderValue } from "./Slider.js";
import { SliderOpenUISpec, sliderProps } from "./Slider.openui.schema.js";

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
	...SliderOpenUISpec,
	component: ({ props }) => {
		const parsed = sliderProps.safeParse(props);
		return parsed.success ? createElement(StreamedSlider, { props: parsed.data }) : null;
	},
});

registerComponent(SliderOpenUI);
