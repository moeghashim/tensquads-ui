"use client";

import { createElement, useContext } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { useTriggerAction } from "../../openui/react-lang.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useControlsDisabled, useUnsent } from "../../openui/unfinished.js";
import { StarterCards } from "./StarterCards.js";
import { StarterCardsOpenUISpec } from "./StarterCards.openui.schema.js";

export const StarterCardsOpenUI: OpenUIComponentDefinition = defineComponent({
	...StarterCardsOpenUISpec,
	component: function OpenUIStarterCards({ props }) {
		const locale = useContext(OpenUILocaleContext);
		const controlsDisabled = useControlsDisabled();
		const unsent = useUnsent(Boolean(props.items?.length));
		const triggerAction = useTriggerAction();
		return createElement(StarterCards, {
			items: props.items,
			label: props.label,
			locale,
			disabled: controlsDisabled || unsent,
			onSelect: (prompt, item) =>
				triggerAction(prompt, "StarterCards", {
					type: "starter",
					params: { title: item.title, prompt },
				}),
		});
	},
});

registerComponent(StarterCardsOpenUI);
