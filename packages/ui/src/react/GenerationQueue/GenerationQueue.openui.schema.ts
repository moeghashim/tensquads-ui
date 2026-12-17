import { z } from "zod/v4";

const mediaUrl = z.string().refine((value) => {
	if (value.startsWith("/") && !value.startsWith("//")) return true;
	try {
		const { protocol } = new URL(value);
		return protocol === "http:" || protocol === "https:";
	} catch {
		return false;
	}
}, "Use an http, https or relative / media URL.");

const videoSourceSchema = z.object({
	src: mediaUrl,
	type: z.string().min(1).optional(),
});

const jobSchema = z.object({
	id: z.string().min(1),
	type: z.enum(["image", "video", "audio"]),
	prompt: z.string().min(1),
	status: z.enum(["queued", "running", "done", "failed"]),
	position: z.number().int().positive().optional().describe("1-based position in the queue for queued jobs"),
	progress: z.number().min(0).max(100).optional().describe("Completion percentage (0 to 100) for running jobs"),
	eta: z
		.union([z.number().nonnegative(), z.string().min(1)])
		.optional()
		.describe("Estimated time remaining in seconds (for example 12) or display text"),
	src: z.string().min(1).optional(),
	videoSrc: z
		.union([mediaUrl, z.array(videoSourceSchema).min(1)])
		.optional()
		.describe("Playable video URL or source list for completed video jobs"),
	seconds: z.number().nonnegative().optional().describe("Duration in seconds for video or audio jobs"),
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
