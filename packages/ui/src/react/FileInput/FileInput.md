# FileInput

Import `FileInput`, `FileInputDropzone`, `FileInputTrigger`, `FileInputList`, `FileInputItem`, `FileInputItemRemove`, `createFileInputController`, `formatFileSize`, and `relativePath` from `@tensquads/ui/react`. They wrap `@ui-sdk/react/file-input` and preserve all UI SDK part names, slots, `render` props, `value` and `onValueChange(value, details)` shape, `onReject`, and forwarded props.

`FileInput` combines a dashed dropzone, a keyboard-accessible file picker trigger, and a removable file list. Tab focuses the trigger and then the list; arrow keys move between files and Delete or Backspace removes the focused file.

```tsx
import {
	Field,
	FieldLabel,
	FileInput,
	FileInputDropzone,
	FileInputItem,
	FileInputItemRemove,
	FileInputList,
	FileInputTrigger,
	formatFileSize,
} from "@tensquads/ui/react";

export function LogoUpload() {
	return (
		<Field name="logo">
			<FieldLabel>Invoice header logo</FieldLabel>
			<FileInput accept={["image/png", "image/svg+xml"]} onValueChange={(files) => console.log(files.length)}>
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
		</Field>
	);
}
```

## Props

### FileInput

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `File[]` | No | — | Files (controlled). |
| `defaultValue` | `File[]` | No | — | Files at first render. |
| `onValueChange` | `(value: File[], details: FileInputValueChangeDetails) => void` | No | — | Called when the files change. |
| `onReject` | `(rejected: FileRejection[], details: CommitDetails<FileInputValueChangeReason>) => void` | No | — | Called for refused files. |
| `accept` | `string \| readonly string[]` | No | — | MIME types or extensions. |
| `multiple` | `boolean` | No | `false` | Allows several files. |
| `maxFiles` | `number` | No | — | Maximum number of files. |
| `maxSize` | `number` | No | — | Maximum file size in bytes. |
| `disabled` | `boolean` | No | `false` | Disables the input. |

The root also forwards other UI SDK FileInput props, such as `name`, `required` and `validate`.

The parts need no props. Other props of each part (`className`, `style`, `render`, `children` and native HTML props) are forwarded to UI SDK and the DOM element.

## Motion

Drag-over highlight and file row entry animate with `--ts-duration-basic` and `--ts-ease-enter`. The trigger button presses to scale `0.97` (`--ts-duration-press`, `--ts-ease-pop`). Reduced motion replaces travel and scale with fades.

## OpenUI

The OpenUI definition accepts `FileInput(label, description?, buttonLabel?, accept?, multiple?, disabled?, name?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`). Pass up to 20 MIME types or extensions in `accept`. Invalid props render no control and register no form default. See [Form](../Form/Form.md) for field names, submitted value types, streaming, and locking.

Credits: Motion and composition ideas inspired by UI Stacks (MIT), rebuilt with UI SDK and Agent-UI tokens.
