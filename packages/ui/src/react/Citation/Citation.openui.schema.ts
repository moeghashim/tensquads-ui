import { z } from "zod/v4";

const propsSchema = z.object({
	index: z.number().int().positive().describe("1-based source number"),
	title: z.string().min(1).describe("Source title shown in the popover"),
	domain: z.string().min(1).optional().describe("Short source path or domain"),
	excerpt: z.string().min(1).optional().describe("Short supporting excerpt"),
	href: z.string().min(1).optional().describe("Safe destination URL"),
	linkLabel: z.string().min(1).optional().describe("Label for the source link"),
});

export const CitationOpenUISpec = {
	name: "Citation",
	description: "An inline numbered source pill that opens a popover with source details.",
	props: propsSchema,
};
