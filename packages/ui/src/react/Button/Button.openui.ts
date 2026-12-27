"use client";

import { useFormName, useIsStreaming, useTriggerAction } from "@openuidev/react-lang";
import { createElement } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useUnsent } from "../../openui/unfinished.js";
import { Button } from "./Button.js";
import { ButtonOpenUISpec, type buttonPropsSchema } from "./Button.openui.schema.js";

function OpenUIButton({ props }: { props: z.infer<typeof buttonPropsSchema> }) {
	const triggerAction = useTriggerAction();
	const formName = useFormName();
	const isStreaming = useIsStreaming();
	const unsent = useUnsent();
	const { label, action: actionPlan, disabled, ...buttonProps } = props;
	return createElement(
		Button,
		{
			...buttonProps,
			disabled: disabled || isStreaming || (unsent && Boolean(actionPlan)),
			onClick: () => (actionPlan ? triggerAction(label, formName ?? "Button", actionPlan) : undefined),
		},
		label,
	);
}

export const ButtonOpenUI: OpenUIComponentDefinition = defineComponent({
	...ButtonOpenUISpec,
	component: OpenUIButton,
});

registerComponent(ButtonOpenUI);
