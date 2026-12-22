# Textarea

Import `Textarea` and `createInputController` from `@tensquads/ui/react`. They wrap `@ui-sdk/react/textarea` and preserve all UI SDK slots, `render` props, `value` and `onValueChange(value, details)` shape, `autoResize`, `submitShortcut`, and forwarded native `<textarea>` props.

`Textarea` uses the same soft fill (`--ts-input-bg`) and validation states as `Input`, with `--ts-radius-sm` corners per `DESIGN.md`. Wrap it in `Field` with `FieldLabel`, `FieldDescription`, and `FieldError` for accessible naming and validation.

```tsx
import { Field, FieldLabel, Textarea } from "@tensquads/ui/react";

export function PackingNote() {
	return (
		<Field name="packingNote">
			<FieldLabel>Packing note</FieldLabel>
			<Textarea placeholder="Add handling instructions for Giza" rows={3} />
		</Field>
	);
}
```

## Props

Every part also forwards the other UI SDK and native HTML props of its element, including `render` and `className`.

### Textarea

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `string` | No | — | Controlled text. |
| `defaultValue` | `string` | No | — | Initial text when uncontrolled. |
| `onValueChange` | `(value: string, details: ChangeDetails<InputValueChangeReason>) => void` | No | — | Called when the text changes. |
| `autoResize` | `boolean` | No | — | Grows the field with its content. |
| `submitShortcut` | `"enter" \| "mod+enter"` | No | — | Keys that submit the form. |
| `disabled` | `boolean` | No | — | Disables the field. |

## Motion

Border and background transitions use `--ts-duration-basic` and `--ts-ease-basic`.

## OpenUI

The OpenUI definition accepts `Textarea(label, placeholder?, value?, maxLength?, rows?, disabled?, readOnly?, name?)`. Invalid props render no control and register no form default. See [Form](../Form/Form.md) for field names, submitted value types, streaming, and locking.

Credits: Motion and composition ideas inspired by UI Stacks (MIT), rebuilt with UI SDK and Agent-UI tokens.
