"use client";

import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext } from "react";
import { ActionHandlerContext } from "../../openui/action-handler.js";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { ApprovalCard } from "./ApprovalCard.js";
import { ApprovalCardOpenUISpec } from "./ApprovalCard.openui.schema.js";

export const ApprovalCardOpenUI: OpenUIComponentDefinition = defineComponent({
	...ApprovalCardOpenUISpec,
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
