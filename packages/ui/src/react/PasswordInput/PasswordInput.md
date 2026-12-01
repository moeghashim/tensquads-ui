# PasswordInput

Import `PasswordInput`, `PasswordInputControl`, `PasswordInputToggle`, and `createPasswordInputController` from `@tensquads/ui/react`. They wrap `@ui-sdk/react/password-input` and preserve all UI SDK part names, slots, `render` props, `value` and `onValueChange(value, details)` shape, `visible` and `onVisibleChange`, and forwarded props.

The input is masked by default and includes an inline reveal toggle button that keeps focus and caret position on pointer press, supports Space and Enter on keyboard focus, and re-masks on form submission and reset. Give `PasswordInputToggle` a fixed accessible name such as `"Show password"`; UI SDK exposes its pressed state through `aria-pressed`.

```tsx
import {
  Field,
  FieldLabel,
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "@tensquads/ui/react";

<Field name="webhookSecret">
  <FieldLabel>Webhook signing secret</FieldLabel>
  <PasswordInput>
    <PasswordInputControl placeholder="Enter signing secret" />
    <PasswordInputToggle aria-label="Show password" />
  </PasswordInput>
</Field>;
```

## Motion

The reveal icon swaps between eye and eye-off using the D36 icon-swap recipe: scale `0.5` to `1` with a fade (`--ts-duration-enter`, `--ts-ease-pop`), while keeping the button width fixed. Reduced motion replaces scale with a fade.

## OpenUI

The OpenUI definition accepts `PasswordInput(label, placeholder, value, autoComplete, disabled, readOnly, name)`. `autoComplete` defaults to `"current-password"` and also accepts `"new-password"` and `"off"`. Invalid props render no control and register no form default. See [Form](../Form/Form.md) for field names, submitted value types, streaming, and locking.

Credits: Motion and composition ideas inspired by UI Stacks (MIT), rebuilt with UI SDK and Agent-UI tokens.
