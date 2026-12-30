"use client";

import { createContext, type ReactNode, useMemo } from "react";
import type { AgentSlug } from "../../schemas/index.js";

export type ReportSummary = {
	id: string;
	title: string;
	description?: string;
	/** A day as `"2026-12-28"`. */
	date?: string;
	squadmate?: AgentSlug;
};

export interface ReportData {
	reports: readonly ReportSummary[];
	onOpen: (id: string) => void;
}

export const ReportDataContext = createContext<ReportData | null>(null);

export interface ReportDataProviderProps extends ReportData {
	children?: ReactNode;
}

/** The reports of the host. An OpenUI ReportCard gets its words from here only. */
export function ReportDataProvider({ reports, onOpen, children }: ReportDataProviderProps) {
	const data = useMemo(() => ({ reports, onOpen }), [reports, onOpen]);
	return <ReportDataContext value={data}>{children}</ReportDataContext>;
}
