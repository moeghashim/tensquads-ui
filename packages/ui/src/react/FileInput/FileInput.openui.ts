"use client";

import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useFormValue } from "../../openui/use-form-value.js";
import { Field, FieldLabel } from "../Field/Field.js";
import {
	FileInput,
	FileInputDropzone,
	FileInputItem,
	FileInputItemRemove,
	FileInputList,
	FileInputTrigger,
	formatFileSize,
} from "./FileInput.js";

function UploadIcon() {
	return createElement(
		"svg",
		{
			"aria-hidden": "true",
			viewBox: "0 0 20 20",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "1.5",
			strokeLinecap: "round",
			strokeLinejoin: "round",
		},
		createElement("path", { d: "M10 13V4M6.5 7.5L10 4l3.5 3.5" }),
		createElement("path", { d: "M4 13.5v1.5a1.5 1.5 0 0 0 1.5 1.5h9a1.5 1.5 0 0 0 1.5-1.5v-1.5" }),
	);
}

function FileIcon() {
	return createElement(
		"svg",
		{
			"aria-hidden": "true",
			viewBox: "0 0 16 16",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "1.5",
			strokeLinecap: "round",
			strokeLinejoin: "round",
		},
		createElement("path", { d: "M4 2.5h5l3 3v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1z" }),
		createElement("path", { d: "M9 2.5v3h3" }),
	);
}

const fileInputProps = z.object({
	label: z.string().min(1),
	description: z.string().optional(),
	buttonLabel: z.string().min(1).optional(),
	accept: z.array(z.string().min(1)).max(20).optional(),
	multiple: z.boolean().default(false),
	disabled: z.boolean().default(false),
	name: z.string().min(1).optional(),
});

function StreamedFileInput({ props }: { props: z.infer<typeof fileInputProps> }) {
	const locale = useContext(OpenUILocaleContext);
	const ar = locale === "ar";
	const name = props.name ?? props.label;
	const field = useFormValue<string>(name, "", "FileInput", true);
	const disabled = props.disabled || field.isStreaming;
	const dropText = ar ? "أفلت الملفات هنا، أو اختر ملفًا" : "Drop files here, or browse";
	const buttonText = props.buttonLabel ?? (ar ? "اختيار ملف" : "Choose file");
	return createElement(
		Field,
		{ name, disabled },
		createElement(FieldLabel, null, props.label),
		createElement(
			FileInput,
			{
				name,
				accept: props.accept,
				multiple: props.multiple,
				disabled,
				onValueChange: (files) => field.onValueChange(files.map((file) => file.name).join(", ")),
			},
			createElement(
				FileInputDropzone,
				null,
				createElement(
					"span",
					{ className: "ts-file-input__icon", "aria-hidden": "true" },
					createElement(UploadIcon),
				),
				createElement("p", { className: "ts-file-input__title" }, dropText),
				props.description ? createElement("p", { className: "ts-file-input__hint" }, props.description) : null,
				createElement(FileInputTrigger, null, buttonText),
			),
			createElement(
				FileInputList,
				{ "aria-label": ar ? "الملفات المرفقة" : "Attached files" },
				createElement(FileInputItem, {
					children: ({ file }) => [
						createElement(
							"span",
							{ key: "icon", className: "ts-file-input__file-icon", "aria-hidden": "true" },
							createElement(FileIcon),
						),
						createElement("span", { key: "name", className: "ts-file-input__file-name", dir: "auto" }, file.name),
						createElement(
							"span",
							{ key: "size", className: "ts-file-input__file-size" },
							formatFileSize(file.size),
						),
						createElement(FileInputItemRemove, { key: "remove" }),
					],
				}),
			),
		),
	);
}

export const FileInputOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "FileInput",
	description: "A file dropzone with a keyboard trigger and removable file list.",
	props: fileInputProps,
	component: ({ props }) => {
		const parsed = fileInputProps.safeParse(props);
		return parsed.success ? createElement(StreamedFileInput, { props: parsed.data }) : null;
	},
});

registerComponent(FileInputOpenUI);
