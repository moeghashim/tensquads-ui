import { z } from "zod/v4";

const propsSchema = z.object({
	approvalId: z.string().min(1),
	action: z.string().min(1),
	content: z.string().min(1),
	contentHash: z.string().min(1),
	rule: z.string().nullable().optional(),
	limit: z
		.number()
		.int()
		.nonnegative()
		.nullable()
		.optional()
		.describe("Optional limit in integer millionths of a US dollar; 20000000 is $20.00"),
	actionLabels: z.record(z.string(), z.string()).optional(),
	locale: z.enum(["en", "ar"]).optional(),
	labels: z
		.object({
			approve: z.string().min(1).optional(),
			decline: z.string().min(1).optional(),
			approved: z.string().min(1).optional(),
			declined: z.string().min(1).optional(),
			limit: z.string().min(1).optional(),
			amount: z.string().min(1).optional(),
			task: z.string().min(1).optional(),
			allowOnce: z.string().min(1).optional(),
			alwaysAllow: z.string().min(1).optional(),
			deny: z.string().min(1).optional(),
			allowedOnce: z.string().min(1).optional(),
			allowedAlways: z.string().min(1).optional(),
			denied: z.string().min(1).optional(),
			riskLow: z.string().min(1).optional(),
			riskMedium: z.string().min(1).optional(),
			riskHigh: z.string().min(1).optional(),
			expiresIn: z.string().min(1).optional(),
			expired: z.string().min(1).optional(),
			expiredOutcome: z.string().min(1).optional(),
		})
		.optional(),
	ruleLabels: z.record(z.string(), z.string()).optional(),
	amount: z
		.number()
		.int()
		.nonnegative()
		.nullable()
		.optional()
		.describe("Optional amount in integer millionths of a US dollar; 20000000 is $20.00"),
	bot: z.string().min(1).optional(),
	taskId: z.string().min(1).optional(),
	risk: z.enum(["low", "medium", "high"]).optional(),
	expiresAt: z.string().min(1).nullable().optional(),
	allowAlways: z.boolean().optional(),
	alwaysAllowHint: z.string().min(1).optional(),
});

export const ApprovalCardOpenUISpec = {
	name: "ApprovalCard",
	description:
		"An approval request with optional risk level, expiry countdown, Allow once, Always allow, and Deny actions. amount and limit, where listed, are integer millionths of a US dollar (20000000 is $20.00); write another currency in action or content instead.",
	props: propsSchema,
};
