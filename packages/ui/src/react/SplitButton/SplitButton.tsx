"use client";

import type { ComponentProps, ReactNode } from "react";
import { Fragment } from "react";
import type { Locale } from "../../schemas/index.js";
import { Button, type ButtonProps, type ButtonSize } from "../Button/Button.js";
import {
	Menu,
	MenuContent,
	type MenuContentProps,
	MenuItem,
	type MenuProps,
	MenuSeparator,
	MenuTrigger,
} from "../Menu/Menu.js";

export type SplitButtonVariant = "solid" | "soft";

export type SplitButtonItem = {
	value: string;
	label: string;
	disabled?: boolean;
	destructive?: boolean;
	separatorBefore?: boolean;
	confirm?: string;
	onSelect?: () => void;
};

export type SplitButtonProps = Omit<ComponentProps<"div">, "children"> & {
	label: ReactNode;
	icon?: ReactNode;
	onPrimaryClick?: ButtonProps["onClick"];
	items?: readonly SplitButtonItem[];
	onAction?: (value: string) => void;
	children?: ReactNode;
	variant?: SplitButtonVariant;
	size?: ButtonSize;
	disabled?: boolean;
	primaryDisabled?: boolean;
	menuDisabled?: boolean;
	open?: boolean;
	defaultOpen?: boolean;
	onOpenChange?: MenuProps["onOpenChange"];
	menuLabel?: string;
	groupLabel?: string;
	locale?: Locale;
	side?: MenuContentProps["side"];
	align?: MenuContentProps["align"];
};

function ChevronDownIcon() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.8"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d="m7 10 5 5 5-5" />
		</svg>
	);
}

export function SplitButton({
	label,
	icon,
	onPrimaryClick,
	items,
	onAction,
	children,
	variant = "solid",
	size = "md",
	disabled = false,
	primaryDisabled = false,
	menuDisabled = false,
	open,
	defaultOpen,
	onOpenChange,
	menuLabel,
	groupLabel,
	locale = "en",
	side = "bottom",
	align = "end",
	className,
	...props
}: SplitButtonProps) {
	const ar = locale === "ar";
	const resolvedMenuLabel = menuLabel ?? (ar ? "خيارات إضافية" : "More options");
	const isPrimaryDisabled = disabled || primaryDisabled;
	const isMenuDisabled = disabled || menuDisabled;

	const handleAction = (value: string) => {
		const matched = items?.find((item) => item.value === value);
		matched?.onSelect?.();
		onAction?.(value);
	};

	return (
		// biome-ignore lint/a11y/useSemanticElements: Split action control groups a primary button and its menu trigger.
		<div
			{...props}
			role="group"
			aria-label={groupLabel ?? props["aria-label"]}
			data-slot="split-button"
			data-disabled={disabled ? "" : undefined}
			className={["ts-split-btn", `ts-split-btn--${variant}`, `ts-split-btn--${size}`, className]
				.filter(Boolean)
				.join(" ")}
		>
			<Button
				type="button"
				variant={variant}
				size={size}
				disabled={isPrimaryDisabled}
				className="ts-split-btn__primary ts-motion-press"
				onClick={onPrimaryClick}
			>
				{icon}
				<span>{label}</span>
			</Button>
			<Menu open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange} onAction={handleAction}>
				<MenuTrigger
					variant={variant}
					disabled={isMenuDisabled}
					aria-label={resolvedMenuLabel}
					className="ts-split-btn__trigger ts-motion-press"
				>
					<ChevronDownIcon />
				</MenuTrigger>
				<MenuContent side={side} align={align} className="ts-motion-popup">
					{items?.map((item) => (
						<Fragment key={item.value}>
							{item.separatorBefore && <MenuSeparator />}
							<MenuItem
								value={item.value}
								disabled={item.disabled}
								destructive={item.destructive}
								data-agent-confirm={item.confirm || (item.destructive ? item.label : undefined)}
							>
								{item.label}
							</MenuItem>
						</Fragment>
					))}
					{children}
				</MenuContent>
			</Menu>
		</div>
	);
}
