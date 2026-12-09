import type { Locale } from "../../schemas/index.js";

export const WORKFLOW_STATUSES = [
	"backlog",
	"todo",
	"in-progress",
	"in-review",
	"ready",
	"done",
	"canceled",
	"blocked",
] as const;

export type WorkflowStatus = (typeof WORKFLOW_STATUSES)[number];

const STATUS_LABELS: Record<Locale, Record<WorkflowStatus, string>> = {
	en: {
		backlog: "Backlog",
		todo: "To do",
		"in-progress": "In progress",
		"in-review": "In review",
		ready: "Ready",
		done: "Done",
		canceled: "Canceled",
		blocked: "Blocked",
	},
	ar: {
		backlog: "في الانتظار",
		todo: "مطلوب",
		"in-progress": "قيد التنفيذ",
		"in-review": "قيد المراجعة",
		ready: "جاهز",
		done: "مكتمل",
		canceled: "ملغى",
		blocked: "متوقف",
	},
};

export function statusIconLabel(status: WorkflowStatus, locale: Locale = "en"): string {
	return STATUS_LABELS[locale][status];
}
