"use client";

import { createElement, useContext } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { useIsStreaming } from "../../openui/react-lang.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useHideEmpty } from "../../openui/unfinished.js";
import { ReportDataContext } from "./context.js";
import { ReportCard } from "./ReportCard.js";
import { ReportCardOpenUISpec, reportCardPropsSchema } from "./ReportCard.openui.schema.js";

const UNKNOWN = {
	en: "This report is not available.",
	ar: "هذا التقرير غير متاح.",
};

// Opening a report is not an answer: it sends nothing, so a locked or old reply opens it too.
function ReportCardOpenUIView({ props }: { props: z.infer<typeof reportCardPropsSchema> }) {
	const locale = useContext(OpenUILocaleContext);
	const data = useContext(ReportDataContext);
	const streaming = useIsStreaming();
	const parsed = reportCardPropsSchema.safeParse(props);
	if (!parsed.success && !streaming) throw parsed.error;

	const report = data?.reports.find((item) => item.id === parsed.data?.reportId);
	if (useHideEmpty(!report)) return null;
	if (!data || !report) return createElement("p", { "data-slot": "report-card-empty" }, UNKNOWN[locale]);
	return createElement(ReportCard, {
		title: report.title,
		description: report.description,
		date: report.date,
		squadmate: report.squadmate,
		onOpen: () => data.onOpen(report.id),
		locale,
	});
}

export const ReportCardOpenUI: OpenUIComponentDefinition = defineComponent({
	...ReportCardOpenUISpec,
	component: ReportCardOpenUIView,
});

registerComponent(ReportCardOpenUI);
