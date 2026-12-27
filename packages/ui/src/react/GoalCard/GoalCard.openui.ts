"use client";

import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext, useRef, useState } from "react";
import { type ActionHandler, ActionHandlerContext } from "../../openui/action-handler.js";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useUnsent } from "../../openui/unfinished.js";
import { GoalCard } from "./GoalCard.js";
import { GoalCardOpenUISpec, propsSchema } from "./GoalCard.openui.schema.js";

export const GoalCardOpenUI: OpenUIComponentDefinition = defineComponent({
	...GoalCardOpenUISpec,
	component: function OpenUIGoalCard({ props }) {
		const locale = useContext(OpenUILocaleContext);
		const onAction = useContext(ActionHandlerContext);
		const streaming = useIsStreaming();
		const unsent = useUnsent();
		const lock = useRef(false);
		const [locked, setLocked] = useState(false);
		const parsed = propsSchema.safeParse(props);
		if (!parsed.success) {
			if (streaming) return null;
			throw parsed.error;
		}
		const data = parsed.data;
		const allowRun = data.allowRun !== false;
		const allowSkip = data.allowSkip !== false;
		const dispatch = async (event: Parameters<ActionHandler>[0]) => {
			if (streaming || lock.current || !onAction) return false;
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
			disabled: streaming || locked || unsent,
			onRunNow:
				data.nextStep && allowRun && onAction
					? (step) =>
							dispatch({
								type: "GoalCardRunNow",
								params: { agent: data.agent, goal: data.goal, step: step.label },
								humanFriendlyMessage: locale === "ar" ? `تشغيل الآن: ${step.label}` : `Run now: ${step.label}`,
								formName: "GoalCard",
								formState: {},
							})
					: undefined,
			onSkip:
				data.nextStep && allowSkip && onAction
					? (step) =>
							dispatch({
								type: "GoalCardSkip",
								params: { agent: data.agent, goal: data.goal, step: step.label },
								humanFriendlyMessage: locale === "ar" ? `تخطي: ${step.label}` : `Skip: ${step.label}`,
								formName: "GoalCard",
								formState: {},
							})
					: undefined,
			onResolve:
				data.blockers?.length && onAction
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
