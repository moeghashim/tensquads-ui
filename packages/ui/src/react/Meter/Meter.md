# Meter

Import `Meter`, `MeterLabel`, `MeterValue`, `MeterTrack`, `MeterIndicator`, and their prop types from `@tensquads/ui/react`. Meter wraps UI SDK's `@ui-sdk/react/meter` parts to display a measurement within a known range. Use `Progress` for a task working toward completion.

```tsx
import { Meter } from "@tensquads/ui/react";

export function CapacityMeters() {
	return (
		<Meter
			label="Same-day SLA compliance"
			value={94}
			low={60}
			high={90}
			optimum={95}
			note="On target · optimum ≥ 90%"
		/>
	);
}
```

Pass `MeterLabel`, `MeterValue`, `MeterTrack`, and `MeterIndicator` as children for full UI SDK composition.

The indicator fills from `inline-start` and transitions with `--ts-duration-enter` and `--ts-ease-move`. In RTL, the fill mirrors automatically. Under `prefers-reduced-motion`, the fill updates immediately.

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `number` | Yes | — | Reading between `min` and `max`. |
| `min` | `number` | No | `0` | Lower bound. |
| `max` | `number` | No | `100` | Upper bound. |
| `low` | `number` | No | — | Threshold that derives the tone. |
| `high` | `number` | No | — | Threshold that derives the tone. |
| `optimum` | `number` | No | — | Best value; with `low` and `high` it derives `success`, `warning` or `danger`. |
| `tone` | `"neutral" \| "success" \| "warning" \| "danger"` | No | — | Tone override (`"neutral" \| "success" \| "warning" \| "danger"`). Without thresholds it is `"neutral"`. |
| `label` | `ReactNode` | No | — | Label shown with the value when there are no `children`. |
| `note` | `ReactNode` | No | — | Note below the track in that form. |
| `showValue` | `boolean` | No | `true` | Shows the formatted value beside `label`. |
| `locale` | `string` | No | — | Formats digits. `"ar"` uses Arabic-Indic digits (`ar-EG-u-nu-arab`). |
| `format` | `Intl.NumberFormatOptions` | No | — | Customizes the shown value. |
| `getValueLabel` | `(value: number, details: GaugeLabelDetails<number>) => string` | No | — | Text that screen readers announce. |

`Meter` also forwards native `div` props. `MeterLabel`, `MeterValue`, `MeterTrack` and `MeterIndicator` forward their UI SDK part props and native HTML props.

## OpenUI

Use `Meter(label, value, min?, max?, low?, high?, optimum?, tone?, note?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`).
