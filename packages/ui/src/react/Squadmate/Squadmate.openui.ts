"use client";

import { createElement } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Squadmate } from "./Squadmate.js";
import { SquadmateOpenUISpec } from "./Squadmate.openui.schema.js";

export const SquadmateOpenUI: OpenUIComponentDefinition = defineComponent({
	...SquadmateOpenUISpec,
	component: ({ props }) => createElement(Squadmate, props),
});

registerComponent(SquadmateOpenUI);
