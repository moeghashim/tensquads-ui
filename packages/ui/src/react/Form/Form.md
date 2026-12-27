# Form

Import `Form` and `FormProps` from `@tensquads/ui/react`. Form composes a native form and the library FieldSet. It prevents page navigation on submit, forwards native form props, and calls `onSubmit` when enabled. `disabled` disables the field set and blocks submission. In OpenUI forms, supported controls participate in form state and submit together. Name the form with `aria-label` or `aria-labelledby`. Compose its fields and submit button from the library.

Use `Form(name, children, submitLabel, action, disabled?)`. The OpenUI definition accepts `name`, an array of `children`, `submitLabel`, `action: { type, params? }`, and optional `disabled`. Use a unique form name within each OpenUI block. Children can include the controls below and optional Button actions. Field requires `name`; the other controls below accept an optional name and otherwise use their accessible label. Give each control a distinct name. Nesting forms is not supported.

In an OpenUI form, Switch and Checkbox show their labels beside the control. Other controls fill the form width and show their labels above them. React `Form` and `Field` do not change.

The submit button and Enter in a text field use native form submission and emit one OpenUI action. The event includes the form name, action parameters, and values for controls still on the page in that form. A field keeps its edits when another field appears before it. If the [renderer detects an incomplete program](../../openui/TensquadsRenderer.md#streaming-and-incomplete-programs), the submit button is disabled and the form asks the reader to request it again. Defaults are registered and edits update that state. The supported controls are disabled during streaming and when the reply block is locked. Values remain visible when locked. A host veto leaves the form editable. Wire ChatReply to `useChat().act` as described in [Chat](../Chat/Chat.md) to append the user action pill and send the next turn.

OpenUI form state uses the upstream shape: `{ formName: { fieldName: { value, componentType } } }`. Defaults and edits for the controls below participate in the same form state. The action turn keeps this shape in `values`, alongside action parameters. Controls keep their visible values when disabled after submission.

| OpenUI control | Submitted value |
|---|---|
| Field, Input, Autocomplete, Textarea | Current text string |
| Switch, Checkbox | Boolean |
| SegmentedControl, Radio | Selected option string |
| Select, Combobox | Selected option string, or `""` when unselected |
| Slider | Numeric value serialized as a string |
| Rating | Score serialized as a string, or `""` when unset |
| NumberInput, CurrencyInput | Numeric value serialized as a string, or `""` when unset |
| PhoneInput | Initial supplied string until edited; edits submit the formatted national number without `+966`, or `""` when empty |
| TimeInput | 24-hour time string, or `""` when unset |
| TokenInput | Tokens and editable text serialized with UI SDK's `toText` codec |
| FileInput | Selected file names joined with `", "`, or `""` when empty; no file contents |

FileInput does not upload files through the chat action. Use the React component in a host-owned upload flow when you need file contents.

Example OpenUI program: `root = Form("Project", [Field("Project name", "project", "", "Northstar"), Switch("Email updates", true, false, "emailUpdates"), SegmentedControl("Layout", ["List", "Grid"], "List", false, "layout")], "Save project", {type: "SaveProject"})`.

```tsx
import { Button, Field, FieldLabel, Form, Input } from "@tensquads/ui/react";

export function ProjectForm() {
	return (
		<Form aria-label="Project" onSubmit={(event) => console.log(new FormData(event.currentTarget).get("project"))}>
			<Field name="project">
				<FieldLabel>Project name</FieldLabel>
				<Input defaultValue="Northstar" />
			</Field>
			<Button type="submit">Save project</Button>
		</Form>
	);
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `disabled` | `boolean` | No | `false` | Disables the field set and blocks submission. |

The form also takes native `<form>` props. `onSubmit` runs with page navigation prevented, and only when the form is enabled.
