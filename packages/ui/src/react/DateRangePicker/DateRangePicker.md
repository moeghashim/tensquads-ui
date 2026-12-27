# DateRangePicker

Pick a start and an end date in one control. Enter dates in the two fields or use the calendar. The popup shows two months at 1024 px and above, one month at smaller widths, and opens as a sheet below 640 px.

Pick a start and then an end. Hover or move focus to preview the end. Apply is disabled while choosing the end date. Presets choose both dates at once. Clear stages an empty range and keeps the popup open. Apply commits popup changes and closes the popup unless the callback cancels the change. Typed ranges commit directly when the popup is closed. Escape, the close button, and an outside press discard popup changes.

The popup footer counts both the start and end dates. Its day count follows the preview, draft, or committed range. Arabic counts use plural forms such as `يوم واحد`, `يومان`, `٧ أيام`, `١٤ يومًا`, and `١٠٠ يوم`.

Arrows move by a day or a week. Page Up and Page Down move by month. Home and End go to the week’s edges. Enter picks the focused date. Focus returns to the trigger when Escape closes the popup. The range is announced and included in the trigger description.

```tsx
import { DateRangePicker, type DateRangePreset } from "@tensquads/ui/react";

const presets: DateRangePreset[] = [{ label: "October", value: { start: "2026-10-01", end: "2026-10-31" } }];

export function OrderDates() {
	return (
		<DateRangePicker
			aria-label="Order dates"
			defaultValue={{ start: "2026-10-10", end: "2026-10-23" }}
			min="2026-10-01"
			max="2026-11-30"
			presets={presets}
			onValueChange={(range) => console.log(range)}
		/>
	);
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `DateRange \| null` | No | — | Range (controlled). |
| `defaultValue` | `DateRange \| null` | No | `null` | Range at first render. |
| `onValueChange` | `(value: DateRange \| null, details: ChangeDetails<DatePickerValueChangeReason>) => void` | No | — | Receives the committed range. A cleared range is `null`. `details.cancel()` stops the change. |
| `presets` | `readonly DateRangePreset[]` | No | `[]` | Named ranges with unique labels. |
| `invalid` | `boolean` | No | `false` | Marks the inputs invalid. |
| `disabled` | `boolean` | No | `false` | Disables interaction. |
| `open` | `boolean` | No | — | Popup state (controlled). |
| `defaultOpen` | `boolean` | No | `false` | Popup state at first render. |
| `onOpenChange` | `(open: boolean, details: ChangeDetails<DatePickerOpenChangeReason>) => void` | No | — | Called when the popup opens or closes. |
| `min` | `string` | No | — | Inclusive ISO lower bound. |
| `max` | `string` | No | — | Inclusive ISO upper bound. |
| `locale` | `string` | No | — | Formatting and week start. `ar` gives Arabic copy and digits. Defaults from the nearest `lang`. |
| `aria-label` | `string` | No | — | Name of the trigger and popup. |

The picker also forwards other UI SDK DatePicker props, such as `name`, `required` and `readOnly`.

### DateRange

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `start` | `string` | Yes | ISO date, such as `2026-10-23`. |
| `end` | `string` | Yes | ISO date. |

### DateRangePreset

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | Yes | Unique preset name. |
| `value` | `DateRange` | Yes | Range of the preset. |

## OpenUI

Use `DateRangePicker(label, defaultValue?, min?, max?, presets?, disabled?, invalid?)`. Dates are Gregorian ISO strings. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`). Use the React component when the host needs to handle changes.

The OpenUI definition draws the label above the control, inside and outside a form.

Motion recipe: Enter and exit on the calendar popup (`--ts-duration-enter`, `--ts-ease-enter` on entry; `--ts-duration-exit`, `--ts-ease-exit` on exit). Reduced motion replaces movement with a fade. Motion recipes adapt ideas from UI Stacks.
