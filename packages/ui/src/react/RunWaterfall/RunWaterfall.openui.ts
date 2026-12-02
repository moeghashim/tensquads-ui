import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext, useState } from "react";
import { z } from "zod/v4";
import { ActionHandlerContext } from "../../openui/action-handler.js";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { AgentSlugSchema, LocaleSchema } from "../../schemas/index.js";
import { RunWaterfall, type RunWaterfallAction, type RunWaterfallStep } from "./RunWaterfall.js";

const outputSchema = z.object({
	kind: z.enum(["source", "draft", "link", "file"]),
	label: z.string().min(1),
	url: z.string().min(1).nullable().optional(),
	meta: z.string().min(1).nullable().optional(),
});

const detailSchema = z.object({
	input: z.string().min(1).nullable().optional(),
	error: z.string().min(1).nullable().optional(),
	outputs: z.array(outputSchema).optional(),
	retryable: z.boolean().optional(),
});

const stepFields = {
	id: z.string().min(1),
	agent: AgentSlugSchema,
	title: z.string().min(1),
	kind: z.string().min(1).nullable().optional(),
	start: z.number().nonnegative(),
	duration: z.number().nonnegative(),
	durationLabel: z.string().min(1).nullable().optional(),
	status: z.enum(["running", "paused", "done", "failed"]),
	defaultFolded: z.boolean().optional(),
	detail: detailSchema.nullable().optional(),
};

const childStepSchema = z.object({
	...stepFields,
	children: z.array(z.never()).max(0).optional(),
});

const stepSchema = z.object({
	...stepFields,
	children: z.array(childStepSchema).optional(),
});

const statSchema = z.object({
	label: z.string().min(1),
	value: z.string().min(1),
});

const runWaterfallPropsSchema = z.object({
	title: z.string().min(1).describe("Job title"),
	state: z.enum(["working", "paused", "done", "failed"]).describe("Current job state"),
	scale: z.number().positive().describe("Total axis span in the selected time unit"),
	steps: z.array(stepSchema).min(1).describe("Top-level steps with optional nested child steps (up to 2 levels deep)"),
	unit: z.enum(["minutes", "hours"]).default("minutes").describe("Time axis unit"),
	now: z.number().nonnegative().nullable().optional().describe("Current elapsed position for the live playhead"),
	subtitle: z.string().min(1).nullable().optional().describe("Short job summary line"),
	stats: z.array(statSchema).optional().describe("Summary metric tiles"),
	ticks: z.array(z.number().nonnegative()).optional().describe("Axis tick positions"),
	pauseNote: z.string().min(1).nullable().optional().describe("Reason the job is paused"),
	defaultSelectedStepId: z.string().min(1).nullable().optional().describe("Initially selected step ID"),
	locale: LocaleSchema.optional().describe("Display locale"),
});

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
		disabled: streaming || locked,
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
	name: "RunWaterfall",
	description:
		"A time-axis waterfall showing a background job's lanes, nested steps, live playhead, and step details.",
	props: runWaterfallPropsSchema,
	component: RunWaterfallOpenUIView,
});

registerComponent(RunWaterfallOpenUI);
