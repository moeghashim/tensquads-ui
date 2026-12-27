import {
	type ComponentRenderer,
	type DefinedComponent,
	defineComponent as defineOpenUIComponent,
} from "@openuidev/react-lang";
import { createElement } from "react";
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
	return defineOpenUIComponent({
		...definition,
		component: ({ props, ...context }) => {
			const normalized: Record<string, unknown> = { ...props };
			const shape: z.core.$ZodShape = definition.props.shape;
			for (const [key, schema] of Object.entries(shape)) {
				const empty = normalized[key] === "";
				const skipped = normalized[key] === null && !z.safeParse(schema, null).success;
				if ((empty || skipped) && z.safeParse(schema, undefined).success) {
					delete normalized[key];
				}
			}
			return createElement(Component, { ...context, props: normalized as z.infer<T> });
		},
	});
}
