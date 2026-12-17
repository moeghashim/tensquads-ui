import { z } from "zod/v4";

export function isSafeMediaUrl(value: string) {
	if (!/^(?:https?:\/\/[^/]|\/(?!\/))/i.test(value) || value.includes("\\") || value.trim() !== value) return false;
	try {
		const url = new URL(value, "https://media.invalid");
		return (
			(url.protocol === "https:" || url.protocol === "http:") &&
			(!value.startsWith("/") || url.origin === "https://media.invalid")
		);
	} catch {
		return false;
	}
}
const url = z.string().refine(isSafeMediaUrl).describe("HTTP(S) or a root-relative path");
export const propsSchema = z.object({
	src: z.union([url, z.array(z.object({ src: url, type: z.string().optional() })).min(1)]),
	poster: url.optional(),
	title: z.string().optional(),
	caption: z.string().optional(),
	aspectRatio: z.enum(["16/9", "4/3", "1/1", "9/16"]).optional(),
	autoPlay: z.boolean().optional(),
	loop: z.boolean().optional(),
	muted: z.boolean().optional(),
	playsInline: z.boolean().optional(),
	previewOnHover: z.boolean().optional(),
	tracks: z
		.array(
			z.object({
				src: url,
				srcLang: z.string(),
				label: z.string(),
				kind: z.enum(["captions", "subtitles"]).optional(),
				default: z.boolean().optional(),
			}),
		)
		.optional(),
	playbackRates: z.array(z.number().positive()).optional(),
});
export const VideoPlayerOpenUISpec = {
	name: "VideoPlayer",
	description: "Play a video with a poster, localized controls and optional caption tracks.",
	props: propsSchema,
};
