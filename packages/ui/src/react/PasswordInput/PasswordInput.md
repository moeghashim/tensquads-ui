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

export function SigningSecret() {
	return (
		<Field name="webhookSecret">
			<FieldLabel>Webhook signing secret</FieldLabel>
			<PasswordInput>
				<PasswordInputControl placeholder="Enter signing secret" />
				<PasswordInputToggle aria-label="Show password" />
			</PasswordInput>
		</Field>
	);
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `string` | No | — | Controlled value. |
| `defaultValue` | `string` | No | — | Initial value when uncontrolled. |
| `onValueChange` | `(value: string, details: ChangeDetails<InputValueChangeReason>) => void` | No | — | Called when the value changes. |
| `visible` | `boolean` | No | — | Controlled reveal state. |
| `onVisibleChange` | `(visible: boolean, details: ChangeDetails<PasswordInputVisibleChangeReason>) => void` | No | — | Called when the reveal state changes. |
| `disabled` | `boolean` | No | `false` | Disables the field. |

The other UI SDK root props are also forwarded. `PasswordInputControl` takes native `input` props such as `placeholder`. `PasswordInputToggle` needs an accessible name.

## Motion

The reveal icon swaps between eye and eye-off using the D36 icon-swap recipe: scale `0.5` to `1` with a fade (`--ts-duration-enter`, `--ts-ease-pop`), while keeping the button width fixed. Reduced motion replaces scale with a fade.

## OpenUI

No OpenUI definition: passwords, secrets and one-time codes must not travel through chat actions or model requests. Use the React component in host-owned forms.

Credits: Motion and composition ideas inspired by UI Stacks (MIT), rebuilt with UI SDK and Agent-UI tokens.
