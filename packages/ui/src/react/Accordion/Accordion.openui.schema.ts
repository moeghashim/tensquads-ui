import { z } from "zod/v4";

const accordionItemSchema = z.object({
	value: z.string().min(1),
	title: z.string().min(1),
	content: z.string().min(1),
	disabled: z.boolean().optional(),
});
export const accordionPropsSchema = z.object({
	items: z.array(accordionItemSchema).min(1).describe("Expandable sections with titles and body text"),
	defaultValue: z.array(z.string().min(1)).optional().describe("Initially open item values"),
	multiple: z.boolean().default(false).describe("Whether more than one section can stay open"),
	label: z.string().min(1).optional().describe("Accessible name for the accordion"),
});

export const AccordionOpenUISpec = {
	name: "Accordion",
	description: "Expandable rows with hairline borders and rotating chevrons for policies or answers.",
	props: accordionPropsSchema,
};
