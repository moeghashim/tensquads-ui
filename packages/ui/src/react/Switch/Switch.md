# Switch

Import `Switch` and `SwitchThumb` from `@tensquads/ui/react`. They wrap the UI SDK switch parts from `@ui-sdk/react/switch` and preserve their slots, render props, checked state, callbacks and forwarded props.

```tsx
import { Switch, SwitchThumb } from "@tensquads/ui/react";

export function AutoReplySwitch() {
	return (
		<Switch aria-label="Reply to customers automatically" defaultChecked>
			<SwitchThumb />
		</Switch>
	);
}
```

Use `defaultChecked` or controlled `checked` with `onCheckedChange(checked, details)`. Give the switch a visible external label or `aria-label`. `disabled`, `readOnly`, `required`, `name` and `value` follow the UI SDK API. Space toggles the switch; Enter does not.

The UI SDK implements switch semantics and keyboard handling. It does not use arrow navigation for a standalone switch. Track motion mirrors in RTL. Reduced-motion preferences disable the transition.

Use `Switch(label, checked?, disabled?, name?)`. The OpenUI definition accepts `label`, initial `checked` state, `disabled`, and an optional `name` as its last positional prop. See [Form](../Form/Form.md) for naming and submission behavior. Streaming and locked renderers disable interaction. Arriving initial values update the checked state until the user interacts. The user's choice takes precedence over later initial values.

## Props

Every part also forwards the other UI SDK and native HTML props of its element, including `render` and `className`.

### Switch

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `aria-label` | `string` | No | — | Accessible name. Set it or use a visible label. |
| `checked` | `boolean` | No | — | Controlled state. |
| `defaultChecked` | `boolean` | No | — | Initial state when uncontrolled. |
| `onCheckedChange` | `(checked: boolean, details: ChangeDetails<CheckboxCheckedChangeReason>) => void` | No | — | Called on toggle. |
| `disabled` | `boolean` | No | — | Blocks interaction. |
| `readOnly` | `boolean` | No | — | Keeps focus and blocks changes. |
| `required` | `boolean` | No | — | Marks the control as required. |
| `name` | `string` | No | — | Form field name. |
| `value` | `string` | No | — | Submitted value when on. |
| `defaultValue` | `string \| number \| readonly string[]` | No | — | Native HTML attribute that the type also includes. |

`SwitchThumb` has no own props.
