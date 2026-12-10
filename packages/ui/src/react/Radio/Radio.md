# Radio

Import `RadioGroup`, `Radio`, and `RadioIndicator` from `@tensquads/ui/react`. They wrap the UI SDK radio parts from `@ui-sdk/react/radio` and preserve their slots, `render` props, value state, callbacks, and forwarded props.

Use `defaultValue` or controlled `value` with `onValueChange(value, details)` on `RadioGroup`. Give the group a visible label through `FieldLabel`, `aria-label`, or `aria-labelledby`. Tab enters the group on the checked radio or the first enabled radio. Arrow keys move and select options, skipping disabled items. Space checks the focused radio; Enter submits its form.

```tsx
import { Radio, RadioGroup, RadioIndicator } from "@tensquads/ui/react";

<RadioGroup aria-label="Fulfillment channel" defaultValue="courier">
  <label className="ts-radio-option">
    <Radio value="courier">
      <RadioIndicator />
    </Radio>
    <span>Same-day Riyadh courier</span>
  </label>
  <label className="ts-radio-option">
    <Radio value="pickup">
      <RadioIndicator />
    </Radio>
    <span>Store pickup</span>
  </label>
</RadioGroup>;
```

## Motion

The inner dot pops from scale `0.5` to `1` with `--ts-duration-basic` and `--ts-ease-pop`. Pressing the radio scales to `0.97` with `--ts-duration-press`. Reduced motion replaces scale with a fade.

## OpenUI

The OpenUI definition accepts `Radio(label, options, value?, disabled?, name?)`. Supply 2–6 distinct, non-empty option strings. If supplied, `value` must match an option. Omit it to select the first option. Invalid props render no control and register no form default. See [Form](../Form/Form.md) for field names, submitted value types, streaming, and locking.

Credits: Motion and composition ideas inspired by UI Stacks (MIT), rebuilt with UI SDK and Agent-UI tokens.
