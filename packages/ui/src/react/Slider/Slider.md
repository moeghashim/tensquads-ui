# Slider

Import `Slider`, `SliderControl`, `SliderTrack`, `SliderIndicator`, `SliderThumb`, and `SliderValue` from `@tensquads/ui/react`. They wrap `@ui-sdk/react/slider` and preserve all UI SDK part names, slots, `render` props, `value`, `onValueChange(value, details)`, `onValueCommit(value, details)`, and forwarded props.

Pass a number for a single-thumb slider or an array such as `[150, 850]` for a range slider. In RTL layouts, the track fills from inline-start and arrow directions mirror automatically. Arrow keys move by `step`, Page Up, Page Down, and Shift with arrows move by `largeStep`, and Home and End move to the bounds.

```tsx
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack, SliderValue } from "@tensquads/ui/react";

export function ApproveThreshold() {
	return (
		<Slider defaultValue={500} min={0} max={1000} step={50}>
			<div className="ts-slider-head">
				<span>Auto-approve threshold</span>
				<SliderValue />
			</div>
			<SliderControl>
				<SliderTrack>
					<SliderIndicator />
					<SliderThumb aria-label="Auto-approve threshold" />
				</SliderTrack>
			</SliderControl>
		</Slider>
	);
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `number \| number[]` | No | — | Controlled value; an array makes a range slider. |
| `defaultValue` | `number \| number[]` | No | — | Initial value when uncontrolled. |
| `onValueChange` | `(value: number \| number[], details: SliderValueChangeDetails) => void` | No | — | Called while the value changes. |
| `onValueCommit` | `(value: number \| number[], details: SliderValueCommitDetails) => void` | No | — | Called when a change ends. |
| `min` | `number` | No | `0` | Lower bound. |
| `max` | `number` | No | `100` | Upper bound. |
| `step` | `number` | No | `1` | Arrow-key step. |
| `largeStep` | `number` | No | — | Page Up, Page Down and Shift+arrow step. |
| `disabled` | `boolean` | No | `false` | Disables the slider. |

The reason details are UI SDK types. The other UI SDK root props are also forwarded. The parts forward their UI SDK part props; give `SliderThumb` an accessible name.

## Motion

Pressing or dragging a thumb scales it to `0.97` with `--ts-duration-press` and `--ts-ease-pop`. Keyboard steps animate the track fill with `--ts-duration-basic` and `--ts-ease-move`. Dragging and reduced motion disable fill transitions.

## OpenUI

The OpenUI definition accepts `Slider(label, value?, min?, max?, step?, disabled?, name?)` for a single thumb. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`). Defaults are `value=50`, `min=0`, `max=100`, and `step=1`. Minimum must be less than maximum, and step must be positive. The initial value must be within the bounds and align with a whole number of steps from minimum. These rules also apply to defaults when arguments are omitted. Invalid props render no control and register no form default. Displayed numbers follow the renderer locale. See [Form](../Form/Form.md) for field names, submitted value types, streaming, and locking.

Credits: Motion and composition ideas inspired by UI Stacks (MIT), rebuilt with UI SDK and Agent-UI tokens.
