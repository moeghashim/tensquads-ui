"use client";

import { createElement, useContext, useRef, useState } from "react";
import { type ActionHandler, ActionHandlerContext } from "../../openui/action-handler.js";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { useIsStreaming } from "../../openui/react-lang.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useControlsDisabled, useUnsent } from "../../openui/unfinished.js";
import { BulkGeneration } from "./BulkGeneration.js";
import { BulkGenerationOpenUISpec, propsSchema } from "./BulkGeneration.openui.schema.js";

export const BulkGenerationOpenUI: OpenUIComponentDefinition = defineComponent({
	...BulkGenerationOpenUISpec,
	component: function OpenUIBulkGeneration({ props }) {
		const onAction = useContext(ActionHandlerContext);
		const contextLocale = useContext(OpenUILocaleContext);
		const streaming = useIsStreaming();
		const controlsDisabled = useControlsDisabled();
		const parsed = propsSchema.safeParse(props);
		const incomingStatus = parsed.success ? parsed.data.status : "review";
		const incomingExcluded = parsed.success ? (parsed.data.excludedIds ?? []) : [];
		const [localStatus, setLocalStatus] = useState({ incoming: incomingStatus, value: incomingStatus });
		const excludedSignature = JSON.stringify(incomingExcluded);
		const [localExcluded, setLocalExcluded] = useState({ signature: excludedSignature, value: incomingExcluded });
		const currentStatus = useRef(incomingStatus);
		const lock = useRef(false);
		const [locked, setLocked] = useState(false);

		const status = localStatus.incoming === incomingStatus ? localStatus.value : incomingStatus;
		const excluded = localExcluded.signature === excludedSignature ? localExcluded.value : incomingExcluded;
		const unsent = useUnsent(
			parsed.success &&
				!locked &&
				status !== "applying" &&
				(status !== "review" ||
					parsed.data.rows.some(
						(row) => row.status === "failed" || (row.status === "done" && !excluded.includes(row.id)),
					)),
		);
		if (!parsed.success) {
			if (streaming) return null;
			throw parsed.error;
		}

		const data = parsed.data;
		const locale = data.locale ?? contextLocale ?? "en";
		const ar = locale === "ar";
		currentStatus.current = incomingStatus;
		if (localStatus.incoming !== incomingStatus) {
			setLocalStatus({ incoming: incomingStatus, value: incomingStatus });
		}
		if (localExcluded.signature !== excludedSignature) {
			setLocalExcluded({ signature: excludedSignature, value: incomingExcluded });
		}
		const dispatch = async (event: Parameters<ActionHandler>[0]) => {
			if (controlsDisabled || lock.current) return false;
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
			status,
			onStatusChange: (status) => {
				if (currentStatus.current === incomingStatus) setLocalStatus({ incoming: incomingStatus, value: status });
			},
			costPerRow: data.costPerRow,
			agent: data.agent,
			locale,
			excludedIds: excluded,
			onExcludedIdsChange: (value) => setLocalExcluded({ signature: excludedSignature, value }),
			applyProgress: data.applyProgress,
			appliedSummary: data.appliedSummary,
			disabled: controlsDisabled || locked || unsent,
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
