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

export function VerificationCode() {
	return (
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
		</Field>
	);
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `maxLength` | `number` | Yes | — | Number of characters, one slot each. |
| `value` | `string` | No | — | Controlled code. |
| `defaultValue` | `string` | No | — | Initial code when uncontrolled. |
| `onValueChange` | `(value: string, details: ChangeDetails<OTPInputValueChangeReason>) => void` | No | — | Called when the code changes. |
| `onValueCommit` | `(value: string, details: ChangeDetails<OTPInputValueCommitReason>) => void` | No | — | Called when every slot is filled. |
| `disabled` | `boolean` | No | `false` | Disables the input. |

The other UI SDK root props and native HTML props are also forwarded. `dir` is `"ltr"` by default.

### OtpInputSlot

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `index` | `number` | Yes | — | Position of the slot, from 0. |

`OtpInputGroup` forwards its UI SDK part props. `OtpInputSeparator` shows `–` without `children`. `OTPInput*` are the same parts under the UI SDK casing.

## Motion

Active slot border and background transitions use `--ts-duration-basic` and `--ts-ease-basic`. The fake caret blinks only when reduced motion is off.

## OpenUI

No OpenUI definition: passwords, secrets and one-time codes must not travel through chat actions or model requests. Use the React component in host-owned forms.

Credits: Motion and composition ideas inspired by UI Stacks (MIT), rebuilt with UI SDK and Agent-UI tokens.
