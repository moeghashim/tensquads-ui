import {
	createComboboxController,
	Combobox as UiCombobox,
	ComboboxArrow as UiComboboxArrow,
	ComboboxChip as UiComboboxChip,
	ComboboxChipRemove as UiComboboxChipRemove,
	ComboboxChips as UiComboboxChips,
	ComboboxChipsOverflow as UiComboboxChipsOverflow,
	ComboboxClear as UiComboboxClear,
	ComboboxContent as UiComboboxContent,
	ComboboxCreate as UiComboboxCreate,
	ComboboxEmpty as UiComboboxEmpty,
	ComboboxGroup as UiComboboxGroup,
	ComboboxGroupLabel as UiComboboxGroupLabel,
	ComboboxInput as UiComboboxInput,
	ComboboxItem as UiComboboxItem,
	ComboboxItemIcon as UiComboboxItemIcon,
	ComboboxItemIndicator as UiComboboxItemIndicator,
	ComboboxItems as UiComboboxItems,
	ComboboxItemText as UiComboboxItemText,
	ComboboxLabel as UiComboboxLabel,
	ComboboxList as UiComboboxList,
	ComboboxSelectAll as UiComboboxSelectAll,
	ComboboxSeparator as UiComboboxSeparator,
	ComboboxStatus as UiComboboxStatus,
	ComboboxTrigger as UiComboboxTrigger,
	ComboboxValue as UiComboboxValue,
	ComboboxValueIcon as UiComboboxValueIcon,
} from "@ui-sdk/react/combobox";
import type { ComponentProps, ComponentType } from "react";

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

export { createComboboxController };

export const Combobox = UiCombobox;
export const ComboboxArrow = UiComboboxArrow;
export const ComboboxChip = UiComboboxChip;
export const ComboboxChipRemove = UiComboboxChipRemove;
export const ComboboxChips = UiComboboxChips;
export const ComboboxChipsOverflow = UiComboboxChipsOverflow;
export const ComboboxClear = UiComboboxClear;
export const ComboboxContent = UiComboboxContent;
export const ComboboxCreate = UiComboboxCreate;
export const ComboboxEmpty = UiComboboxEmpty;
export const ComboboxGroup = UiComboboxGroup;
export const ComboboxGroupLabel = UiComboboxGroupLabel;
export const ComboboxInput = UiComboboxInput;
export const ComboboxItem = UiComboboxItem;
export const ComboboxItemIcon = UiComboboxItemIcon;
export const ComboboxItems = UiComboboxItems;
export const ComboboxItemText = UiComboboxItemText;
export const ComboboxLabel = UiComboboxLabel;
export const ComboboxList = UiComboboxList;
export const ComboboxSelectAll = UiComboboxSelectAll;
export const ComboboxSeparator: ComponentType<ComboboxSeparatorProps> = UiComboboxSeparator;
export const ComboboxStatus = UiComboboxStatus;
export const ComboboxTrigger = UiComboboxTrigger;
export const ComboboxValue = UiComboboxValue;
export const ComboboxValueIcon = UiComboboxValueIcon;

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
