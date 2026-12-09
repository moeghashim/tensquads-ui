"use client";

import { createElement } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { StatTile } from "./StatTile.js";
import { StatTileOpenUISpec } from "./StatTile.openui.schema.js";

export const StatTileOpenUI: OpenUIComponentDefinition = defineComponent({
	...StatTileOpenUISpec,
	component: ({ props }) => createElement(StatTile, props),
});

registerComponent(StatTileOpenUI);
