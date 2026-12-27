"use client";

import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { DateRangePicker } from "./DateRangePicker.js";
import { DateRangePickerOpenUISpec } from "./DateRangePicker.openui.schema.js";

export const DateRangePickerOpenUI: OpenUIComponentDefinition = defineComponent({
	...DateRangePickerOpenUISpec,
	component: function StreamedDateRangePicker({ props: { label, ...props } }) {
		const locale = useContext(OpenUILocaleContext);
		const isStreaming = useIsStreaming();
		const initial = props.defaultValue;
		return createElement(
			"div",
			{ className: "ts-labelled-control" },
			createElement("span", { className: "ts-field__label", "aria-hidden": true }, label),
			createElement(DateRangePicker, {
				...props,
				key: initial ? `${initial.start}/${initial.end}` : "empty",
				disabled: props.disabled || isStreaming,
				locale,
				"aria-label": label,
			}),
		);
	},
});

registerComponent(DateRangePickerOpenUI);
