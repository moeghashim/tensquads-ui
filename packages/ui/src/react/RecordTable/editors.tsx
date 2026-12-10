"use client";

// Adapted from Signalt's record table (github.com/Codehagen/Table, MIT).

import { type KeyboardEvent as ReactKeyboardEvent, useEffect, useRef, useState } from "react";
import { ICON_PATHS } from "../../icons/icons.js";
import type { Locale } from "../../schemas/index.js";
import { Avatar } from "../Avatar/Avatar.js";
import { Badge } from "../Badge/Badge.js";
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxItemIndicator,
	ComboboxList,
	createComboboxController,
} from "../Combobox/Combobox.js";
import { Field, FieldError } from "../Field/Field.js";
import { Input } from "../Input/Input.js";
import { initialsFor, inputPropsFor, isNum, isValidNumericInput, normalizeNumericInput } from "./logic.js";
import type { CellSaveStatus, ColumnAlign, ColumnOption, ColumnType, InputKind } from "./types.js";

export type EditMove = "down" | "end" | "start" | "stay" | "blur";

export function isImeComposing(event: Pick<ReactKeyboardEvent, "nativeEvent" | "keyCode">): boolean {
	return event.nativeEvent.isComposing || event.keyCode === 229;
}

const QUIET_INPUT = {
	autoComplete: "off",
	autoCorrect: "off",
	autoCapitalize: "off",
	spellCheck: false,
} as const;

export function TextEditor({
	initial,
	kind,
	columnType,
	align,
	label,
	locale,
	onDone,
}: {
	initial: string;
	kind: InputKind;
	columnType: ColumnType;
	align: ColumnAlign;
	label: string;
	locale: Locale;
	onDone: (value: string | null, move: EditMove) => void;
}) {
	const [value, setValue] = useState(initial);
	const [invalid, setInvalid] = useState(false);
	const ref = useRef<HTMLInputElement>(null);
	const done = useRef(false);
	const numeric = isNum(columnType) || kind === "decimal" || kind === "numeric";
	const inputProps = inputPropsFor(kind, columnType);

	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		el.focus();
		if (inputProps.type === "text" || inputProps.type === "url" || inputProps.type === "tel") {
			try {
				el.setSelectionRange(el.value.length, el.value.length);
			} catch {
				// Some input types do not support selection ranges.
			}
		}
	}, [inputProps.type]);

	const commit = (move: EditMove) => {
		if (done.current) return;
		if (numeric && !isValidNumericInput(value, kind)) {
			setInvalid(true);
			return;
		}
		done.current = true;
		onDone(numeric ? normalizeNumericInput(value) : value, move);
	};

	const cancel = () => {
		if (done.current) return;
		done.current = true;
		onDone(null, "stay");
	};

	const invalidMessage = locale === "ar" ? "أدخل رقمًا صحيحًا" : "Enter a valid number";
	const confirmText = columnType === "currency" ? (locale === "ar" ? `تعديل ${label}` : `Edit ${label}`) : undefined;

	return (
		<form
			className="ts-rt-editor"
			data-slot="record-table-editor"
			data-invalid={invalid ? "" : undefined}
			noValidate
			onSubmit={(e) => {
				e.preventDefault();
				commit("down");
			}}
		>
			<Field invalid={invalid} className="ts-rt-editor-field">
				<Input
					ref={ref}
					variant="outline"
					value={value}
					{...inputProps}
					{...QUIET_INPUT}
					enterKeyHint="done"
					aria-label={label}
					aria-invalid={invalid || undefined}
					data-invalid={invalid ? "" : undefined}
					data-agent-confirm={confirmText}
					className={[
						"ts-rt-editor__input",
						numeric && "ts-rt-num",
						align === "end" && "ts-rt-editor__input--end",
						align === "center" && "ts-rt-editor__input--center",
					]
						.filter(Boolean)
						.join(" ")}
					onChange={(e) => {
						setValue(e.target.value);
						if (invalid) setInvalid(false);
					}}
					onValueChange={(next) => {
						setValue(next);
						if (invalid) setInvalid(false);
					}}
					onKeyDown={(e) => {
						e.stopPropagation();
						if (isImeComposing(e)) return;
						if (e.key === "Escape") {
							e.preventDefault();
							cancel();
						} else if (e.key === "Enter") {
							e.preventDefault();
							commit("down");
						} else if (e.key === "Tab") {
							e.preventDefault();
							commit(e.shiftKey ? "start" : "end");
						}
					}}
					onBlur={() => commit("blur")}
				/>
				{invalid && (
					<FieldError match className="ts-rt-editor__error">
						{invalidMessage}
					</FieldError>
				)}
			</Field>
		</form>
	);
}

export function OptionPicker({
	options,
	initial,
	value,
	variant = "tag",
	isStatus = false,
	locale,
	header,
	onValueChange,
	onDismiss,
}: {
	options: ColumnOption[];
	initial: string;
	value?: string | null;
	variant?: "tag" | "person";
	isStatus?: boolean;
	locale: Locale;
	header: string;
	onValueChange: (value: string, move?: EditMove) => void;
	onDismiss: (move?: EditMove) => void;
}) {
	const ref = useRef<HTMLInputElement>(null);
	const done = useRef(false);
	const [controller] = useState(() => createComboboxController());

	useEffect(() => {
		ref.current?.focus();
		ref.current?.select();
		if (initial) controller.setQuery(initial);
	}, [controller, initial]);

	const finish = (next: string | null, move?: EditMove) => {
		if (done.current) return;
		done.current = true;
		const resolvedMove = move ?? "stay";
		if (next === null) onDismiss(resolvedMove);
		else onValueChange(next, resolvedMove);
	};

	const placeholder = locale === "ar" ? `ابحث في ${header}` : `Search ${header.toLowerCase()}`;
	const emptyText = locale === "ar" ? "لا توجد نتائج" : "No results";

	return (
		<div className="ts-rt-editor ts-rt-editor--picker" data-slot="record-table-editor">
			<Combobox
				controller={controller}
				defaultOpen
				autoHighlight="always"
				value={value || null}
				onValueChange={(next, details) => {
					if (details.reason === "item-press") {
						finish(typeof next === "string" ? next : null, details.event?.type === "keydown" ? "down" : "stay");
					}
				}}
				onOpenChange={(open, details) => {
					if (!open) {
						const reason = details.reason;
						if (reason === "item-press") {
							finish(value ?? null, details.event?.type === "keydown" ? "down" : "stay");
							return;
						}
						const nextMove: EditMove = reason === "escape-key" ? "stay" : "blur";
						finish(null, nextMove);
					}
				}}
			>
				<ComboboxInput
					ref={ref}
					{...QUIET_INPUT}
					enterKeyHint="done"
					className="ts-rt-editor__input ts-rt-picker__input"
					placeholder={placeholder}
					aria-label={header}
					onKeyDown={(e) => {
						e.stopPropagation();
						if (isImeComposing(e)) return;
						if (e.key === "Escape") {
							e.preventDefault();
							finish(null, "stay");
						} else if (e.key === "Tab") {
							e.preventDefault();
							finish(null, e.shiftKey ? "start" : "end");
						}
					}}
				/>
				<ComboboxContent className="ts-rt-picker__content" align="start" sideOffset={4}>
					<ComboboxList>
						{options.map((opt) => {
							const label = opt.label ?? opt.value;
							return (
								<ComboboxItem key={opt.value} value={opt.value} label={label} className="ts-rt-picker__item">
									{variant === "person" ? (
										<span className="ts-rt-person">
											<Avatar
												size="sm"
												initials={initialsFor(label)}
												aria-hidden="true"
												className="ts-rt-person__avatar"
											/>
											<span className="ts-rt-trunc">{label}</span>
										</span>
									) : isStatus ? (
										<Badge tone={opt.tone ?? "default"}>{label}</Badge>
									) : (
										<span
											className="ts-rt-trunc ts-rt-tag-text"
											data-tone={opt.tone && opt.tone !== "default" ? opt.tone : undefined}
										>
											{label}
										</span>
									)}
									<ComboboxItemIndicator />
								</ComboboxItem>
							);
						})}
					</ComboboxList>
					<ComboboxEmpty>{emptyText}</ComboboxEmpty>
				</ComboboxContent>
			</Combobox>
		</div>
	);
}

export function CellSaveMark({ status, locale }: { status: CellSaveStatus | undefined; locale: Locale }) {
	const [showSaving, setShowSaving] = useState(false);

	useEffect(() => {
		if (status !== "saving") {
			setShowSaving(false);
			return;
		}
		const timer = window.setTimeout(() => {
			setShowSaving(true);
		}, 150);
		return () => window.clearTimeout(timer);
	}, [status]);

	if (status === "saving" && showSaving) {
		return (
			<span
				className="ts-rt-save-mark"
				data-slot="record-table-save-mark"
				data-save-status="saving"
				role="status"
				aria-label={locale === "ar" ? "جارٍ الحفظ" : "Saving"}
			>
				<span className="ts-rt-saving-dot" aria-hidden="true" />
			</span>
		);
	}

	if (status === "saved") {
		return (
			<span
				className="ts-rt-save-mark ts-rt-saved-check ts-motion-mark"
				data-slot="record-table-save-mark"
				data-save-status="saved"
				data-ts-play=""
				role="status"
				aria-label={locale === "ar" ? "تم الحفظ" : "Saved"}
			>
				<svg
					width={12}
					height={12}
					viewBox="0 0 16 16"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
					aria-hidden="true"
				>
					<path data-ts-stroke="" pathLength={1} d={ICON_PATHS.check} />
				</svg>
			</span>
		);
	}

	return null;
}
