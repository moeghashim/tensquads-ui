import { z } from "zod/v4";

export const PageHeaderOpenUISpec = {
	name: "PageHeader",
	description: "A page heading with a title, one subtitle, optional metadata and actions.",
	props: z.object({
		title: z.string().min(1),
		subtitle: z.string().optional(),
		meta: z.string().optional(),
		actions: z.string().optional(),
		headingLevel: z.union([z.literal(1), z.literal(2)]).default(1),
	}),
};
