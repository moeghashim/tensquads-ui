import { z } from "zod/v4";

export const ChatLauncherOpenUISpec = {
	name: "ChatLauncher",
	description: "A floating button that opens the assistant chat.",
	props: z.object({
		label: z.string().optional(),
		waiting: z.number().int().nonnegative().optional(),
		locale: z.enum(["en", "ar"]).default("en"),
	}),
};
