import { z } from "zod/v4";

export const alertBannerPropsSchema = z.object({
	tone: z.enum(["info", "success", "warning", "danger"]).default("info").describe("Status tone of the banner"),
	title: z.string().min(1).describe("Short banner heading"),
	description: z.string().min(1).nullable().optional().describe("Optional supporting explanation"),
	actionLabel: z.string().min(1).nullable().optional().describe("Optional button label for a primary action"),
	dismissible: z.boolean().optional().describe("Whether the banner can be dismissed"),
});

export const AlertBannerOpenUISpec = {
	name: "AlertBanner",
	description:
		"An inline status or alert banner with tone, title, description, optional action, and optional dismiss.",
	props: alertBannerPropsSchema,
};
