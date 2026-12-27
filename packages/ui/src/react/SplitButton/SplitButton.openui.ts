"use client";

import { createElement, useContext } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { useFormName, useTriggerAction } from "../../openui/react-lang.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useControlsDisabled, useUnsent } from "../../openui/unfinished.js";
import { SplitButton } from "./SplitButton.js";
import { propsSchema, SplitButtonOpenUISpec } from "./SplitButton.openui.schema.js";

function OpenUISplitButton({ props }: { props: z.infer<typeof propsSchema> }) {
	const locale = useContext(OpenUILocaleContext);
	const triggerAction = useTriggerAction();
	const formName = useFormName();
	const controlsDisabled = useControlsDisabled();
	const unsent = useUnsent(!props.disabled);
	const { label, items, variant, menuLabel, disabled } = propsSchema.parse(props);

	return createElement(SplitButton, {
		label,
		items,
		variant,
		menuLabel,
		locale,
		disabled: disabled || controlsDisabled || unsent,
		onPrimaryClick: () => {
			triggerAction(label, formName ?? "SplitButton", { type: "SplitButtonPrimary", params: { label } });
		},
		onAction: (value) => {
			const item = items.find((entry) => entry.value === value);
			triggerAction(item?.label ?? value, formName ?? "SplitButton", {
				type: "SplitButtonOption",
				params: { value },
			});
		},
	});
}

export const SplitButtonOpenUI: OpenUIComponentDefinition = defineComponent({
	...SplitButtonOpenUISpec,
	component: OpenUISplitButton,
});

registerComponent(SplitButtonOpenUI);
