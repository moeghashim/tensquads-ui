"use client";

import { isElementNode } from "@openuidev/lang-core";
import {
	type ComponentRenderer,
	type DefinedComponent,
	defineComponent as defineOpenUIComponent,
	useIsStreaming,
} from "@openuidev/react-lang";
import { createElement, useContext, useRef } from "react";
import { z } from "zod/v4";
import { UnsentContext } from "./unfinished.js";

// biome-ignore lint/suspicious/noExplicitAny: OpenUI definitions carry heterogeneous zod prop schemas.
export type OpenUIComponentDefinition = DefinedComponent<any>;

function normalize(definition: z.ZodObject, props: Record<string, unknown>) {
	const normalized: Record<string, unknown> = { ...props };
	const shape: z.core.$ZodShape = definition.shape;
	for (const [key, schema] of Object.entries(shape)) {
		const empty = normalized[key] === "";
		const skipped = normalized[key] === null && !z.safeParse(schema, null).success;
		if ((empty || skipped) && z.safeParse(schema, undefined).success) {
			delete normalized[key];
		}
	}
	return normalized;
}

export function hasRejectedComponent(root: unknown, components: Record<string, OpenUIComponentDefinition>): boolean {
	function drawable(child: unknown): boolean {
		if (Array.isArray(child)) return child.every(drawable);
		if (isElementNode(child)) return Object.hasOwn(components, child.typeName);
		return typeof child === "string" || typeof child === "number" || typeof child === "boolean";
	}

	const seen = new Set<object>();
	function rejected(value: unknown): boolean {
		if (!value || typeof value !== "object" || seen.has(value)) return false;
		seen.add(value);
		if (isElementNode(value)) {
			const schema: z.ZodObject | undefined = components[value.typeName]?.props;
			if (schema && !schema.safeParse(normalize(schema, value.props)).success) return true;
			const children = value.props["children"];
			if (Array.isArray(children) && !children.every(drawable)) return true;
			return rejected(value.props);
		}
		return Object.values(value).some(rejected);
	}
	return rejected(root);
}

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
			const damaged = useContext(UnsentContext)?.damaged;
			const drawn = useRef(false);
			const normalized = normalize(definition.props, props);
			// Before the first item of a list arrives, its empty state would say something false.
			const waiting = lists.some((key) => Array.isArray(normalized[key]) && !(normalized[key] as unknown[]).length);
			if (waiting && streaming && !drawn.current) return null;
			if (waiting && damaged) {
				definition.props.parse(normalized);
				return null;
			}
			drawn.current = true;
			return createElement(Component, { ...context, props: normalized as z.infer<T> });
		},
	});
}
