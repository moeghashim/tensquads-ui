import { z } from "zod/v4";

const jobSchema = z.object({
	id: z.string().min(1),
	type: z.enum(["image", "video", "audio"]),
	prompt: z.string().min(1),
	status: z.enum(["queued", "running", "done", "failed"]),
	position: z.number().int().positive().optional(),
	progress: z.number().min(0).max(100).optional(),
	eta: z.union([z.number().nonnegative(), z.string().min(1)]).optional(),
	src: z.string().min(1).optional(),
	seconds: z.number().nonnegative().optional(),
	error: z.string().min(1).optional(),
	meta: z.string().min(1).optional(),
});
export const propsSchema = z.object({
	title: z.string().min(1).optional(),
	jobs: z.array(jobSchema),
	defaultFilter: z.enum(["all", "image", "video", "audio"]).optional(),
});

export const GenerationQueueOpenUISpec = {
	name: "GenerationQueue",
	description:
		"A gallery of image, video and audio generation jobs in their live states (queued, running, done, failed) with a type filter and cancel, retry and open actions.",
	props: propsSchema,
};
