"use client";

import { Toggle, ToggleGroup } from "@ui-sdk/react/toggle";
import type { ComponentProps, FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "../../schemas/index.js";
import { Button } from "../Button/Button.js";
import { Input } from "../Input/Input.js";

export type FeedbackValue = "up" | "down" | null;

export type FeedbackLabels = {
	group?: string;
	helpful?: string;
	notHelpful?: string;
	notePrompt?: string;
	notePlaceholder?: string;
	submit?: string;
	cancel?: string;
	saved?: string;
};

export type FeedbackProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> & {
	value?: FeedbackValue;
	defaultValue?: FeedbackValue;
	onValueChange?: (value: FeedbackValue) => void;
	onNoteSubmit?: (note: string) => void | Promise<void>;
	disabled?: boolean;
	locale?: Locale;
	labels?: FeedbackLabels;
};

function ThumbUpIcon({ filled = false }: { filled?: boolean }) {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			fill={filled ? "currentColor" : "none"}
			stroke="currentColor"
			strokeWidth="1.7"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d="M7 11v9H4a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h3Zm0 0 3.2-6.4A1.8 1.8 0 0 1 13.5 5.4V9h5.2a2 2 0 0 1 2 2.3l-1.1 7a2 2 0 0 1-2 1.7H7" />
		</svg>
	);
}

function ThumbDownIcon({ filled = false }: { filled?: boolean }) {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			fill={filled ? "currentColor" : "none"}
			stroke="currentColor"
			strokeWidth="1.7"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d="M17 13V4h3a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-3Zm0 0-3.2 6.4a1.8 1.8 0 0 1-3.3-.8V15H5.3a2 2 0 0 1-2-2.3l1.1-7a2 2 0 0 1 2-1.7H17" />
		</svg>
	);
}

function CheckIcon() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d="m5 12.5 4.5 4.5L19 7.5" />
		</svg>
	);
}

export function Feedback({
	value: controlledValue,
	defaultValue = null,
	onValueChange,
	onNoteSubmit,
	disabled = false,
	locale = "en",
	labels,
	className,
	...props
}: FeedbackProps) {
	const [uncontrolledValue, setUncontrolledValue] = useState<FeedbackValue>(defaultValue);
	const value = controlledValue !== undefined ? controlledValue : uncontrolledValue;
	const noteEnabled = Boolean(onNoteSubmit);
	const [note, setNote] = useState("");
	const [noteOpen, setNoteOpen] = useState(value === "down");
	const [noteSubmitted, setNoteSubmitted] = useState(false);

	const [submitting, setSubmitting] = useState(false);
	const submission = useRef<object | null>(null);

	useEffect(() => {
		setNote("");
		setNoteOpen(value === "down" && noteEnabled);
		setNoteSubmitted(false);
		setSubmitting(false);
		return () => {
			submission.current = null;
		};
	}, [value, noteEnabled]);

	const ar = locale === "ar";
	const copy = {
		group: labels?.group ?? (ar ? "تقييم الرد" : "Rate reply"),
		helpful: labels?.helpful ?? (ar ? "مفيد" : "Helpful"),
		notHelpful: labels?.notHelpful ?? (ar ? "غير مفيد" : "Not helpful"),
		notePrompt: labels?.notePrompt ?? (ar ? "ما الذي كان ناقصًا أو غير دقيق؟" : "What was missing or inaccurate?"),
		notePlaceholder: labels?.notePlaceholder ?? (ar ? "أضف ملاحظة قصيرة (اختياري)" : "Add a short note (optional)"),
		submit: labels?.submit ?? (ar ? "إرسال التقييم" : "Send feedback"),
		cancel: labels?.cancel ?? (ar ? "إلغاء" : "Cancel"),
		saved: labels?.saved ?? (ar ? "تم حفظ التقييم" : "Feedback recorded"),
	};

	const handleGroupChange = (nextValues: readonly ("up" | "down")[]) => {
		const next: FeedbackValue = nextValues[0] ?? null;
		if (controlledValue === undefined) setUncontrolledValue(next);
		onValueChange?.(next);
	};

	const showNoteDrawer = Boolean(onNoteSubmit && value === "down" && noteOpen);
	const showSaved = value !== null && (!onNoteSubmit || value === "up" || noteSubmitted);

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!onNoteSubmit || disabled || !showNoteDrawer || submission.current) return;
		const request = {};
		submission.current = request;
		setSubmitting(true);
		try {
			await onNoteSubmit(note.trim());
			if (submission.current !== request) return;
			setNote("");
			setNoteOpen(false);
			setNoteSubmitted(true);
		} catch {
			return;
		} finally {
			if (submission.current === request) {
				submission.current = null;
				setSubmitting(false);
			}
		}
	};

	const handleCancel = () => {
		submission.current = null;
		setSubmitting(false);
		setNote("");
		setNoteOpen(false);
	};

	return (
		<div {...props} className={["ts-feedback-root", className].filter(Boolean).join(" ")}>
			<div className="ts-feedback-bar">
				<ToggleGroup<"up" | "down">
					value={value ? [value] : []}
					onValueChange={handleGroupChange}
					disabled={disabled}
					aria-label={copy.group}
					className="ts-feedback"
					data-slot="feedback"
				>
					<Toggle
						value="up"
						aria-label={copy.helpful}
						className="ts-feedback__btn ts-motion-press"
						data-slot="feedback-up"
					>
						<span className="ts-motion-swap ts-motion-swap--icon" aria-hidden="true">
							<span data-ts-off={value === "up" ? "" : undefined}>
								<ThumbUpIcon />
							</span>
							<span data-ts-off={value === "up" ? undefined : ""}>
								<ThumbUpIcon filled />
							</span>
						</span>
					</Toggle>
					<Toggle
						value="down"
						aria-label={copy.notHelpful}
						className="ts-feedback__btn ts-motion-press"
						data-slot="feedback-down"
					>
						<span className="ts-motion-swap ts-motion-swap--icon" aria-hidden="true">
							<span data-ts-off={value === "down" ? "" : undefined}>
								<ThumbDownIcon />
							</span>
							<span data-ts-off={value === "down" ? undefined : ""}>
								<ThumbDownIcon filled />
							</span>
						</span>
					</Toggle>
				</ToggleGroup>
				{showSaved && (
					<span className="ts-feedback__saved" role="status" data-slot="feedback-saved">
						<CheckIcon />
						{copy.saved}
					</span>
				)}
			</div>
			{showNoteDrawer && (
				<form className="ts-feedback-drawer" data-slot="feedback-note" onSubmit={handleSubmit}>
					<p className="ts-feedback-drawer__prompt">{copy.notePrompt}</p>
					<Input
						value={note}
						onValueChange={setNote}
						placeholder={copy.notePlaceholder}
						aria-label={copy.notePlaceholder}
						disabled={disabled || submitting}
					/>
					<div className="ts-feedback-drawer__actions">
						<Button type="submit" variant="solid" size="sm" disabled={disabled || submitting}>
							{copy.submit}
						</Button>
						<Button type="button" variant="ghost" size="sm" onClick={handleCancel} disabled={disabled}>
							{copy.cancel}
						</Button>
					</div>
				</form>
			)}
		</div>
	);
}
