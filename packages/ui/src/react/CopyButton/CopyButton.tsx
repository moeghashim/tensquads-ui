"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "../../schemas/index.js";
import { Button, type ButtonProps } from "../Button/Button.js";

export type CopyButtonLabels = {
	copy?: string;
	copied?: string;
	failed?: string;
};

export type CopyButtonProps = Omit<ButtonProps, "children" | "onCopy"> & {
	value: string;
	locale?: Locale;
	labels?: CopyButtonLabels;
	timeoutMs?: number;
	onCopy?: (value: string) => void;
	onCopyError?: (error: unknown) => void;
};

function CopyIcon() {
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
			<rect x="9" y="9" width="11" height="11" rx="2" />
			<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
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

function ErrorIcon() {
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

export function CopyButton({
	value,
	variant = "ghost",
	size = "sm",
	iconOnly = false,
	locale = "en",
	labels,
	timeoutMs = 1600,
	onCopy,
	onCopyError,
	onClick,
	className,
	"aria-label": ariaLabel,
	disabled,
	...props
}: CopyButtonProps) {
	const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
	const timerRef = useRef<number | null>(null);

	useEffect(() => {
		return () => {
			if (timerRef.current !== null) window.clearTimeout(timerRef.current);
		};
	}, []);

	const ar = locale === "ar";
	const copy = {
		copy: labels?.copy ?? (ar ? "نسخ" : "Copy"),
		copied: labels?.copied ?? (ar ? "تم النسخ" : "Copied"),
		failed: labels?.failed ?? (ar ? "تعذر النسخ" : "Copy failed"),
	};

	const activeLabel = status === "copied" ? copy.copied : status === "error" ? copy.failed : copy.copy;
	const announcement = status === "copied" ? copy.copied : status === "error" ? copy.failed : "";

	const scheduleReset = () => {
		if (timerRef.current !== null) window.clearTimeout(timerRef.current);
		if (timeoutMs > 0) {
			timerRef.current = window.setTimeout(() => {
				timerRef.current = null;
				setStatus("idle");
			}, timeoutMs);
		}
	};

	const handleClick: NonNullable<ButtonProps["onClick"]> = async (event, details) => {
		onClick?.(event, details);
		if (event.defaultPrevented || disabled) return;
		try {
			if (!navigator.clipboard?.writeText) {
				throw new Error("Clipboard API unavailable");
			}
			await navigator.clipboard.writeText(value);
			setStatus("copied");
			onCopy?.(value);
			scheduleReset();
		} catch (error) {
			setStatus("error");
			onCopyError?.(error);
			scheduleReset();
		}
	};

	const baseClasses = "ts-copy-btn ts-motion-press";
	const mergedClassName: ButtonProps["className"] =
		typeof className === "function"
			? (state) => [baseClasses, className(state)].filter(Boolean).join(" ")
			: [baseClasses, className].filter(Boolean).join(" ");

	const resolvedAriaLabel = iconOnly
		? status === "idle"
			? (ariaLabel ?? copy.copy)
			: activeLabel
		: status === "idle"
			? ariaLabel
			: undefined;

	return (
		<>
			<Button
				{...props}
				type={props.type ?? "button"}
				variant={variant}
				size={size}
				iconOnly={iconOnly}
				disabled={disabled}
				aria-label={resolvedAriaLabel}
				data-copy-button=""
				data-copied={status === "copied" ? "" : undefined}
				data-copy-error={status === "error" ? "" : undefined}
				className={mergedClassName}
				onClick={(event, details) => void handleClick(event, details)}
			>
				<span className="ts-copy-btn__icon ts-motion-swap ts-motion-swap--icon" aria-hidden="true">
					<span data-ts-off={status === "idle" ? undefined : ""}>
						<CopyIcon />
					</span>
					<span data-ts-off={status === "copied" ? undefined : ""}>
						<CheckIcon />
					</span>
					<span data-ts-off={status === "error" ? undefined : ""}>
						<ErrorIcon />
					</span>
				</span>
				{!iconOnly && <span>{activeLabel}</span>}
			</Button>
			<span role="status" aria-live="polite" className="ts-motion-sr-text">
				{announcement}
			</span>
		</>
	);
}
