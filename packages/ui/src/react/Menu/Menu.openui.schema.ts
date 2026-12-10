import { z } from "zod/v4";

const menuItemSchema = z.object({
	label: z.string().min(1).describe("Visible action label"),
	value: z.string().min(1).describe("Selected action value returned to the client"),
	danger: z.boolean().default(false).describe("Whether this is a destructive action"),
	disabled: z.boolean().default(false).describe("Whether this action is unavailable"),
});
export const menuPropsSchema = z.object({
	label: z.string().min(1).describe("Accessible trigger label"),
	items: z.array(menuItemSchema).min(1).max(6).describe("Actions shown in the menu"),
});

export const MenuOpenUISpec = {
	name: "Menu",
	description:
		"A button menu with up to six serializable actions. Each action has a label and value, with optional danger and disabled states. A destructive action is placed last after a separator.",
	props: menuPropsSchema,
};
