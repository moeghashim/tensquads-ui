"use client";

import { createElement, useContext } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { HoursGrid } from "./HoursGrid.js";
import { HoursGridOpenUISpec, type HoursGridPropsSchema } from "./HoursGrid.openui.schema.js";

function HoursGridOpenUIView({ props }: { props: z.infer<typeof HoursGridPropsSchema> }) {
	const contextLocale = useContext(OpenUILocaleContext);
	return createElement(HoursGrid, {
		caption: props.caption,
		startHour: props.startHour,
		endHour: props.endHour,
		rows: props.rows,
		highlightedRowId: props.highlightedRowId ?? undefined,
		gap: props.gap ?? undefined,
		locale: props.locale ?? contextLocale,
	});
}

export const HoursGridOpenUI: OpenUIComponentDefinition = defineComponent({
	...HoursGridOpenUISpec,
	component: HoursGridOpenUIView,
});

registerComponent(HoursGridOpenUI);
