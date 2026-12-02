"use client";

import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useFormValue } from "../../openui/use-form-value.js";
import { Rating, RatingItem } from "./Rating.js";

const ratingProps = z
	.object({
		label: z.string().min(1),
		value: z.number().min(0).max(10).nullable().optional(),
		max: z.number().int().min(1).max(10).default(5),
		readOnly: z.boolean().default(false),
		disabled: z.boolean().default(false),
		name: z.string().min(1).optional(),
	})
	.refine(({ value, max }) => value == null || value <= max, "Initial value must not exceed maximum.")
	.refine(
		({ value, readOnly }) => value == null || readOnly || Number.isInteger(value),
		"Interactive ratings must use whole stars.",
	);

function StreamedRating({ props }: { props: z.infer<typeof ratingProps> }) {
	const locale = useContext(OpenUILocaleContext);
	const name = props.name ?? props.label;
	const max = props.max;
	const initial = props.value == null ? "" : String(props.value);
	const field = useFormValue(name, initial, "Rating", true);
	const parsed = field.value === "" ? null : Number(field.value);
	const currentValue = parsed !== null && Number.isFinite(parsed) ? parsed : null;
	const disabled = props.disabled || field.isStreaming;
	const formatNumber = (value: number) =>
		new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US").format(value);
	const getValueLabel = (value: number, total: number) =>
		locale === "ar"
			? `${formatNumber(value)} من ${formatNumber(total)}`
			: `${formatNumber(value)} of ${formatNumber(total)}`;
	return createElement(
		"div",
		{ className: "ts-rating-field" },
		createElement("span", { className: "ts-field__label" }, props.label),
		createElement(
			Rating,
			{
				name,
				"aria-label": props.readOnly ? undefined : props.label,
				max,
				readOnly: props.readOnly,
				disabled,
				value: currentValue,
				getValueLabel,
				onValueChange: (next: number | null) => field.onValueChange(next == null ? "" : String(next)),
			},
			createElement(RatingItem),
		),
	);
}

export const RatingOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "Rating",
	description: "An accessible star rating control with neutral stars for collecting or displaying a score.",
	props: ratingProps,
	component: ({ props }) => {
		const parsed = ratingProps.safeParse(props);
		return parsed.success ? createElement(StreamedRating, { props: parsed.data }) : null;
	},
});

registerComponent(RatingOpenUI);
