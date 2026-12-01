import { Button as UiButton } from "@ui-sdk/react/button";
import type { ComponentProps, KeyboardEvent } from "react";
import { useEffect, useId, useRef, useState } from "react";
import type { Locale } from "../../schemas/index.js";
import { Button } from "../Button/Button.js";
import { Input } from "../Input/Input.js";

export type InlineEditLabels = {
	editHint?: string;
	save?: string;
	cancel?: string;
	empty?: string;
};

export type InlineEditProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> & {
	value?: string;
	defaultValue?: string;
	onValueChange?: (value: string) => void;
	onCancel?: () => void;
	editing?: boolean;
	defaultEditing?: boolean;
	onEditingChange?: (editing: boolean) => void;
	label?: string;
	placeholder?: string;
	validate?: (draft: string) => string | null | undefined;
	error?: string;
	disabled?: boolean;
	locale?: Locale;
	labels?: InlineEditLabels;
};

function EditIcon() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.7"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d="M16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1 1-4 11.5-11.5Z" />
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

function CloseIcon() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
		>
			<path d="M6 6l12 12M18 6 6 18" />
		</svg>
	);
}

export function InlineEdit({
	value: controlledValue,
	defaultValue = "",
	onValueChange,
	onCancel,
	editing: controlledEditing,
	defaultEditing = false,
	onEditingChange,
	label,
	placeholder,
	validate,
	error: externalError,
	disabled = false,
	locale = "en",
	labels,
	className,
	"aria-label": ariaLabel,
	...props
}: InlineEditProps) {
	const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
	const currentValue = controlledValue !== undefined ? controlledValue : uncontrolledValue;
	const [uncontrolledEditing, setUncontrolledEditing] = useState(defaultEditing);
	const isEditing = !disabled && (controlledEditing !== undefined ? controlledEditing : uncontrolledEditing);

	const [draft, setDraft] = useState(currentValue);
	const [validationError, setValidationError] = useState<string | null>(null);
	const inputRef = useRef<HTMLInputElement>(null);
	const viewButtonRef = useRef<HTMLButtonElement>(null);
	const pendingFocus = useRef<"input" | "view" | null>(null);
	const labelId = useId();
	const errorId = useId();

	useEffect(() => {
		if (!isEditing) {
			setDraft(currentValue);
		}
	}, [currentValue, isEditing]);

	useEffect(() => {
		if (isEditing && pendingFocus.current === "input") {
			pendingFocus.current = null;
			inputRef.current?.focus();
		} else if (!isEditing && pendingFocus.current === "view") {
			pendingFocus.current = null;
			viewButtonRef.current?.focus();
		}
	}, [isEditing]);

	const ar = locale === "ar";
	const copy = {
		editHint: labels?.editHint ?? (ar ? "انقر أو اضغط Enter للتعديل" : "Click or press Enter to edit"),
		save: labels?.save ?? (ar ? "حفظ" : "Save"),
		cancel: labels?.cancel ?? (ar ? "إلغاء" : "Cancel"),
		empty: labels?.empty ?? placeholder ?? (ar ? "أضف نصًا" : "Add text"),
	};

	const activeError = externalError ?? validationError;

	const setEditing = (next: boolean) => {
		if (controlledEditing === undefined) setUncontrolledEditing(next);
		onEditingChange?.(next);
	};

	const startEditing = () => {
		if (disabled) return;
		setDraft(currentValue);
		setValidationError(null);
		pendingFocus.current = "input";
		setEditing(true);
	};

	const commit = () => {
		const message = validate?.(draft);
		if (message) {
			setValidationError(message);
			inputRef.current?.focus();
			return;
		}
		setValidationError(null);
		if (controlledValue === undefined) setUncontrolledValue(draft);
		onValueChange?.(draft);
		pendingFocus.current = "view";
		setEditing(false);
	};

	const cancel = () => {
		setDraft(currentValue);
		setValidationError(null);
		onCancel?.();
		pendingFocus.current = "view";
		setEditing(false);
	};

	const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
		if (event.key === "Enter") {
			event.preventDefault();
			commit();
		} else if (event.key === "Escape") {
			event.preventDefault();
			cancel();
		}
	};

	const inputAriaLabel = label ?? ariaLabel ?? copy.editHint;

	return (
		<div
			{...props}
			data-slot="inline-edit"
			data-editing={isEditing ? "" : undefined}
			data-disabled={disabled ? "" : undefined}
			className={["ts-inline-edit", className].filter(Boolean).join(" ")}
		>
			{label && (
				<span id={labelId} className="ts-inline-edit__label" data-slot="inline-edit-label">
					{label}
				</span>
			)}
			{disabled ? (
				<button
					type="button"
					disabled
					className="ts-inline-edit__view"
					data-slot="inline-edit-trigger"
					data-disabled=""
					aria-label={label ? `${label}: ${currentValue || copy.empty}` : (ariaLabel ?? undefined)}
				>
					<span className="ts-inline-edit__value">{currentValue || copy.empty}</span>
				</button>
			) : isEditing ? (
				<div className="ts-inline-edit__editor" data-slot="inline-edit-editor">
					<Input
						ref={inputRef}
						value={draft}
						onValueChange={(next) => {
							setDraft(next);
							if (validationError) setValidationError(null);
						}}
						onKeyDown={handleInputKeyDown}
						placeholder={placeholder}
						aria-label={inputAriaLabel}
						aria-invalid={activeError ? "true" : undefined}
						aria-describedby={activeError ? errorId : undefined}
					/>
					<Button
						type="button"
						variant="solid"
						size="sm"
						iconOnly
						aria-label={copy.save}
						className="ts-motion-press"
						onClick={commit}
					>
						<CheckIcon />
					</Button>
					<Button
						type="button"
						variant="ghost"
						size="sm"
						iconOnly
						aria-label={copy.cancel}
						className="ts-motion-press"
						onClick={cancel}
					>
						<CloseIcon />
					</Button>
				</div>
			) : (
				<UiButton
					ref={viewButtonRef}
					type="button"
					className="ts-inline-edit__view ts-motion-press"
					data-slot="inline-edit-trigger"
					data-placeholder={currentValue ? undefined : ""}
					title={copy.editHint}
					aria-label={label ? `${label}: ${currentValue || copy.empty}` : (ariaLabel ?? undefined)}
					onClick={startEditing}
				>
					<span className="ts-inline-edit__value">{currentValue || copy.empty}</span>
					<EditIcon />
				</UiButton>
			)}
			{activeError && (
				<p id={errorId} role="alert" className="ts-inline-edit__err" data-slot="inline-edit-error">
					{activeError}
				</p>
			)}
		</div>
	);
}
