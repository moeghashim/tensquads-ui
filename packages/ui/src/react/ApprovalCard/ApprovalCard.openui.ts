"use client";

import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext } from "react";
import { ActionHandlerContext } from "../../openui/action-handler.js";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { UNSENT_LINES, useUnsent } from "../../openui/unfinished.js";
import { ApprovalCard } from "./ApprovalCard.js";
import { ApprovalCardOpenUISpec } from "./ApprovalCard.openui.schema.js";
import { ApprovalNoteContext } from "./note.js";

export const ApprovalCardOpenUI: OpenUIComponentDefinition = defineComponent({
	...ApprovalCardOpenUISpec,
	component: function OpenUIApprovalCard({ props }) {
		const onAction = useContext(ActionHandlerContext);
		const contextLocale = useContext(OpenUILocaleContext);
		const locale = props.locale ?? contextLocale ?? "en";
		const streaming = useIsStreaming();
		const unsent = useUnsent("local");
		const upgraded = props.risk !== undefined || props.expiresAt !== undefined || props.allowAlways !== undefined;
		const card = createElement(ApprovalCard, {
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
			locale,
			actionLabels: props.actionLabels,
			ruleLabels: props.ruleLabels,
			labels: props.labels,
			risk: props.risk,
			expiresAt: props.expiresAt,
			allowAlways: props.allowAlways,
			alwaysAllowHint: props.alwaysAllowHint,
			disabled: streaming || unsent,
			onDecision: ({ type, approvalId, contentHash, decision }, details) => {
				const scope = details?.scope;
				const label =
					decision === "approve"
						? scope === "always"
							? (props.labels?.alwaysAllow ?? (locale === "ar" ? "السماح دائمًا" : "Always allow"))
							: upgraded
								? (props.labels?.allowOnce ?? (locale === "ar" ? "السماح مرة واحدة" : "Allow once"))
								: (props.labels?.approve ?? (locale === "ar" ? "موافقة" : "Approve"))
						: upgraded
							? (props.labels?.deny ?? (locale === "ar" ? "رفض" : "Deny"))
							: (props.labels?.decline ?? (locale === "ar" ? "رفض" : "Decline"));
				const params =
					decision === "approve" && upgraded && scope
						? { approvalId, contentHash, decision, scope }
						: { approvalId, contentHash, decision };
				return onAction?.({
					type,
					params,
					// The user turn names the subject, not only the button.
					humanFriendlyMessage: `${label}: ${props.actionLabels?.[props.action] ?? props.action}`,
					formName: "ApprovalCard",
					formState: {},
				});
			},
		});
		const note = unsent ? UNSENT_LINES.request[locale] : undefined;
		return createElement(ApprovalNoteContext, { value: note }, card);
	},
});

registerComponent(ApprovalCardOpenUI);
