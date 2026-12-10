import { z } from "zod/v4";

export const sliderProps = z
	.object({
		label: z.string().min(1),
		value: z.number().default(50),
		min: z.number().default(0),
		max: z.number().default(100),
		step: z.number().positive().default(1),
		disabled: z.boolean().default(false),
		name: z.string().min(1).optional(),
	})
	.refine(({ min, max }) => min < max, "Minimum must be less than maximum.")
	.refine(({ value, min, max }) => value >= min && value <= max, "Initial value must be within bounds.")
	.refine(({ value, min, step }) => {
		const steps = (value - min) / step;
		return Number.isFinite(steps) && Math.abs(steps - Math.round(steps)) <= 1e-8;
	}, "Initial value must align with the step from minimum.");

export const SliderOpenUISpec = {
	name: "Slider",
	description: "An accessible range slider for choosing a numeric value within bounds.",
	props: sliderProps,
};
