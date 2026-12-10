"use client";

import { createElement } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Kbd, KbdGroup } from "./Kbd.js";
import { KbdOpenUISpec, kbdPropsSchema } from "./Kbd.openui.schema.js";

export const KbdOpenUI: OpenUIComponentDefinition = defineComponent({
	...KbdOpenUISpec,
	component: ({ props }) => {
		const parsed = kbdPropsSchema.safeParse(props);
		if (!parsed.success) return null;
		const { keys, label } = parsed.data;
		if (keys.length === 1) {
			return createElement(Kbd, { "aria-label": label ?? undefined }, keys[0]);
		}
		return createElement(
			KbdGroup,
			{ "aria-label": label ?? undefined },
			...keys.map((keyLabel, index) => createElement(Kbd, { key: `${keyLabel}-${index}` }, keyLabel)),
		);
	},
});

registerComponent(KbdOpenUI);
