"use client";

import { createElement, useContext } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Squadmate } from "./Squadmate.js";
import { SquadmateOpenUISpec } from "./Squadmate.openui.schema.js";

export const SquadmateOpenUI: OpenUIComponentDefinition = defineComponent({
	...SquadmateOpenUISpec,
	component: function OpenUISquadmate({ props }) {
		const contextLocale = useContext(OpenUILocaleContext);
		return createElement(Squadmate, {
			...props,
			locale: props.locale ?? contextLocale ?? "en",
		});
	},
});

registerComponent(SquadmateOpenUI);
