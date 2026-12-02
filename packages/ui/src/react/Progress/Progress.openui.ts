import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Progress } from "./Progress.js";

const progressPropsSchema = z.object({
	label: z.string().min(1).describe("Visible label describing the task"),
	value: z.number().nullable().optional().describe("Current progress value, or null while indeterminate"),
	min: z.number().nullable().optional().describe("Minimum range value (default 0)"),
	max: z.number().nullable().optional().describe("Maximum range value (default 100)"),
	tone: z.enum(["default", "success", "danger"]).default("default").describe("Status tone of the indicator"),
});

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
	name: "Progress",
	description: "A determinate or indeterminate progress bar for an ongoing task.",
	props: progressPropsSchema,
	component: ProgressOpenUIView,
});

registerComponent(ProgressOpenUI);
