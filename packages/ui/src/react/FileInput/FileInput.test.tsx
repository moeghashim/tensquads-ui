import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Field, FieldError, FieldLabel } from "../Field/Field.js";
import {
	FileInput,
	FileInputDropzone,
	FileInputItem,
	FileInputItemRemove,
	FileInputList,
	FileInputTrigger,
	formatFileSize,
} from "./FileInput.js";

afterEach(cleanup);

describe("FileInput", () => {
	it("renders default files, formats sizes, and removes items", () => {
		const onValueChange = vi.fn();
		const logo = new File(["<svg/>"], "store-mark.svg", { type: "image/svg+xml" });
		render(
			<Field name="logo">
				<FieldLabel>Invoice header logo</FieldLabel>
				<FileInput defaultValue={[logo]} onValueChange={onValueChange}>
					<FileInputDropzone>
						<p className="ts-file-input__title">Drop PNG or SVG here, or browse</p>
						<FileInputTrigger>Choose file</FileInputTrigger>
					</FileInputDropzone>
					<FileInputList aria-label="Attached files">
						<FileInputItem>
							{({ file }) => (
								<>
									<span className="ts-file-input__file-name">{file.name}</span>
									<span className="ts-file-input__file-size">{formatFileSize(file.size)}</span>
									<FileInputItemRemove />
								</>
							)}
						</FileInputItem>
					</FileInputList>
				</FileInput>
			</Field>,
		);
		expect(screen.getByText("store-mark.svg")).toBeInTheDocument();
		const remove = screen.getByRole("button", { name: /store-mark\.svg/i });
		fireEvent.click(remove);
		expect(onValueChange).toHaveBeenCalledWith([], expect.objectContaining({ reason: "remove-press" }));
	});

	it("reflects disabled and invalid states", () => {
		const { container } = render(
			<>
				<Field invalid>
					<FieldLabel>Invalid upload</FieldLabel>
					<FileInput>
						<FileInputDropzone>
							<FileInputTrigger>Choose file</FileInputTrigger>
						</FileInputDropzone>
					</FileInput>
					<FieldError match>File exceeds limit.</FieldError>
				</Field>
				<Field disabled>
					<FieldLabel>Disabled upload</FieldLabel>
					<FileInput>
						<FileInputDropzone>
							<FileInputTrigger>Choose disabled</FileInputTrigger>
						</FileInputDropzone>
					</FileInput>
				</Field>
			</>,
		);
		expect(container.querySelectorAll('[data-slot="file-input-dropzone"]')[1]).toHaveAttribute("data-disabled");
		expect(screen.getByRole("button", { name: /Choose disabled/i })).toBeDisabled();
	});
});
