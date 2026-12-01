# OtpInput

Import `OtpInput`, `OtpInputGroup`, `OtpInputSeparator`, `OtpInputSlot`, and `createOtpInputController` from `@tensquads/ui/react` (also exported with UI SDK casing as `OTPInput`, `OTPInputGroup`, `OTPInputSeparator`, `OTPInputSlot`, and `createOTPInputController`). They wrap `@ui-sdk/react/otp-input` and preserve all UI SDK part names, slots, `render` props, `value` and `onValueChange(value, details)` shape, `onValueCommit`, and forwarded props.

`OtpInput` renders discrete monospace slots backed by one native input for pasting, autofill (`autocomplete="one-time-code"`), arrow navigation, backspace, and undo. Digits always stay left to right (`dir="ltr"`), including inside Arabic RTL layouts.

```tsx
import {
  Field,
  FieldLabel,
  OtpInput,
  OtpInputGroup,
  OtpInputSeparator,
  OtpInputSlot,
} from "@tensquads/ui/react";

<Field name="code">
  <FieldLabel>Verification code</FieldLabel>
  <OtpInput maxLength={6}>
    <OtpInputGroup>
      <OtpInputSlot index={0} />
      <OtpInputSlot index={1} />
      <OtpInputSlot index={2} />
    </OtpInputGroup>
    <OtpInputSeparator />
    <OtpInputGroup>
      <OtpInputSlot index={3} />
      <OtpInputSlot index={4} />
      <OtpInputSlot index={5} />
    </OtpInputGroup>
  </OtpInput>
</Field>;
```

## Motion

Active slot border and background transitions use `--ts-duration-basic` and `--ts-ease-basic`. The fake caret blinks only when reduced motion is off.

## OpenUI

The OpenUI definition accepts `OtpInput(label, length, value, disabled, readOnly, name)`. `length` is an integer from 4 to 8 and defaults to 6. Six-digit and eight-digit codes render two groups separated by a dash. Invalid props render no control and register no form default. See [Form](../Form/Form.md) for field names, submitted value types, streaming, and locking.

Credits: Motion and composition ideas inspired by UI Stacks (MIT), rebuilt with UI SDK and Agent-UI tokens.
