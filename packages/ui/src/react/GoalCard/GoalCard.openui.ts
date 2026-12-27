"use client";

import { createElement, useContext, useRef, useState } from "react";
import { type ActionHandler, ActionHandlerContext } from "../../openui/action-handler.js";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { useIsStreaming } from "../../openui/react-lang.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useControlsDisabled, useUnsent } from "../../openui/unfinished.js";
import { GoalCard } from "./GoalCard.js";
import { GoalCardOpenUISpec, propsSchema } from "./GoalCard.openui.schema.js";

export const GoalCardOpenUI: OpenUIComponentDefinition = defineComponent({
	...GoalCardOpenUISpec,
	component: function OpenUIGoalCard({ props }) {
		const locale = useContext(OpenUILocaleContext);
		const onAction = useContext(ActionHandlerContext);
		const streaming = useIsStreaming();
		const controlsDisabled = useControlsDisabled();
		const lock = useRef(false);
		const [locked, setLocked] = useState(false);
		const parsed = propsSchema.safeParse(props);
		const canRun = parsed.success && parsed.data.nextStep && parsed.data.allowRun !== false && onAction;
		const canSkip = parsed.success && parsed.data.nextStep && parsed.data.allowSkip !== false && onAction;
		const canResolve = parsed.success && parsed.data.blockers?.length && onAction;
		const unsent = useUnsent(!locked && Boolean(canRun || canSkip || canResolve));
		if (!parsed.success) {
			if (streaming) return null;
			throw parsed.error;
		}
		const data = parsed.data;
		const dispatch = async (event: Parameters<ActionHandler>[0]) => {
			if (controlsDisabled || lock.current || !onAction) return false;
			lock.current = true;
			setLocked(true);
			try {
				const accepted = await onAction(event);
				if (accepted !== false) return true;
			} catch {}
			lock.current = false;
			setLocked(false);
			return false;
		};
		return createElement(GoalCard, {
			agent: data.agent,
			goal: data.goal,
			subGoals: data.subGoals,
			due: data.due,
			nextStep: data.nextStep,
			blockers: data.blockers,
			completedText: data.completedText,
			locale,
			disabled: controlsDisabled || locked || unsent,
			onRunNow: canRun
				? (step) =>
						dispatch({
							type: "GoalCardRunNow",
							params: { agent: data.agent, goal: data.goal, step: step.label },
							humanFriendlyMessage: locale === "ar" ? `تشغيل الآن: ${step.label}` : `Run now: ${step.label}`,
							formName: "GoalCard",
							formState: {},
						})
				: undefined,
			onSkip: canSkip
				? (step) =>
						dispatch({
							type: "GoalCardSkip",
							params: { agent: data.agent, goal: data.goal, step: step.label },
							humanFriendlyMessage: locale === "ar" ? `تخطي: ${step.label}` : `Skip: ${step.label}`,
							formName: "GoalCard",
							formState: {},
						})
				: undefined,
			onResolve: canResolve
				? (blocker) =>
						dispatch({
							type: "GoalCardResolveBlocker",
							params: {
								agent: data.agent,
								goal: data.goal,
								blockerId: blocker.id,
								title: blocker.title,
							},
							humanFriendlyMessage:
								blocker.actionLabel ??
								(locale === "ar" ? `مراجعة: ${blocker.title}` : `Review: ${blocker.title}`),
							formName: "GoalCard",
							formState: {},
						})
				: undefined,
		});
	},
});

registerComponent(GoalCardOpenUI);
