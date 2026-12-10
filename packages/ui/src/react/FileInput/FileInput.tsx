"use client";

import {
	createFileInputController,
	type FileRejection,
	formatFileSize,
	relativePath,
	FileInput as UiFileInput,
	FileInputDropzone as UiFileInputDropzone,
	FileInputItem as UiFileInputItem,
	FileInputItemRemove as UiFileInputItemRemove,
	FileInputList as UiFileInputList,
	FileInputTrigger as UiFileInputTrigger,
} from "@ui-sdk/react/file-input";
import type { ComponentProps } from "react";

export type FileInputProps = ComponentProps<typeof UiFileInput>;
export type FileInputDropzoneProps = ComponentProps<typeof UiFileInputDropzone>;
export type FileInputTriggerProps = ComponentProps<typeof UiFileInputTrigger>;
export type FileInputListProps = ComponentProps<typeof UiFileInputList>;
export type FileInputItemProps = ComponentProps<typeof UiFileInputItem>;
export type FileInputItemRemoveProps = ComponentProps<typeof UiFileInputItemRemove>;
export type { FileRejection };

export { createFileInputController, formatFileSize, relativePath };

export function FileInput(props: FileInputProps) {
	return <UiFileInput {...props} className={joinClassName("ts-file-input", props.className)} />;
}

export function FileInputDropzone(props: FileInputDropzoneProps) {
	return <UiFileInputDropzone {...props} className={joinClassName("ts-file-input__dropzone", props.className)} />;
}

export function FileInputTrigger(props: FileInputTriggerProps) {
	return <UiFileInputTrigger {...props} className={joinClassName("ts-file-input__trigger", props.className)} />;
}

export function FileInputList(props: FileInputListProps) {
	return <UiFileInputList {...props} className={joinClassName("ts-file-input__list", props.className)} />;
}

export function FileInputItem(props: FileInputItemProps) {
	return <UiFileInputItem {...props} className={joinClassName("ts-file-input__item", props.className)} />;
}

export function FileInputItemRemove({ children, ...props }: FileInputItemRemoveProps) {
	return (
		<UiFileInputItemRemove {...props} className={joinClassName("ts-file-input__remove", props.className)}>
			{children !== undefined ? (
				children
			) : (
				<svg
					aria-hidden="true"
					viewBox="0 0 16 16"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.5"
					strokeLinecap="round"
				>
					<path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
				</svg>
			)}
		</UiFileInputItemRemove>
	);
}

function joinClassName<S>(
	base: string,
	className: string | ((state: S) => string | undefined) | undefined,
): string | ((state: S) => string) {
	if (typeof className === "function") return (state) => [base, className(state)].filter(Boolean).join(" ");
	return [base, className].filter(Boolean).join(" ");
}
