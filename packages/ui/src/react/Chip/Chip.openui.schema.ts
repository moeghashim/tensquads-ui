import { z } from "zod/v4";

export const ChipOpenUISpec = {
	name: "Chip",
	description: "A pill that opens an attached object such as an output schema or tool.",
	props: z.object({
		name: z.string().min(1).describe("Object identifier"),
		icon: z.string().min(1).describe("Consumer-provided icon glyph"),
		href: z.string().min(1).describe("Object destination URL"),
	}),
};
