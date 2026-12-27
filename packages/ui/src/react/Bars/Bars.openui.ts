"use client";

import { createElement, useContext } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Bars } from "./Bars.js";
import { BarsOpenUISpec, BarsPropsSchema } from "./Bars.openui.schema.js";

function BarsOpenUIView({ props }: { props: z.infer<typeof BarsPropsSchema> }) {
	const contextLocale = useContext(OpenUILocaleContext);
	const badge = props.highlightLabel?.trim() ?? "";
	// A badge that repeats the name of its row says nothing.
	const repeats = props.rows.some((row) => row.highlight && row.label.trim() === badge);
	return createElement(Bars, {
		rows: props.rows,
		style: props.style ?? undefined,
		caption: props.caption ?? undefined,
		target: props.target ?? undefined,
		// No badge unless the stream names one: a highlighted dish is not "You".
		highlightLabel: repeats ? "" : badge,
		locale: props.locale ?? contextLocale,
	});
}

export const BarsOpenUI: OpenUIComponentDefinition = defineComponent({
	...BarsOpenUISpec,
	component: ({ props }) => {
		const parsed = BarsPropsSchema.safeParse(props);
		return parsed.success ? createElement(BarsOpenUIView, { props: parsed.data }) : null;
	},
});
registerComponent(BarsOpenUI);
