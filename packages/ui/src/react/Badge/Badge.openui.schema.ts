import { z } from "zod/v4";

export const BadgeOpenUISpec = {
	name: "Badge",
	description: "A non-interactive label that names a state.",
	props: z.object({
		label: z.string().min(1).describe("Visible badge label"),
		tone: z.enum(["default", "success", "warning", "danger", "info", "caution"]).default("default"),
	}),
};
