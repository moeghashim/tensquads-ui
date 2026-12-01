import type { ComponentProps } from "react";
import { useState } from "react";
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

export type StatusIconProps = Omit<ComponentProps<"span">, "children"> & {
	status: WorkflowStatus;
	size?: number;
	locale?: Locale;
	label?: string;
	showLabel?: boolean;
};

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

function StatusGlyph({ status, size, swapped }: { status: WorkflowStatus; size: number; swapped: boolean }) {
	return (
		<svg
			key={status}
			className="ts-status-icon__svg"
			data-ts-swap={swapped ? "" : undefined}
			width={size}
			height={size}
			viewBox="0 0 16 16"
			aria-hidden="true"
		>
			{status === "backlog" && (
				<circle
					cx="8"
					cy="8"
					r="5.5"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.5"
					strokeDasharray="2.2 2.2"
				/>
			)}
			{status === "todo" && <circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" />}
			{status === "in-progress" && (
				<>
					<circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
					<path d="M8 2.5A5.5 5.5 0 0 1 13.5 8H8Z" fill="currentColor" />
				</>
			)}
			{status === "in-review" && (
				<>
					<circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
					<circle cx="8" cy="8" r="2.4" fill="currentColor" />
				</>
			)}
			{status === "ready" && (
				<>
					<circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
					<path
						d="m5.6 8.2 1.6 1.6 3.2-3.4"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.5"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</>
			)}
			{status === "done" && (
				<>
					<circle cx="8" cy="8" r="6.2" fill="currentColor" />
					<path
						d="m5.4 8.2 1.8 1.8 3.5-3.8"
						fill="none"
						stroke="var(--ts-text-inverse)"
						strokeWidth="1.6"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</>
			)}
			{status === "canceled" && (
				<>
					<circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
					<path d="m6 6 4 4m0-4-4 4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
				</>
			)}
			{status === "blocked" && (
				<>
					<circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
					<path d="M5.2 8h5.6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
				</>
			)}
		</svg>
	);
}

export function StatusIcon({
	status,
	size = 16,
	locale = "en",
	label,
	showLabel = false,
	className,
	...props
}: StatusIconProps) {
	const [frame, setFrame] = useState({ status, swapped: false });
	if (frame.status !== status) setFrame({ status, swapped: true });

	const resolvedLabel = label !== undefined ? label : statusIconLabel(status, locale);
	return (
		<span
			{...props}
			data-slot="status-icon"
			data-status={status}
			className={["ts-status-icon", `ts-status-icon--${status}`, className].filter(Boolean).join(" ")}
		>
			<span className="ts-status-icon__frame">
				<StatusGlyph status={status} size={size} swapped={frame.swapped} />
			</span>
			{resolvedLabel && (
				<span className={showLabel ? "ts-status-icon__label" : "ts-motion-sr-text"}>{resolvedLabel}</span>
			)}
		</span>
	);
}
