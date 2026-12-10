import { z } from "zod/v4";

export const EmptyStateOpenUISpec = {
	name: "EmptyState",
	description: "A quiet empty view that explains what will fill the space.",
	props: z.object({ title: z.string(), description: z.string() }),
};
