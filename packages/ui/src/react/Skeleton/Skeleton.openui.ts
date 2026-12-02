"use client";

import { createElement } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Skeleton } from "./Skeleton.js";

const skeletonPropsSchema = z.object({
	variant: z.enum(["text", "title", "circle", "rect"]).default("text").describe("Placeholder shape"),
	lines: z.number().int().min(1).max(6).optional().describe("Number of text lines when variant is text"),
	width: z.string().min(1).nullable().optional().describe("Optional CSS inline-size, such as 80% or 12rem"),
	height: z.string().min(1).nullable().optional().describe("Optional CSS block-size, such as 4rem"),
	label: z.string().min(1).nullable().optional().describe("Optional accessible loading label"),
});

export const SkeletonOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "Skeleton",
	description: "A loading placeholder bar, circle, or block with reduced-motion support.",
	props: skeletonPropsSchema,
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
