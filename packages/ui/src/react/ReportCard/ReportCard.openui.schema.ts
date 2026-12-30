import { z } from "zod/v4";

export const reportCardPropsSchema = z.object({
	reportId: z.string().min(1).describe("Id of a report from your instructions"),
});

export const ReportCardOpenUISpec = {
	name: "ReportCard",
	description:
		"A card that opens a report of the host. Use a report id from your instructions. Never write its title, figures or address.",
	props: reportCardPropsSchema,
};
