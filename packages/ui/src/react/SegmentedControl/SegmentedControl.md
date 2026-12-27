# SegmentedControl

Import `SegmentedControl`, `SegmentedControlItem` and `SegmentedControlIndicator` from `@tensquads/ui/react`. They wrap UI SDK's public segmented-control parts from `@ui-sdk/react/segmented-control` and preserve their slots, render props, value callbacks and forwarded props.

```tsx
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "@tensquads/ui/react";

export function RangeSwitch() {
	return (
		<SegmentedControl aria-label="Sales range" defaultValue="week">
			<SegmentedControlIndicator />
			<SegmentedControlItem value="day">Day</SegmentedControlItem>
			<SegmentedControlItem value="week">Week</SegmentedControlItem>
			<SegmentedControlItem value="month">Month</SegmentedControlItem>
		</SegmentedControl>
	);
}
```

Set a visible external label or `aria-label`. Put the indicator and two to four items inside the root. Each item needs a stable `value`. Use `defaultValue` or controlled `value` with `onValueChange(value, details)`. Use this for exclusive modes, not actions.

UI SDK provides radio-group semantics, one tab stop, focus management, and arrow-key selection, skipping disabled items and wrapping by default. Left and right follow the page direction: in RTL, the physical arrow navigation reverses. Space selects the focused item; Enter submits its form.

Use `SegmentedControl(label, options, value?, disabled?, name?)`. The OpenUI definition accepts `label`, two to four distinct text `options`, an optional initial `value` from those options, `disabled`, and an optional `name` as its last positional prop. See [Form](../Form/Form.md) for naming and submission behavior. Streaming and locked renderers disable interaction. Its schema rejects duplicate options and values outside the option set. The renderer waits for the control call to close during streaming. Each option keeps its identity when its text changes. Duplicate labels keep their item nodes. Only one copy is selectable: the focused copy, then the user-selected copy, then the first copy. Other copies are disabled until their text becomes distinct. An unmatched initial value is deferred, with the first available option selected until it matches. A user selection takes precedence over the initial value. Consumers can provide icon content through React children and must give icon-only items accessible names.

The OpenUI definition draws the label above the control, inside and outside a form.

## Props

Every part also forwards the other UI SDK and native HTML props of its element, including `render` and `className`.

### SegmentedControl

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `aria-label` | `string` | No | — | Accessible name. Set it or use a visible label. |
| `value` | `string \| null` | No | — | Controlled selected value. |
| `defaultValue` | `string \| null` | No | — | Initial value when uncontrolled. |
| `onValueChange` | `(value: string \| null, details: ChangeDetails<SegmentedControlValueChangeReason>) => void` | No | — | Called when the selection changes. |
| `disabled` | `boolean` | No | — | Disables all items. |
| `readOnly` | `boolean` | No | — | Keeps focus and blocks changes. |
| `required` | `boolean` | No | — | Marks the group as required. |
| `loop` | `boolean` | No | — | Arrow keys wrap at the ends. |
| `orientation` | `"horizontal" \| "vertical"` | No | — | Layout and arrow key direction. |

### SegmentedControlItem

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `string` | Yes | — | Stable value of the option. |
| `disabled` | `boolean` | No | — | Skips the option in selection and arrow navigation. |

### SegmentedControlIndicator

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `followHover` | `boolean` | No | — | Lets the indicator follow the hovered item. |

## Motion

The indicator slides from its previous bounds to the selected item with a snappy FLIP spring. Travel mirrors in RTL. Form resets skip the animation. Reduced motion fades the indicator into place.
