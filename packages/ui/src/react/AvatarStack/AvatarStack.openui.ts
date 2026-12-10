"use client";

import { createElement, useContext } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { AvatarStack } from "./AvatarStack.js";
import { AvatarStackOpenUISpec, type avatarStackPropsSchema } from "./AvatarStack.openui.schema.js";

function AvatarStackOpenUIView({ props }: { props: z.infer<typeof avatarStackPropsSchema> }) {
	const locale = useContext(OpenUILocaleContext);
	return createElement(AvatarStack, {
		"aria-label": props.label ?? undefined,
		items: props.items.map((item) => ({
			id: item.id,
			alt: item.alt ?? undefined,
			src: item.src ?? undefined,
			initials: item.initials ?? undefined,
			squadmate: item.squadmate ?? undefined,
			state: item.state ?? undefined,
			presence: item.presence ?? undefined,
		})),
		max: props.max ?? undefined,
		overflow: props.overflow ?? undefined,
		size: props.size,
		locale,
	});
}

export const AvatarStackOpenUI: OpenUIComponentDefinition = defineComponent({
	...AvatarStackOpenUISpec,
	component: AvatarStackOpenUIView,
});

registerComponent(AvatarStackOpenUI);
