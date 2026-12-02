"use client";

import { createElement } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Kbd, KbdGroup } from "./Kbd.js";

const kbdPropsSchema = z.object({
	keys: z.array(z.string().min(1)).min(1).describe('Ordered keycap labels, such as ["⌘", "K"] or ["Esc"]'),
	label: z.string().min(1).nullable().optional().describe("Optional accessible label describing the shortcut"),
});

export const KbdOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "Kbd",
	description: "A left-to-right isolated keyboard shortcut keycap or key combination.",
	props: kbdPropsSchema,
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
