"use client";

import { createElement, useContext } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Meter } from "./Meter.js";
import { MeterOpenUISpec, meterPropsSchema } from "./Meter.openui.schema.js";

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
	...MeterOpenUISpec,
	component: ({ props }) => {
		const parsed = meterPropsSchema.safeParse(props);
		return parsed.success ? createElement(MeterOpenUIView, { props: parsed.data }) : null;
	},
});

registerComponent(MeterOpenUI);
