"use client";

import { createElement, useContext } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Avatar } from "./Avatar.js";
import { AvatarOpenUISpec, type avatarPropsSchema } from "./Avatar.openui.schema.js";

function AvatarOpenUIView({ props }: { props: z.infer<typeof avatarPropsSchema> }) {
	const locale = useContext(OpenUILocaleContext);
	return createElement(Avatar, {
		alt: props.alt ?? undefined,
		src: props.src ?? undefined,
		initials: props.initials ?? undefined,
		squadmate: props.squadmate ?? undefined,
		state: props.state ?? undefined,
		size: props.size,
		presence: props.presence ?? undefined,
		locale,
	});
}

export const AvatarOpenUI: OpenUIComponentDefinition = defineComponent({
	...AvatarOpenUISpec,
	component: AvatarOpenUIView,
});

registerComponent(AvatarOpenUI);
