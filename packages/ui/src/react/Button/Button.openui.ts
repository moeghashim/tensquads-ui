"use client";

import { createElement, useContext } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { useFormName, useTriggerAction } from "../../openui/react-lang.js";
import { registerComponent } from "../../openui/registration-store.js";
import { UnsentContext, useControlsDisabled, useUnsent } from "../../openui/unfinished.js";
import { Button } from "./Button.js";
import { ButtonOpenUISpec, type buttonPropsSchema } from "./Button.openui.schema.js";

function OpenUIButton({ props }: { props: z.infer<typeof buttonPropsSchema> }) {
	const triggerAction = useTriggerAction();
	const formName = useFormName();
	const controlsDisabled = useControlsDisabled();
	const noteId = useContext(UnsentContext)?.noteId;
	const { label, action: actionPlan, disabled, ...buttonProps } = props;
	const available = Boolean(actionPlan && !disabled);
	const unsent = useUnsent(available);
	return createElement(
		Button,
		{
			...buttonProps,
			"aria-describedby": available ? noteId : undefined,
			disabled: disabled || controlsDisabled || (unsent && Boolean(actionPlan)),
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
