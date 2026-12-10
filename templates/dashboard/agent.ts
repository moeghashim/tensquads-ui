"use client";

import { createAgent, registerTools } from "@ui-sdk/react/agent";
import { useEffect } from "react";

export type DashboardAgent = ReturnType<typeof createAgent>;

let dashboardAgent: DashboardAgent | null = null;

export function getDashboardAgent(): DashboardAgent {
	if (!dashboardAgent) {
		dashboardAgent = createAgent({
			allow: (step) => !step.confirm,
		});
	}
	return dashboardAgent;
}

export function registerDashboardAgentTools(): () => void {
	if (typeof document === "undefined") return () => {};
	return registerTools(getDashboardAgent(), {
		allow: (step) => !step.confirm,
	});
}

export function useDashboardAgentTools(): void {
	useEffect(() => registerDashboardAgentTools(), []);
}
