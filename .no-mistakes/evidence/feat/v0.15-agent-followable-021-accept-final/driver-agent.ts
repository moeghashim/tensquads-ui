"use client";

import { createAgent, registerTools } from "@ui-sdk/react/agent";

export const agent = createAgent({
  allow: (step) => !step.confirm,
});

export const unregisterAgentTools = registerTools(agent, {
  allow: (step) => !step.confirm,
});