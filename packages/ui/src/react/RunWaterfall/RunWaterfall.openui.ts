"use client";

import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext, useState } from "react";
import type { z } from "zod/v4";
import { ActionHandlerContext } from "../../openui/action-handler.js";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useUnsent } from "../../openui/unfinished.js";
import { RunWaterfall, type RunWaterfallAction, type RunWaterfallStep } from "./RunWaterfall.js";
import { RunWaterfallOpenUISpec, type runWaterfallPropsSchema, type stepSchema } from "./RunWaterfall.openui.schema.js";

function normalizeStep(raw: z.infer<typeof stepSchema>): RunWaterfallStep {
	return {
		id: raw.id,
		agent: raw.agent,
		title: raw.title,
		kind: raw.kind ?? undefined,
		start: raw.start,
		duration: raw.duration,
		durationLabel: raw.durationLabel ?? undefined,
		status: raw.status,
		defaultFolded: raw.defaultFolded,
		detail: raw.detail
			? {
					input: raw.detail.input ?? undefined,
					error: raw.detail.error ?? undefined,
					outputs: raw.detail.outputs?.map((output) => ({
						kind: output.kind,
						label: output.label,
						url: output.url ?? undefined,
						meta: output.meta ?? undefined,
					})),
					retryable: raw.detail.retryable,
				}
			: undefined,
		children: raw.children?.map((child) => ({
			id: child.id,
			agent: child.agent,
			title: child.title,
			kind: child.kind ?? undefined,
			start: child.start,
			duration: child.duration,
			durationLabel: child.durationLabel ?? undefined,
			status: child.status,
			defaultFolded: child.defaultFolded,
			detail: child.detail
				? {
						input: child.detail.input ?? undefined,
						error: child.detail.error ?? undefined,
						outputs: child.detail.outputs?.map((output) => ({
							kind: output.kind,
							label: output.label,
							url: output.url ?? undefined,
							meta: output.meta ?? undefined,
						})),
						retryable: child.detail.retryable,
					}
				: undefined,
		})),
	};
}

const ACTION_LABELS: Record<"en" | "ar", Record<RunWaterfallAction, string>> = {
	en: {
		pause: "Pause",
		resume: "Resume",
		retry: "Retry",
		"retry-step": "Retry step",
	},
	ar: {
		pause: "إيقاف مؤقت",
		resume: "متابعة",
		retry: "إعادة المحاولة",
		"retry-step": "إعادة الخطوة",
	},
};

function RunWaterfallOpenUIView({ props }: { props: z.infer<typeof runWaterfallPropsSchema> }) {
	const rendererLocale = useContext(OpenUILocaleContext);
	const locale = props.locale ?? rendererLocale;
	const onAction = useContext(ActionHandlerContext);
	const streaming = useIsStreaming();
	const [locked, setLocked] = useState(false);
	const unsent = useUnsent(
		Boolean(
			!locked &&
				onAction &&
				(props.state !== "done" ||
					props.steps.some(
						(step) =>
							step.status === "failed" ||
							step.detail?.retryable ||
							step.children?.some((child) => child.status === "failed" || child.detail?.retryable),
					)),
		),
	);

	return createElement(RunWaterfall, {
		title: props.title,
		state: props.state,
		scale: props.scale,
		steps: props.steps.map(normalizeStep),
		unit: props.unit,
		now: props.now ?? undefined,
		subtitle: props.subtitle ?? undefined,
		stats: props.stats,
		ticks: props.ticks,
		pauseNote: props.pauseNote ?? undefined,
		defaultSelectedStepId: props.defaultSelectedStepId ?? null,
		locale,
		disabled: streaming || locked || unsent,
		onAction: onAction
			? async (action, payload) => {
					if (locked || streaming) return;
					setLocked(true);
					try {
						const accepted = await onAction({
							type: `run-waterfall.${action}`,
							params: {
								title: props.title,
								action,
								...(payload?.stepId ? { stepId: payload.stepId } : {}),
							},
							humanFriendlyMessage: ACTION_LABELS[locale][action],
							formName: "RunWaterfall",
							formState: {},
						});
						if (accepted === false) setLocked(false);
					} catch {
						setLocked(false);
					}
				}
			: undefined,
	});
}

export const RunWaterfallOpenUI: OpenUIComponentDefinition = defineComponent({
	...RunWaterfallOpenUISpec,
	component: RunWaterfallOpenUIView,
});

registerComponent(RunWaterfallOpenUI);
