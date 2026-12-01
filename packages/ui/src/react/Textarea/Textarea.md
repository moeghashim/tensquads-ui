# Textarea

Import `Textarea` and `createInputController` from `@tensquads/ui/react`. They wrap `@ui-sdk/react/textarea` and preserve all UI SDK slots, `render` props, `value` and `onValueChange(value, details)` shape, `autoResize`, `submitShortcut`, and forwarded native `<textarea>` props.

`Textarea` uses the same soft fill (`--ts-input-bg`) and validation states as `Input`, with `--ts-radius-sm` corners per `DESIGN.md`. Wrap it in `Field` with `FieldLabel`, `FieldDescription`, and `FieldError` for accessible naming and validation.

```tsx
import { Field, FieldLabel, Textarea } from "@tensquads/ui/react";

<Field name="packingNote">
  <FieldLabel>Packing note</FieldLabel>
  <Textarea placeholder="Add handling instructions for Giza" rows={3} />
</Field>;
```

## Motion

Border and background transitions use `--ts-duration-basic` and `--ts-ease-basic`.

## OpenUI

The OpenUI definition accepts `Textarea(label, placeholder, value, maxLength, rows, variant, disabled, readOnly, name)`. `variant` defaults to `"soft"` and also accepts `"outline"`. Invalid props render no control and register no form default. See [Form](../Form/Form.md) for field names, submitted value types, streaming, and locking.

Credits: Motion and composition ideas inspired by UI Stacks (MIT), rebuilt with UI SDK and Agent-UI tokens.
