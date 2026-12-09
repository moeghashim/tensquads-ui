"use client";

import { createElement, useContext } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Progress } from "./Progress.js";
import { ProgressOpenUISpec, type progressPropsSchema } from "./Progress.openui.schema.js";

function ProgressOpenUIView({ props }: { props: z.infer<typeof progressPropsSchema> }) {
	const locale = useContext(OpenUILocaleContext);
	return createElement(Progress, {
		label: props.label,
		value: props.value ?? null,
		min: props.min ?? undefined,
		max: props.max ?? undefined,
		tone: props.tone,
		locale,
	});
}

export const ProgressOpenUI: OpenUIComponentDefinition = defineComponent({
	...ProgressOpenUISpec,
	component: ProgressOpenUIView,
});

registerComponent(ProgressOpenUI);
