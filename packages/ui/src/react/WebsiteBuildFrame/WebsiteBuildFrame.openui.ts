import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext, useRef } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { AgentSlugSchema } from "../../schemas/index.js";
import { WebsiteBuildFrame } from "./WebsiteBuildFrame.js";

const websiteBuildSectionSchema = z.object({
	id: z.string().min(1).describe("Stable identifier for the section"),
	tag: z.string().min(1).describe("Short research-finding tag for the section"),
	tagTone: z
		.enum(["default", "discovery", "info", "success", "warning"])
		.optional()
		.describe("Optional badge tone for the research tag"),
	title: z.string().min(1).describe("Visible section heading"),
	stepLabel: z.string().nullable().optional().describe("Optional shorter label for the side step list"),
	body: z.string().nullable().optional().describe("Section body text"),
	why: z.string().min(1).describe("Research explanation shown when the section is opened"),
	state: z.enum(["queued", "building", "done"]).describe("Build state of the section"),
	variant: z.enum(["hero", "default"]).optional().describe("Display variant for the section heading"),
});

const websiteBuildFramePropsSchema = z.object({
	address: z.string().min(1).describe("Site address shown in the browser bar"),
	sections: z
		.array(websiteBuildSectionSchema)
		.min(1)
		.describe("Ordered site sections with build states and why notes"),
	device: z.enum(["desktop", "mobile"]).default("desktop").describe("Initial browser frame width mode"),
	locale: z.enum(["en", "ar"]).default("en").describe("Initial language and direction of the framed site"),
	status: z.enum(["building", "ready"]).default("building").describe("Overall build status badge"),
	agent: AgentSlugSchema.default("angkor").describe("Squadmate building the site"),
	showSteps: z.boolean().default(true).describe("Whether to show the side list of build steps"),
});

function WebsiteBuildFrameOpenUIView({ props }: { props: z.infer<typeof websiteBuildFramePropsSchema> }) {
	const pageLocale = useContext(OpenUILocaleContext);
	const streaming = useIsStreaming();
	const lastParsedProps = useRef<z.infer<typeof websiteBuildFramePropsSchema> | null>(null);
	const parsed = websiteBuildFramePropsSchema.safeParse(props);
	if (!parsed.success && !streaming) throw parsed.error;
	if (parsed.success) lastParsedProps.current = parsed.data;
	const data = lastParsedProps.current;
	if (!data) return null;
	return createElement(WebsiteBuildFrame, {
		key: `${data.device}:${data.locale}`,
		address: data.address,
		sections: data.sections.map((section) => ({
			id: section.id,
			tag: section.tag,
			tagTone: section.tagTone,
			title: section.title,
			stepLabel: section.stepLabel ?? undefined,
			body: section.body ?? undefined,
			why: section.why,
			state: section.state,
			variant: section.variant,
		})),
		defaultDevice: data.device,
		defaultFrameLocale: data.locale,
		locale: pageLocale,
		status: data.status,
		agent: data.agent,
		showSteps: data.showSteps,
	});
}

export const WebsiteBuildFrameOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "WebsiteBuildFrame",
	description:
		"A browser frame with device and locale switches, build-state sections, research why notes, and an optional side list of build steps.",
	props: websiteBuildFramePropsSchema,
	component: WebsiteBuildFrameOpenUIView,
});

registerComponent(WebsiteBuildFrameOpenUI);
