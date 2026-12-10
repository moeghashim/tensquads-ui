import { z } from "zod/v4";

export const TooltipOpenUISpec = {
	name: "Tooltip",
	description: "A short hint shown when a control receives focus or hover.",
	props: z.object({
		label: z.string().min(1).describe("Accessible name of the trigger"),
		hint: z.string().min(1).describe("Short tooltip text"),
		side: z.enum(["top", "right", "bottom", "left"]).default("top"),
	}),
};
