"use client";

import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Bars } from "./Bars.js";

const BarsPropsSchema = z.object({
	rows: z.array(
		z.object({
			label: z.string(),
			value: z.number().nonnegative(),
			display: z.string(),
			tone: z.enum(["default", "info"]).optional(),
			highlight: z.boolean().optional(),
		}),
	),
	style: z.enum(["ranked", "progress"]).nullable().optional(),
	caption: z.string().nullable().optional(),
	target: z
		.object({
			value: z.number().nonnegative(),
			label: z.string().min(1),
		})
		.nullable()
		.optional(),
	highlightLabel: z.string().min(1).nullable().optional(),
	locale: z.enum(["en", "ar"]).nullable().optional(),
});

function BarsOpenUIView({ props }: { props: z.infer<typeof BarsPropsSchema> }) {
	const contextLocale = useContext(OpenUILocaleContext);
	return createElement(Bars, {
		rows: props.rows,
		style: props.style ?? undefined,
		caption: props.caption ?? undefined,
		target: props.target ?? undefined,
		highlightLabel: props.highlightLabel ?? undefined,
		locale: props.locale ?? contextLocale,
	});
}

export const BarsOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "Bars",
	description: "Ranked horizontal bars or compact progress rows, with optional highlighted row and target marker.",
	props: BarsPropsSchema,
	component: ({ props }) => {
		const parsed = BarsPropsSchema.safeParse(props);
		return parsed.success ? createElement(BarsOpenUIView, { props: parsed.data }) : null;
	},
});
registerComponent(BarsOpenUI);
