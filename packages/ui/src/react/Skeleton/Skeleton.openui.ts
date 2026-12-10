"use client";

import { createElement } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Skeleton } from "./Skeleton.js";
import { SkeletonOpenUISpec, skeletonPropsSchema } from "./Skeleton.openui.schema.js";

export const SkeletonOpenUI: OpenUIComponentDefinition = defineComponent({
	...SkeletonOpenUISpec,
	component: ({ props }) => {
		const parsed = skeletonPropsSchema.safeParse(props);
		if (!parsed.success) return null;
		return createElement(Skeleton, {
			variant: parsed.data.variant,
			lines: parsed.data.lines,
			width: parsed.data.width ?? undefined,
			height: parsed.data.height ?? undefined,
			label: parsed.data.label ?? undefined,
		});
	},
});

registerComponent(SkeletonOpenUI);
