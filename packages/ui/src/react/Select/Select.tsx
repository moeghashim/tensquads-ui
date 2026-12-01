import {
	createSelectController,
	Select as UiSelect,
	SelectArrow as UiSelectArrow,
	SelectClear as UiSelectClear,
	SelectContent as UiSelectContent,
	SelectEmpty as UiSelectEmpty,
	SelectGroup as UiSelectGroup,
	SelectGroupLabel as UiSelectGroupLabel,
	SelectInput as UiSelectInput,
	SelectItem as UiSelectItem,
	SelectItemIcon as UiSelectItemIcon,
	SelectItemIndicator as UiSelectItemIndicator,
	SelectItems as UiSelectItems,
	SelectItemText as UiSelectItemText,
	SelectLabel as UiSelectLabel,
	SelectList as UiSelectList,
	SelectSelectAll as UiSelectSelectAll,
	SelectSeparator as UiSelectSeparator,
	SelectStatus as UiSelectStatus,
	SelectTrigger as UiSelectTrigger,
	SelectValue as UiSelectValue,
	SelectValueIcon as UiSelectValueIcon,
} from "@ui-sdk/react/select";
import type { ComponentProps, ComponentType } from "react";

export type SelectProps<T = string, Multiple extends boolean | undefined = false> = ComponentProps<
	typeof UiSelect<T, Multiple>
>;
export type SelectArrowProps = ComponentProps<typeof UiSelectArrow>;
export type SelectClearProps = ComponentProps<typeof UiSelectClear>;
export type SelectContentProps = ComponentProps<typeof UiSelectContent>;
export type SelectEmptyProps = ComponentProps<typeof UiSelectEmpty>;
export type SelectGroupProps = ComponentProps<typeof UiSelectGroup>;
export type SelectGroupLabelProps = ComponentProps<typeof UiSelectGroupLabel>;
export type SelectInputProps = ComponentProps<typeof UiSelectInput>;
export type SelectItemProps<T = string> = ComponentProps<typeof UiSelectItem<T>>;
export type SelectItemIconProps = ComponentProps<typeof UiSelectItemIcon>;
export type SelectItemIndicatorProps = ComponentProps<typeof UiSelectItemIndicator>;
export type SelectItemsProps = ComponentProps<typeof UiSelectItems>;
export type SelectItemTextProps = ComponentProps<typeof UiSelectItemText>;
export type SelectLabelProps = ComponentProps<typeof UiSelectLabel>;
export type SelectListProps = ComponentProps<typeof UiSelectList>;
export type SelectSelectAllProps = ComponentProps<typeof UiSelectSelectAll>;
export type SelectSeparatorProps = ComponentProps<typeof UiSelectSeparator>;
export type SelectStatusProps = ComponentProps<typeof UiSelectStatus>;
export type SelectTriggerProps = ComponentProps<typeof UiSelectTrigger>;
export type SelectValueProps = ComponentProps<typeof UiSelectValue>;
export type SelectValueIconProps = ComponentProps<typeof UiSelectValueIcon>;

export { createSelectController };

export const Select = UiSelect;
export const SelectArrow = UiSelectArrow;
export const SelectClear = UiSelectClear;
export const SelectContent = UiSelectContent;
export const SelectEmpty = UiSelectEmpty;
export const SelectGroup = UiSelectGroup;
export const SelectGroupLabel = UiSelectGroupLabel;
export const SelectInput = UiSelectInput;
export const SelectItem = UiSelectItem;
export const SelectItemIcon = UiSelectItemIcon;
export const SelectItems = UiSelectItems;
export const SelectItemText = UiSelectItemText;
export const SelectLabel = UiSelectLabel;
export const SelectList = UiSelectList;
export const SelectSelectAll = UiSelectSelectAll;
export const SelectSeparator: ComponentType<SelectSeparatorProps> = UiSelectSeparator;
export const SelectStatus = UiSelectStatus;
export const SelectTrigger = UiSelectTrigger;
export const SelectValue = UiSelectValue;
export const SelectValueIcon = UiSelectValueIcon;

export function SelectItemIndicator({ children, ...props }: SelectItemIndicatorProps) {
	return (
		<UiSelectItemIndicator {...props}>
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
		</UiSelectItemIndicator>
	);
}
