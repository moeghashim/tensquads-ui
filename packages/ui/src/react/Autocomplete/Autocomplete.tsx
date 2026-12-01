import {
	createAutocompleteController,
	Autocomplete as UiAutocomplete,
	AutocompleteArrow as UiAutocompleteArrow,
	AutocompleteClear as UiAutocompleteClear,
	AutocompleteContent as UiAutocompleteContent,
	AutocompleteEmpty as UiAutocompleteEmpty,
	AutocompleteGroup as UiAutocompleteGroup,
	AutocompleteGroupLabel as UiAutocompleteGroupLabel,
	AutocompleteInput as UiAutocompleteInput,
	AutocompleteItem as UiAutocompleteItem,
	AutocompleteItemIcon as UiAutocompleteItemIcon,
	AutocompleteItems as UiAutocompleteItems,
	AutocompleteItemText as UiAutocompleteItemText,
	AutocompleteLabel as UiAutocompleteLabel,
	AutocompleteList as UiAutocompleteList,
	AutocompleteSeparator as UiAutocompleteSeparator,
	AutocompleteStatus as UiAutocompleteStatus,
	AutocompleteTrigger as UiAutocompleteTrigger,
} from "@ui-sdk/react/autocomplete";
import type { ComponentProps, ComponentType } from "react";

export type AutocompleteProps = ComponentProps<typeof UiAutocomplete>;
export type AutocompleteArrowProps = ComponentProps<typeof UiAutocompleteArrow>;
export type AutocompleteClearProps = ComponentProps<typeof UiAutocompleteClear>;
export type AutocompleteContentProps = ComponentProps<typeof UiAutocompleteContent>;
export type AutocompleteEmptyProps = ComponentProps<typeof UiAutocompleteEmpty>;
export type AutocompleteGroupProps = ComponentProps<typeof UiAutocompleteGroup>;
export type AutocompleteGroupLabelProps = ComponentProps<typeof UiAutocompleteGroupLabel>;
export type AutocompleteInputProps = ComponentProps<typeof UiAutocompleteInput>;
export type AutocompleteItemProps = ComponentProps<typeof UiAutocompleteItem>;
export type AutocompleteItemIconProps = ComponentProps<typeof UiAutocompleteItemIcon>;
export type AutocompleteItemsProps = ComponentProps<typeof UiAutocompleteItems>;
export type AutocompleteItemTextProps = ComponentProps<typeof UiAutocompleteItemText>;
export type AutocompleteLabelProps = ComponentProps<typeof UiAutocompleteLabel>;
export type AutocompleteListProps = ComponentProps<typeof UiAutocompleteList>;
export type AutocompleteSeparatorProps = ComponentProps<typeof UiAutocompleteSeparator>;
export type AutocompleteStatusProps = ComponentProps<typeof UiAutocompleteStatus>;
export type AutocompleteTriggerProps = ComponentProps<typeof UiAutocompleteTrigger>;

export { createAutocompleteController };

export const Autocomplete = UiAutocomplete;
export const AutocompleteArrow = UiAutocompleteArrow;
export const AutocompleteClear = UiAutocompleteClear;
export const AutocompleteContent = UiAutocompleteContent;
export const AutocompleteEmpty = UiAutocompleteEmpty;
export const AutocompleteGroup = UiAutocompleteGroup;
export const AutocompleteGroupLabel = UiAutocompleteGroupLabel;
export const AutocompleteInput = UiAutocompleteInput;
export const AutocompleteItem = UiAutocompleteItem;
export const AutocompleteItemIcon = UiAutocompleteItemIcon;
export const AutocompleteItems = UiAutocompleteItems;
export const AutocompleteItemText = UiAutocompleteItemText;
export const AutocompleteLabel = UiAutocompleteLabel;
export const AutocompleteList = UiAutocompleteList;
export const AutocompleteSeparator: ComponentType<AutocompleteSeparatorProps> = UiAutocompleteSeparator;
export const AutocompleteStatus = UiAutocompleteStatus;
export const AutocompleteTrigger = UiAutocompleteTrigger;
