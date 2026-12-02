import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { ActionHandlerContext } from "../../openui/action-handler.js";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { ApprovalCard } from "./ApprovalCard.js";

const propsSchema = z.object({
	approvalId: z.string().min(1),
	action: z.string().min(1),
	content: z.string().min(1),
	contentHash: z.string().min(1),
	rule: z.string().nullable().optional(),
	limit: z.number().int().nonnegative().nullable().optional(),
	actionLabels: z.record(z.string(), z.string()).optional(),
	locale: z.enum(["en", "ar"]).default("en"),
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
	amount: z.number().int().nonnegative().nullable().optional(),
	bot: z.string().min(1).optional(),
	taskId: z.string().min(1).optional(),
	risk: z.enum(["low", "medium", "high"]).optional(),
	expiresAt: z.string().min(1).nullable().optional(),
	allowAlways: z.boolean().optional(),
	alwaysAllowHint: z.string().min(1).optional(),
});

export const ApprovalCardOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "ApprovalCard",
	description:
		"An approval request with optional risk level, expiry countdown, Allow once, Always allow, and Deny actions.",
	props: propsSchema,
	component: function OpenUIApprovalCard({ props }) {
		const onAction = useContext(ActionHandlerContext);
		const streaming = useIsStreaming();
		const upgraded = props.risk !== undefined || props.expiresAt !== undefined || props.allowAlways !== undefined;
		return createElement(ApprovalCard, {
			request: {
				approvalId: props.approvalId,
				action: props.action,
				content: props.content,
				contentHash: props.contentHash,
				rule: props.rule ?? null,
				limit: props.limit ?? null,
				amount: props.amount ?? null,
				bot: props.bot ?? "",
				taskId: props.taskId ?? "",
			},
			locale: props.locale,
			actionLabels: props.actionLabels,
			ruleLabels: props.ruleLabels,
			labels: props.labels,
			risk: props.risk,
			expiresAt: props.expiresAt,
			allowAlways: props.allowAlways,
			alwaysAllowHint: props.alwaysAllowHint,
			disabled: streaming,
			onDecision: ({ type, approvalId, contentHash, decision }, details) => {
				const scope = details?.scope;
				const label =
					decision === "approve"
						? scope === "always"
							? (props.labels?.alwaysAllow ?? (props.locale === "ar" ? "السماح دائمًا" : "Always allow"))
							: upgraded
								? (props.labels?.allowOnce ?? (props.locale === "ar" ? "السماح مرة واحدة" : "Allow once"))
								: (props.labels?.approve ?? (props.locale === "ar" ? "موافقة" : "Approve"))
						: upgraded
							? (props.labels?.deny ?? (props.locale === "ar" ? "رفض" : "Deny"))
							: (props.labels?.decline ?? (props.locale === "ar" ? "رفض" : "Decline"));
				const params =
					decision === "approve" && upgraded && scope
						? { approvalId, contentHash, decision, scope }
						: { approvalId, contentHash, decision };
				return onAction?.({
					type,
					params,
					humanFriendlyMessage: label,
					formName: "ApprovalCard",
					formState: {},
				});
			},
		});
	},
});

registerComponent(ApprovalCardOpenUI);
