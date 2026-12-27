"use client";

import { createElement } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { StatTile } from "./StatTile.js";
import { StatTileOpenUISpec } from "./StatTile.openui.schema.js";

export const StatTileOpenUI: OpenUIComponentDefinition = defineComponent({
	...StatTileOpenUISpec,
	// In a reply the footer wraps: its number is the useful part.
	component: ({ props }) => createElement(StatTile, { ...props, className: "ts-stat-tile--openui" }),
});

registerComponent(StatTileOpenUI);
