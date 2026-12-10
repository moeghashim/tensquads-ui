"use client";

import {
	type Combobox as UiCombobox,
	type ComboboxArrow as UiComboboxArrow,
	type ComboboxChip as UiComboboxChip,
	type ComboboxChipRemove as UiComboboxChipRemove,
	type ComboboxChips as UiComboboxChips,
	type ComboboxChipsOverflow as UiComboboxChipsOverflow,
	type ComboboxClear as UiComboboxClear,
	type ComboboxContent as UiComboboxContent,
	type ComboboxCreate as UiComboboxCreate,
	type ComboboxEmpty as UiComboboxEmpty,
	type ComboboxGroup as UiComboboxGroup,
	type ComboboxGroupLabel as UiComboboxGroupLabel,
	type ComboboxInput as UiComboboxInput,
	type ComboboxItem as UiComboboxItem,
	type ComboboxItemIcon as UiComboboxItemIcon,
	ComboboxItemIndicator as UiComboboxItemIndicator,
	type ComboboxItems as UiComboboxItems,
	type ComboboxItemText as UiComboboxItemText,
	type ComboboxLabel as UiComboboxLabel,
	type ComboboxList as UiComboboxList,
	type ComboboxSelectAll as UiComboboxSelectAll,
	type ComboboxSeparator as UiComboboxSeparator,
	type ComboboxStatus as UiComboboxStatus,
	type ComboboxTrigger as UiComboboxTrigger,
	type ComboboxValue as UiComboboxValue,
	type ComboboxValueIcon as UiComboboxValueIcon,
} from "@ui-sdk/react/combobox";
import type { ComponentProps } from "react";

export type ComboboxProps<T = string, Multiple extends boolean | undefined = false> = ComponentProps<
	typeof UiCombobox<T, Multiple>
>;
export type ComboboxArrowProps = ComponentProps<typeof UiComboboxArrow>;
export type ComboboxChipProps<T = string> = ComponentProps<typeof UiComboboxChip<T>>;
export type ComboboxChipRemoveProps = ComponentProps<typeof UiComboboxChipRemove>;
export type ComboboxChipsProps = ComponentProps<typeof UiComboboxChips>;
export type ComboboxChipsOverflowProps = ComponentProps<typeof UiComboboxChipsOverflow>;
export type ComboboxClearProps = ComponentProps<typeof UiComboboxClear>;
export type ComboboxContentProps = ComponentProps<typeof UiComboboxContent>;
export type ComboboxCreateProps = ComponentProps<typeof UiComboboxCreate>;
export type ComboboxEmptyProps = ComponentProps<typeof UiComboboxEmpty>;
export type ComboboxGroupProps = ComponentProps<typeof UiComboboxGroup>;
export type ComboboxGroupLabelProps = ComponentProps<typeof UiComboboxGroupLabel>;
export type ComboboxInputProps = ComponentProps<typeof UiComboboxInput>;
export type ComboboxItemProps<T = string> = ComponentProps<typeof UiComboboxItem<T>>;
export type ComboboxItemIconProps = ComponentProps<typeof UiComboboxItemIcon>;
export type ComboboxItemIndicatorProps = ComponentProps<typeof UiComboboxItemIndicator>;
export type ComboboxItemsProps = ComponentProps<typeof UiComboboxItems>;
export type ComboboxItemTextProps = ComponentProps<typeof UiComboboxItemText>;
export type ComboboxLabelProps = ComponentProps<typeof UiComboboxLabel>;
export type ComboboxListProps = ComponentProps<typeof UiComboboxList>;
export type ComboboxSelectAllProps = ComponentProps<typeof UiComboboxSelectAll>;
export type ComboboxSeparatorProps = ComponentProps<typeof UiComboboxSeparator>;
export type ComboboxStatusProps = ComponentProps<typeof UiComboboxStatus>;
export type ComboboxTriggerProps = ComponentProps<typeof UiComboboxTrigger>;
export type ComboboxValueProps = ComponentProps<typeof UiComboboxValue>;
export type ComboboxValueIconProps = ComponentProps<typeof UiComboboxValueIcon>;

export {
	Combobox,
	ComboboxArrow,
	ComboboxChip,
	ComboboxChipRemove,
	ComboboxChips,
	ComboboxChipsOverflow,
	ComboboxClear,
	ComboboxContent,
	ComboboxCreate,
	ComboboxEmpty,
	ComboboxGroup,
	ComboboxGroupLabel,
	ComboboxInput,
	ComboboxItem,
	ComboboxItemIcon,
	ComboboxItems,
	ComboboxItemText,
	ComboboxLabel,
	ComboboxList,
	ComboboxSelectAll,
	ComboboxSeparator,
	ComboboxStatus,
	ComboboxTrigger,
	ComboboxValue,
	ComboboxValueIcon,
	createComboboxController,
} from "@ui-sdk/react/combobox";

export function ComboboxItemIndicator({ children, ...props }: ComboboxItemIndicatorProps) {
	return (
		<UiComboboxItemIndicator {...props}>
			{children !== undefined ? (
				children
			) : (
				<svg
					aria-hidden="true"
					viewBox="0 0 16 16"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.75"
					strokeLinecap="round"
					strokeLinejoin="round"
				>
					<path d="M3.5 8.5l3 3 6-7" />
				</svg>
			)}
		</UiComboboxItemIndicator>
	);
}
