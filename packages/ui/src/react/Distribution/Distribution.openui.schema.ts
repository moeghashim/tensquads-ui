import { z } from "zod/v4";

export const DistributionOpenUISpec = {
	name: "Distribution",
	description: "A whole split into ranked purple-accented parts.",
	props: z.object({
		parts: z.array(z.object({ label: z.string(), value: z.number().nonnegative() })),
		label: z.string().optional(),
		locale: z.enum(["en", "ar"]).optional(),
	}),
};
