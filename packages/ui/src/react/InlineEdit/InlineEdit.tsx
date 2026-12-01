"use client";

import { type ChangeDetails, createChange, definePrimitive, dispatch, isComposing } from "@ui-sdk/core";
import { createParts } from "@ui-sdk/react/primitive";
import type { ComponentProps } from "react";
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

type InlineEditReason = "trigger-press" | "commit" | "cancel" | "imperative";

type InlineEditPrimitiveOptions = {
	value?: string;
	defaultValue?: string;
	onValueChange?: (value: string, details: ChangeDetails<InlineEditReason>) => void;
	editing?: boolean;
	defaultEditing?: boolean;
	onEditingChange?: (editing: boolean, details: ChangeDetails<InlineEditReason>) => void;
	onCancel?: () => void;
	validate?: (draft: string) => string | null | undefined;
	error?: string;
	disabled?: boolean;
};

type InlineEditState = {
	value: string;
	editing: boolean;
	draft: string;
	validationError: string | null;
	error: string | undefined;
	disabled: boolean;
};

function isActive(state: InlineEditState): boolean {
	return !state.disabled && state.editing;
}

const inlineEdit = definePrimitive({
	name: "inline-edit",
	options: {
		value: "string",
		defaultValue: "string",
		onValueChange: "callback",
		editing: "boolean",
		defaultEditing: "boolean",
		onEditingChange: "callback",
		onCancel: "callback",
		validate: "action",
		error: "string",
		disabled: "boolean",
	},
	controlled: ["value", "editing"],
	state: (options: InlineEditPrimitiveOptions): InlineEditState => {
		const value = options.value ?? options.defaultValue ?? "";
		return {
			value,
			editing: options.editing ?? options.defaultEditing ?? false,
			draft: value,
			validationError: null,
			error: options.error,
			disabled: options.disabled ?? false,
		};
	},
	sync: (options: InlineEditPrimitiveOptions) => ({
		disabled: options.disabled ?? false,
		error: options.error,
		...(options.value === undefined ? {} : { value: options.value }),
		...(options.editing === undefined ? {} : { editing: options.editing }),
	}),
	api: (context) => {
		const change = createChange(context);
		let wasActive = isActive(context.store.get());
		let shouldRestoreFocus = false;

		const unsubscribe = context.store.subscribe(() => {
			const state = context.store.get();
			const active = isActive(state);
			if (active && !wasActive) {
				wasActive = true;
				shouldRestoreFocus = false;
				if (state.draft !== state.value || state.validationError !== null) {
					context.store.set({ draft: state.value, validationError: null });
				}
			} else if (!active && wasActive) {
				wasActive = false;
				if (state.draft !== state.value) {
					context.store.set({ draft: state.value });
				}
			} else if (!active && state.draft !== state.value) {
				context.store.set({ draft: state.value });
			}
		});
		context.onDestroy(unsubscribe);

		const start = (event?: Event) => {
			if (context.store.get().disabled) return false;
			shouldRestoreFocus = false;
			return change("editing", true, { reason: event ? "trigger-press" : "imperative", event });
		};

		const setDraft = (next: string) => {
			const state = context.store.get();
			context.store.set({
				draft: next,
				...(state.validationError ? { validationError: null } : {}),
			});
		};

		const commit = (event?: Event) => {
			const state = context.store.get();
			const message = context.options().validate?.(state.draft);
			if (message) {
				context.store.set({ validationError: message });
				context.element("editor")?.querySelector<HTMLInputElement>("input")?.focus();
				return false;
			}
			context.store.set({ validationError: null });
			const reason: InlineEditReason = event ? "commit" : "imperative";
			if (state.draft === state.value) {
				dispatch(context, "onValueChange", state.draft, { reason, event });
			} else {
				change("value", state.draft, { reason, event });
			}
			shouldRestoreFocus = true;
			return change("editing", false, { reason, event });
		};

		const cancel = (event?: Event) => {
			const state = context.store.get();
			context.store.set({ draft: state.value, validationError: null });
			context.options().onCancel?.();
			shouldRestoreFocus = true;
			return change("editing", false, { reason: event ? "cancel" : "imperative", event });
		};

		const inputKeydown = (event: KeyboardEvent) => {
			if (isComposing(event)) return;
			if (event.key === "Enter") {
				event.preventDefault();
				commit(event);
			} else if (event.key === "Escape") {
				event.preventDefault();
				cancel(event);
			}
		};

		const onTriggerMount = (el: HTMLElement) => {
			if (!shouldRestoreFocus || context.store.get().disabled) return;
			shouldRestoreFocus = false;
			el.focus();
		};

		return {
			start,
			setDraft,
			commit,
			cancel,
			inputKeydown,
			onTriggerMount,
		};
	},
	slots: (slot) => ({
		root: slot({
			attrs: (state) => ({
				"data-editing": isActive(state) ? "" : undefined,
				"data-disabled": state.disabled ? "" : undefined,
			}),
		}),
		label: slot({
			attrs: (_state, { id }) => ({
				id: `${id}-label`,
			}),
		}),
		trigger: slot<
			{ label?: string; ariaLabel?: string; hint: string; empty: string },
			{ value: string; disabled: boolean }
		>({
			props: { label: "string", ariaLabel: "string", hint: "string", empty: "string" },
			present: (state) => !isActive(state),
			state: (state) => ({ value: state.value, disabled: state.disabled }),
			attrs: (state, { props }) => ({
				type: "button",
				disabled: state.disabled ? "" : undefined,
				"data-disabled": state.disabled ? "" : undefined,
				"data-placeholder": !state.disabled && !state.value ? "" : undefined,
				title: state.disabled ? undefined : props.hint,
				"aria-label": props.label ? `${props.label}: ${state.value || props.empty}` : props.ariaLabel,
			}),
			press: ({ api }, event) => {
				api.start(event);
			},
			bind: (el, { api }) => {
				api.onTriggerMount(el);
			},
		}),
		editor: slot<
			Record<never, never>,
			{
				draft: string;
				activeError: string | null | undefined;
				errorId: string;
				setDraft: (next: string) => void;
				commit: (event?: Event) => boolean;
				cancel: (event?: Event) => boolean;
			}
		>({
			present: (state) => isActive(state),
			state: (state, { id, api }) => ({
				draft: state.draft,
				activeError: state.error ?? state.validationError,
				errorId: `${id}-error`,
				setDraft: api.setDraft,
				commit: api.commit,
				cancel: api.cancel,
			}),
			on: {
				keydown: (event, { api }) => {
					if (event.target instanceof HTMLInputElement) {
						api.inputKeydown(event);
					}
				},
			},
			bind: (el) => {
				el.querySelector<HTMLInputElement>("input")?.focus();
			},
		}),
		error: slot<Record<never, never>, { message: string }>({
			present: (state) => Boolean(state.error ?? state.validationError),
			state: (state) => ({ message: state.error ?? state.validationError ?? "" }),
			attrs: (_state, { id }) => ({
				id: `${id}-error`,
				role: "alert",
			}),
		}),
	}),
	agent: {
		actions: ["start", "setDraft", "commit", "cancel"],
	},
});

const {
	Root,
	Label,
	Trigger,
	Editor,
	Error: ErrorPart,
} = createParts(inlineEdit, {
	root: "div",
	label: "span",
	trigger: "button",
	editor: "div",
	error: "p",
});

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
	value,
	defaultValue = "",
	onValueChange,
	onCancel,
	editing,
	defaultEditing = false,
	onEditingChange,
	label,
	placeholder,
	validate,
	error,
	disabled = false,
	locale = "en",
	labels,
	className,
	"aria-label": ariaLabel,
	...props
}: InlineEditProps) {
	const ar = locale === "ar";
	const copy = {
		editHint: labels?.editHint ?? (ar ? "انقر أو اضغط Enter للتعديل" : "Click or press Enter to edit"),
		save: labels?.save ?? (ar ? "حفظ" : "Save"),
		cancel: labels?.cancel ?? (ar ? "إلغاء" : "Cancel"),
		empty: labels?.empty ?? placeholder ?? (ar ? "أضف نصًا" : "Add text"),
	};
	const inputAriaLabel = label ?? ariaLabel ?? copy.editHint;

	return (
		<Root
			{...props}
			value={value}
			defaultValue={value === undefined ? defaultValue : undefined}
			onValueChange={onValueChange ? (next) => onValueChange(next) : undefined}
			editing={editing}
			defaultEditing={editing === undefined ? defaultEditing : undefined}
			onEditingChange={onEditingChange ? (next) => onEditingChange(next) : undefined}
			onCancel={onCancel}
			validate={validate}
			error={error}
			disabled={disabled}
			className={["ts-inline-edit", className].filter(Boolean).join(" ")}
		>
			{label && <Label className="ts-inline-edit__label">{label}</Label>}
			<Trigger
				label={label}
				ariaLabel={ariaLabel}
				hint={copy.editHint}
				empty={copy.empty}
				className={({ disabled: isDisabled }) =>
					isDisabled ? "ts-inline-edit__view" : "ts-inline-edit__view ts-motion-press"
				}
			>
				{({ value: currentValue, disabled: isDisabled }) => (
					<>
						<span className="ts-inline-edit__value">{currentValue || copy.empty}</span>
						{!isDisabled && <EditIcon />}
					</>
				)}
			</Trigger>
			<Editor className="ts-inline-edit__editor">
				{({ draft, activeError, errorId, setDraft, commit, cancel }) => (
					<>
						<Input
							value={draft}
							onValueChange={(next) => setDraft(next)}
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
							onClick={(event) => commit(event.nativeEvent)}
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
							onClick={(event) => cancel(event.nativeEvent)}
						>
							<CloseIcon />
						</Button>
					</>
				)}
			</Editor>
			<ErrorPart className="ts-inline-edit__err">{({ message }) => message}</ErrorPart>
		</Root>
	);
}
