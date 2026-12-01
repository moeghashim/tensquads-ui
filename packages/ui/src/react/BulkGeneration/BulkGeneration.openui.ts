import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { ActionHandlerContext } from "../../openui/action-handler.js";
import { defineComponent } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { AgentSlugSchema } from "../../schemas/index.js";
import { BulkGeneration } from "./BulkGeneration.js";

const rowSchema = z.object({
	id: z.string().min(1),
	name: z.string().min(1),
	meta: z.string().optional(),
	before: z.string().optional(),
	output: z.string().optional(),
	status: z.enum(["queued", "running", "done", "failed"]),
	error: z.string().optional(),
});

const propsSchema = z.object({
	title: z.string().min(1),
	instruction: z.string().min(1),
	rows: z.array(rowSchema),
	status: z.enum(["running", "paused", "review", "applying", "applied"]).default("review"),
	costPerRow: z.number().nonnegative().optional(),
	agent: AgentSlugSchema.optional(),
	locale: z.enum(["en", "ar"]).default("en"),
	excludedIds: z.array(z.string()).optional(),
	applyProgress: z.number().min(0).max(100).optional(),
	appliedSummary: z.string().optional(),
});

export const BulkGenerationOpenUI = defineComponent({
	name: "BulkGeneration",
	description:
		"A bulk generation job showing row status map, counts, SAR cost, review selection, retry, apply and undo.",
	props: propsSchema,
	component: function OpenUIBulkGeneration({ props }) {
		const onAction = useContext(ActionHandlerContext);
		const streaming = useIsStreaming();
		const ar = props.locale === "ar";
		return createElement(BulkGeneration, {
			title: props.title,
			instruction: props.instruction,
			rows: props.rows,
			defaultStatus: props.status,
			costPerRow: props.costPerRow,
			agent: props.agent,
			locale: props.locale,
			defaultExcludedIds: props.excludedIds,
			applyProgress: props.applyProgress,
			appliedSummary: props.appliedSummary,
			disabled: streaming,
			onPause: () =>
				onAction?.({
					type: "BulkGenerationPause",
					params: { title: props.title },
					humanFriendlyMessage: ar ? "إيقاف مؤقت" : "Pause",
					formName: "BulkGeneration",
					formState: {},
				}),
			onResume: () =>
				onAction?.({
					type: "BulkGenerationResume",
					params: { title: props.title },
					humanFriendlyMessage: ar ? "استئناف" : "Resume",
					formName: "BulkGeneration",
					formState: {},
				}),
			onCancel: () =>
				onAction?.({
					type: "BulkGenerationCancel",
					params: { title: props.title },
					humanFriendlyMessage: ar ? "إلغاء" : "Cancel",
					formName: "BulkGeneration",
					formState: {},
				}),
			onRetryRow: (rowId) =>
				onAction?.({
					type: "BulkGenerationRetryRow",
					params: { title: props.title, rowId },
					humanFriendlyMessage: ar ? `إعادة محاولة ${rowId}` : `Retry ${rowId}`,
					formName: "BulkGeneration",
					formState: {},
				}),
			onRetryFailed: (rowIds) =>
				onAction?.({
					type: "BulkGenerationRetryFailed",
					params: { title: props.title, rowIds },
					humanFriendlyMessage: ar ? `إعادة ${rowIds.length} فاشلة` : `Retry ${rowIds.length} failed`,
					formName: "BulkGeneration",
					formState: {},
				}),
			onApply: (rowIds) =>
				onAction?.({
					type: "BulkGenerationApply",
					params: { title: props.title, rowIds },
					humanFriendlyMessage: ar ? `تطبيق ${rowIds.length}` : `Apply ${rowIds.length}`,
					formName: "BulkGeneration",
					formState: {},
				}),
			onUndo: () =>
				onAction?.({
					type: "BulkGenerationUndo",
					params: { title: props.title },
					humanFriendlyMessage: ar ? "تراجع" : "Undo",
					formName: "BulkGeneration",
					formState: {},
				}),
		});
	},
});

registerComponent(BulkGenerationOpenUI);
