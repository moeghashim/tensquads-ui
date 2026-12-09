import { z } from "zod/v4";

const breadcrumbItemSchema = z.object({
	label: z.string().min(1),
	href: z.string().min(1).optional(),
	current: z.boolean().optional(),
});
export const breadcrumbsPropsSchema = z.object({
	label: z.string().min(1).default("Breadcrumb").describe("Accessible name for the breadcrumb navigation"),
	items: z.array(breadcrumbItemSchema).min(1).describe("Ordered trail items from root to current page"),
});

export const BreadcrumbsOpenUISpec = {
	name: "Breadcrumbs",
	description: "Hierarchical page trail with aria-current on the active page and RTL-mirrored separators.",
	props: breadcrumbsPropsSchema,
};
