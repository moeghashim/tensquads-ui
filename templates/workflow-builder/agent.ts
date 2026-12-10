"use client";

import { type AgentAction, createAgent, registerTools } from "@ui-sdk/react/agent";

export type BuilderAgent = ReturnType<typeof createAgent>;
export type BuilderConfirmHandler = (
	step: AgentAction,
	context: { signal: AbortSignal },
) => boolean | Promise<boolean>;

let builderAgent: BuilderAgent | null = null;
let confirmHandler: BuilderConfirmHandler | null = null;

export function getBuilderAgent(): BuilderAgent {
	if (!builderAgent) {
		builderAgent = createAgent({
			allow: (step, context) => {
				if (!step.confirm) return true;
				return confirmHandler ? confirmHandler(step, context) : false;
			},
		});
	}
	return builderAgent;
}

export function setBuilderAgentConfirmHandler(handler: BuilderConfirmHandler | null): () => void {
	confirmHandler = handler;
	return () => {
		if (confirmHandler === handler) confirmHandler = null;
	};
}

export function registerBuilderAgentTools(): () => void {
	if (typeof document === "undefined") return () => {};
	return registerTools(getBuilderAgent(), {
		allow: (step) => !step.confirm,
	});
}
