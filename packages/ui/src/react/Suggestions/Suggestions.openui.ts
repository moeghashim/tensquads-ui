"use client";

import { createElement, useContext } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { useTriggerAction } from "../../openui/react-lang.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useControlsDisabled, useUnsent } from "../../openui/unfinished.js";
import { Suggestions } from "./Suggestions.js";
import { SuggestionsOpenUISpec } from "./Suggestions.openui.schema.js";

export const SuggestionsOpenUI: OpenUIComponentDefinition = defineComponent({
	...SuggestionsOpenUISpec,
	component: function OpenUISuggestions({ props }) {
		const locale = useContext(OpenUILocaleContext);
		const controlsDisabled = useControlsDisabled();
		const unsent = useUnsent(Boolean(props.items?.length));
		const triggerAction = useTriggerAction();
		return createElement(Suggestions, {
			items: props.items,
			label: props.label,
			locale,
			disabled: controlsDisabled || unsent,
			onSelect: (prompt, item) =>
				triggerAction(prompt, "Suggestions", {
					type: "suggestion",
					params: { label: item.label, prompt },
				}),
		});
	},
});

registerComponent(SuggestionsOpenUI);
