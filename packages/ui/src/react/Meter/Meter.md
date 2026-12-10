# Meter

Import `Meter`, `MeterLabel`, `MeterValue`, `MeterTrack`, `MeterIndicator`, and their prop types from `@tensquads/ui/react`. Meter wraps UI SDK's `@ui-sdk/react/meter` parts to display a measurement within a known range. Use `Progress` for a task working toward completion.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `value` | `number` | Current reading between `min` and `max`. |
| `min`, `max` | `number` | Range bounds. Defaults to `0` and `100`. |
| `low`, `high`, `optimum` | `number` | Thresholds that derive `success`, `warning`, or `danger` tones automatically. |
| `tone` | `"neutral" \| "success" \| "warning" \| "danger"` | Optional explicit tone override. Defaults to `"neutral"` when no thresholds are set. |
| `label` | `ReactNode` | Shorthand visible label rendered with `MeterLabel` and `MeterValue` when `children` is omitted. |
| `note` | `ReactNode` | Optional supporting note rendered below the track in shorthand mode. |
| `showValue` | `boolean` | Shows the formatted value beside `label`. Defaults to `true`. |
| `locale` | `string` | Formats digits and separators. `"ar"` uses Arabic-Indic digits (`ar-EG-u-nu-arab`). |
| `format`, `getValueLabel` | UI SDK props | Customizes formatted display and screen-reader announcements. |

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

## OpenUI

Use `Meter(label, value, min?, max?, low?, high?, optimum?, tone?, note?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`).
