import { z } from "zod/v4";

const range = z.object({ start: z.iso.date(), end: z.iso.date() });

export const DateRangePickerOpenUISpec = {
	name: "DateRangePicker",
	description: "A labeled picker for a start and end date. Give every date as a Gregorian YYYY-MM-DD string.",
	props: z.object({
		label: z.string().min(1),
		defaultValue: range.nullable().optional(),
		min: z.iso.date().optional(),
		max: z.iso.date().optional(),
		presets: z.array(z.object({ label: z.string().min(1), value: range })).optional(),
		disabled: z.boolean().default(false),
		invalid: z.boolean().default(false),
	}),
};
