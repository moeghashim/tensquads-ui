import { z } from "zod/v4";

const timeString = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/, "Use HH:MM or HH:MM:SS.");
export const timeInputProps = z.object({
	label: z.string().min(1),
	value: timeString.nullable().optional(),
	hourCycle: z.union([z.literal(12), z.literal(24)]).optional(),
	granularity: z.enum(["hour", "minute", "second"]).default("minute"),
	min: timeString.optional(),
	max: timeString.optional(),
	disabled: z.boolean().default(false),
	readOnly: z.boolean().default(false),
	name: z.string().min(1).optional(),
});

export const TimeInputOpenUISpec = {
	name: "TimeInput",
	description:
		"A segmented time input for hours, minutes, and optional seconds or day period. Give times as HH:MM on the 24-hour clock.",
	props: timeInputProps,
};
