import { z } from "zod/v4";

const searchActivitySourceSchema = z.object({
	id: z.string().min(1).describe("Stable source identifier"),
	label: z.string().min(1).describe("Short source name, such as Reviews"),
	state: z.enum(["queued", "reading", "done"]).describe("Whether the source waits, is being read, or is read"),
});

const searchActivityFindingSchema = z.object({
	id: z.string().min(1).describe("Stable finding identifier"),
	label: z.string().min(1).describe("Short finding, such as 657 reviews"),
});

export const searchActivityPropsSchema = z.object({
	state: z.enum(["searching", "done"]).describe("searching while the web search runs, done when it has ended"),
	sources: z
		.array(searchActivitySourceSchema)
		.min(1)
		.describe("Sources of the search; the first eight are drawn round the hub"),
	query: z.string().nullable().optional().describe("The search that runs now"),
	sourceCount: z.number().int().nonnegative().nullable().optional().describe("Sources read so far"),
	status: z.string().nullable().optional().describe("One status sentence, such as Reading · Reviews"),
	findings: z.array(searchActivityFindingSchema).nullable().optional().describe("Findings so far, one chip each"),
});

export const SearchActivityOpenUISpec = {
	name: "SearchActivity",
	description:
		"A host-driven web search scene: the query, up to eight sources that go from queued to reading to done round a hub, a source count, a status line and finding chips.",
	props: searchActivityPropsSchema,
};
