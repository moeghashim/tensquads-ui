# Checkbox

Import `Checkbox`, `CheckboxGroup`, and `CheckboxIndicator` from `@tensquads/ui/react`. They wrap the UI SDK checkbox parts from `@ui-sdk/react/checkbox` and preserve their slots, `render` props, checked state, indeterminate state, callbacks, and forwarded props.

Use `defaultChecked` or controlled `checked` with `onCheckedChange(checked, details)`. Pass `"indeterminate"` for a partially selected state, or use `CheckboxGroup` with a `parent` checkbox. Give every checkbox a visible label or `aria-label`. Space toggles the checkbox; Enter submits its surrounding form.

```tsx
import { Checkbox, CheckboxIndicator } from "@tensquads/ui/react";

<label className="ts-checkbox-field">
  <Checkbox defaultChecked>
    <CheckboxIndicator />
  </Checkbox>
  <span>Auto-assign to Pisa</span>
</label>;
```

## Motion

The box presses to scale `0.97` with `--ts-duration-press` and `--ts-ease-pop`. The checkmark draws its stroke once with `--ts-duration-basic` and `--ts-ease-enter`. Reduced motion replaces scale and stroke drawing with a fade.

## OpenUI

The OpenUI definition accepts `Checkbox(label, checked?, disabled?, name?)`. `checked` defaults to `false`; OpenUI does not accept the React indeterminate state. See [Form](../Form/Form.md) for field names, submitted value types, streaming, and locking.

Credits: Motion and composition ideas inspired by UI Stacks (MIT), rebuilt with UI SDK and Agent-UI tokens.
