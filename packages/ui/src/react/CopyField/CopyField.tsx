"use client";

import type { ComponentProps } from "react";
import { useId } from "react";
import type { Locale } from "../../schemas/index.js";
import { CopyButton, type CopyButtonLabels } from "../CopyButton/CopyButton.js";
import { Input } from "../Input/Input.js";

export type CopyFieldProps = Omit<ComponentProps<"div">, "defaultValue" | "onCopy"> & {
	value: string;
	label?: string;
	description?: string;
	inputDir?: "ltr" | "rtl" | "auto";
	iconOnly?: boolean;
	disabled?: boolean;
	locale?: Locale;
	labels?: CopyButtonLabels;
	timeoutMs?: number;
	onCopy?: (value: string) => void;
	onCopyError?: (error: unknown) => void;
};

export function CopyField({
	value,
	label,
	description,
	inputDir = "ltr",
	iconOnly = false,
	disabled = false,
	locale = "en",
	labels,
	timeoutMs,
	onCopy,
	onCopyError,
	className,
	"aria-label": ariaLabel,
	...props
}: CopyFieldProps) {
	const inputId = useId();
	const descriptionId = useId();

	return (
		<div
			{...props}
			data-slot="copy-field-group"
			className={["ts-copy-field-group", className].filter(Boolean).join(" ")}
		>
			{label && (
				<label htmlFor={inputId} className="ts-field__label" data-slot="field-label">
					{label}
				</label>
			)}
			<div className="ts-copy-field" data-slot="copy-field" data-disabled={disabled ? "" : undefined}>
				<Input
					id={inputId}
					readOnly
					disabled={disabled}
					value={value}
					dir={inputDir}
					aria-label={label ? undefined : ariaLabel}
					aria-describedby={description ? descriptionId : undefined}
					className="ts-copy-field__input"
					onFocus={(event) => event.currentTarget.select()}
				/>
				<CopyButton
					value={value}
					variant="ghost"
					size="sm"
					iconOnly={iconOnly}
					disabled={disabled}
					locale={locale}
					labels={labels}
					timeoutMs={timeoutMs}
					onCopy={onCopy}
					onCopyError={onCopyError}
				/>
			</div>
			{description && (
				<p id={descriptionId} className="ts-copy-field__description" data-slot="field-description">
					{description}
				</p>
			)}
		</div>
	);
}
