import { z } from "zod/v4";

const subGoalSchema = z.object({
	id: z.string().min(1),
	label: z.string().min(1),
	progress: z.number().min(0).max(1).describe("Sub-goal completion fraction from 0 to 1; 0.45 is 45% and 1 is done"),
});
const blockerSchema = z.object({
	id: z.string().min(1),
	title: z.string().min(1),
	detail: z.string().min(1).optional(),
	actionLabel: z.string().min(1).optional(),
});
export const propsSchema = z.object({
	agent: z.string().min(1),
	goal: z.string().min(1),
	subGoals: z.array(subGoalSchema).min(1),
	due: z.string().min(1).optional(),
	nextStep: z.string().min(1).optional(),
	blockers: z.array(blockerSchema).optional(),
	completedText: z.string().min(1).optional(),
	allowRun: z.boolean().optional(),
	allowSkip: z.boolean().optional(),
});

export const GoalCardOpenUISpec = {
	name: "GoalCard",
	description:
		"A squadmate goal card with a progress ring, sub-goals, optional blockers, and a next step with Run now and Skip actions.",
	props: propsSchema,
};
