import { z } from "zod/v4";
import { AgentSlugSchema } from "../../schemas/index.js";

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
export const websiteBuildFramePropsSchema = z.object({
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
	followBuild: z
		.boolean()
		.default(false)
		.describe("Whether to scroll the section that starts building near the top of its scroll container"),
});

export const WebsiteBuildFrameOpenUISpec = {
	name: "WebsiteBuildFrame",
	description:
		"A browser frame with device and locale switches, build-state sections, research why notes, and an optional side list of build steps.",
	props: websiteBuildFramePropsSchema,
};
