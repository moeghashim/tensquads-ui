import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext, useRef, useState } from "react";
import { z } from "zod/v4";
import { type ActionHandler, ActionHandlerContext } from "../../openui/action-handler.js";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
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

export const BulkGenerationOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "BulkGeneration",
	description:
		"A bulk generation job showing row status map, counts, SAR cost, review selection, retry, apply and undo.",
	props: propsSchema,
	component: function OpenUIBulkGeneration({ props }) {
		const onAction = useContext(ActionHandlerContext);
		const streaming = useIsStreaming();
		const parsed = propsSchema.safeParse(props);
		const incomingStatus = parsed.success ? parsed.data.status : "review";
		const incomingExcluded = parsed.success ? (parsed.data.excludedIds ?? []) : [];
		const [localStatus, setLocalStatus] = useState({ incoming: incomingStatus, value: incomingStatus });
		const excludedSignature = JSON.stringify(incomingExcluded);
		const [localExcluded, setLocalExcluded] = useState({ signature: excludedSignature, value: incomingExcluded });
		const currentStatus = useRef(incomingStatus);
		const lock = useRef(false);
		const [locked, setLocked] = useState(false);

		if (!parsed.success) {
			if (streaming) return null;
			throw parsed.error;
		}

		const data = parsed.data;
		const ar = data.locale === "ar";
		currentStatus.current = incomingStatus;
		if (localStatus.incoming !== incomingStatus) {
			setLocalStatus({ incoming: incomingStatus, value: incomingStatus });
		}
		if (localExcluded.signature !== excludedSignature) {
			setLocalExcluded({ signature: excludedSignature, value: incomingExcluded });
		}
		const dispatch = async (event: Parameters<ActionHandler>[0]) => {
			if (streaming || lock.current) return false;
			lock.current = true;
			setLocked(true);
			try {
				const accepted = await onAction?.(event);
				if (accepted !== false) return true;
			} catch {}
			lock.current = false;
			setLocked(false);
			return false;
		};
		return createElement(BulkGeneration, {
			title: data.title,
			instruction: data.instruction,
			rows: data.rows,
			status: localStatus.incoming === incomingStatus ? localStatus.value : incomingStatus,
			onStatusChange: (status) => {
				if (currentStatus.current === incomingStatus) setLocalStatus({ incoming: incomingStatus, value: status });
			},
			costPerRow: data.costPerRow,
			agent: data.agent,
			locale: data.locale,
			excludedIds: localExcluded.signature === excludedSignature ? localExcluded.value : incomingExcluded,
			onExcludedIdsChange: (value) => setLocalExcluded({ signature: excludedSignature, value }),
			applyProgress: data.applyProgress,
			appliedSummary: data.appliedSummary,
			disabled: streaming || locked,
			onPause: () =>
				dispatch({
					type: "BulkGenerationPause",
					params: { title: data.title },
					humanFriendlyMessage: ar ? "إيقاف مؤقت" : "Pause",
					formName: "BulkGeneration",
					formState: {},
				}),
			onResume: () =>
				dispatch({
					type: "BulkGenerationResume",
					params: { title: data.title },
					humanFriendlyMessage: ar ? "استئناف" : "Resume",
					formName: "BulkGeneration",
					formState: {},
				}),
			onCancel: () =>
				dispatch({
					type: "BulkGenerationCancel",
					params: { title: data.title },
					humanFriendlyMessage: ar ? "إلغاء" : "Cancel",
					formName: "BulkGeneration",
					formState: {},
				}),
			onRetryRow: (rowId) =>
				dispatch({
					type: "BulkGenerationRetryRow",
					params: { title: data.title, rowId },
					humanFriendlyMessage: ar ? `إعادة محاولة ${rowId}` : `Retry ${rowId}`,
					formName: "BulkGeneration",
					formState: {},
				}),
			onRetryFailed: (rowIds) =>
				dispatch({
					type: "BulkGenerationRetryFailed",
					params: { title: data.title, rowIds },
					humanFriendlyMessage: ar ? `إعادة ${rowIds.length} فاشلة` : `Retry ${rowIds.length} failed`,
					formName: "BulkGeneration",
					formState: {},
				}),
			onApply: (rowIds) =>
				dispatch({
					type: "BulkGenerationApply",
					params: { title: data.title, rowIds },
					humanFriendlyMessage: ar ? `تطبيق ${rowIds.length}` : `Apply ${rowIds.length}`,
					formName: "BulkGeneration",
					formState: {},
				}),
			onUndo: () =>
				dispatch({
					type: "BulkGenerationUndo",
					params: { title: data.title },
					humanFriendlyMessage: ar ? "تراجع" : "Undo",
					formName: "BulkGeneration",
					formState: {},
				}),
		});
	},
});

registerComponent(BulkGenerationOpenUI);
