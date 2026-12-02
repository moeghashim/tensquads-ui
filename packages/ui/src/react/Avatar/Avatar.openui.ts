import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { AgentSlugSchema, AgentStateSchema } from "../../schemas/index.js";
import { Avatar } from "./Avatar.js";

const avatarPropsSchema = z.object({
	alt: z.string().nullable().optional().describe("Accessible name of the person or agent"),
	src: z.string().nullable().optional().describe("Image URL for the avatar"),
	initials: z.string().nullable().optional().describe("Fallback initials when no image or squadmate is shown"),
	squadmate: AgentSlugSchema.nullable().optional().describe("Squadmate character slug"),
	state: AgentStateSchema.nullable().optional().describe("Agent loop state when rendering a squadmate"),
	size: z.enum(["sm", "md", "lg"]).default("md").describe("Avatar size: sm (24 px), md (32 px), or lg (40 px)"),
	presence: z.enum(["online", "away", "offline"]).nullable().optional().describe("Optional presence indicator"),
});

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
	name: "Avatar",
	description: "An image, squadmate, or initials badge for a person or agent, with optional presence.",
	props: avatarPropsSchema,
	component: AvatarOpenUIView,
});

registerComponent(AvatarOpenUI);
