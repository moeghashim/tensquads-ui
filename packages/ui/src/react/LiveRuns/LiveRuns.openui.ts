import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { ActionHandlerContext } from "../../openui/action-handler.js";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { AgentSlugSchema } from "../../schemas/index.js";
import { LiveRuns } from "./LiveRuns.js";

const runSchema = z.object({
	id: z.string().min(1),
	agent: AgentSlugSchema,
	title: z.string().min(1),
	meta: z.string().optional(),
	reference: z.string().optional(),
	state: z.enum(["running", "needs", "done", "failed"]),
	startedAt: z.union([z.string(), z.number()]).optional(),
	endedAt: z.union([z.string(), z.number()]).optional(),
	durationSeconds: z.number().nonnegative().optional(),
	mine: z.boolean().optional(),
});

const propsSchema = z.object({
	runs: z.array(runSchema),
	now: z.union([z.string(), z.number()]).optional(),
	defaultFilter: z.enum(["all", "mine", "needs"]).optional(),
	title: z.string().min(1).optional(),
	emptyTitle: z.string().min(1).optional(),
	emptyDescription: z.string().min(1).optional(),
});

export const LiveRunsOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "LiveRuns",
	description:
		"A live ticker of squadmate runs happening now, newest first, with All, Mine and Needs you filters, rolling timers and an Open action for runs awaiting approval.",
	props: propsSchema,
	component: function OpenUILiveRuns({ props }) {
		const locale = useContext(OpenUILocaleContext);
		const onAction = useContext(ActionHandlerContext);
		const streaming = useIsStreaming();
		const parsed = propsSchema.safeParse(props);
		if (!parsed.success) {
			if (streaming) return null;
			throw parsed.error;
		}
		return createElement(LiveRuns, {
			...parsed.data,
			locale,
			disabled: streaming,
			onOpen: async (run) => {
				if (streaming) return;
				try {
					await onAction?.({
						type: "OpenRun",
						params: { runId: run.id, title: run.title },
						humanFriendlyMessage: locale === "ar" ? `فتح ${run.title}` : `Open ${run.title}`,
						formName: "LiveRuns",
						formState: {},
					});
				} catch {}
			},
		});
	},
});

registerComponent(LiveRunsOpenUI);
