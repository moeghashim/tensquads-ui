"use client";

import {
	type ComponentRenderer,
	type DefinedComponent,
	defineComponent as defineOpenUIComponent,
	useIsStreaming,
} from "@openuidev/react-lang";
import { createElement, useRef } from "react";
import { z } from "zod/v4";

// biome-ignore lint/suspicious/noExplicitAny: OpenUI definitions carry heterogeneous zod prop schemas.
export type OpenUIComponentDefinition = DefinedComponent<any>;

export function defineComponent<T extends z.ZodObject>(definition: {
	name: string;
	description: string;
	props: T;
	component: ComponentRenderer<z.infer<T>>;
}): DefinedComponent<T> {
	const Component = definition.component;
	const lists = Object.entries(definition.props.shape as z.core.$ZodShape)
		.filter(([key, schema]) => key !== "children" && schema._zod.def.type === "array")
		.map(([key]) => key);
	return defineOpenUIComponent({
		...definition,
		component: function OpenUIComponent({ props, ...context }) {
			const streaming = useIsStreaming();
			const drawn = useRef(false);
			const normalized: Record<string, unknown> = { ...props };
			const shape: z.core.$ZodShape = definition.props.shape;
			for (const [key, schema] of Object.entries(shape)) {
				const empty = normalized[key] === "";
				const skipped = normalized[key] === null && !z.safeParse(schema, null).success;
				if ((empty || skipped) && z.safeParse(schema, undefined).success) {
					delete normalized[key];
				}
			}
			// Before the first item of a list arrives, its empty state would say something false.
			const waiting = lists.some((key) => Array.isArray(normalized[key]) && !(normalized[key] as unknown[]).length);
			if (streaming && waiting && !drawn.current) return null;
			drawn.current = true;
			return createElement(Component, { ...context, props: normalized as z.infer<T> });
		},
	});
}
