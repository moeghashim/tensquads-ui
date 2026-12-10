# TimeInput

Import `TimeInput`, `TimeInputSegment`, and `createTimeInputController` from `@tensquads/ui/react`. They wrap `@ui-sdk/react/time-input` and preserve all UI SDK part names, slots, `render` props, `value` and `onValueChange(value, details)` shape, and forwarded props.

`TimeInput` matches `Input` height and soft fill, displays a leading clock icon, and keeps hour and minute digits left to right inside RTL layouts. Each segment is a keyboard-accessible spinbutton: ArrowUp and ArrowDown step the segment, ArrowLeft and ArrowRight move between segments, and values are stored as 24-hour strings such as `"17:30"`.

```tsx
import { Field, FieldLabel, TimeInput } from "@tensquads/ui/react";

<Field name="cutoff">
  <FieldLabel>Same-day dispatch cutoff</FieldLabel>
  <TimeInput defaultValue="17:30" hourCycle={12} />
</Field>;
```

## Motion

Active segment highlight and border transitions use `--ts-duration-basic` and `--ts-ease-basic`.

## OpenUI

The OpenUI definition accepts `TimeInput(label, value?, hourCycle?, granularity?, min?, max?, disabled?, readOnly?, name?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`). `value`, `min`, and `max` use 24-hour `HH:MM` or `HH:MM:SS` strings: hours must be `00`–`23`, and minutes and seconds must be `00`–`59`. `value` may also be `null` or omitted for an empty input. `hourCycle` accepts `12` or `24`, and `granularity` defaults to `"minute"`. Invalid props render no control and register no form default. See [Form](../Form/Form.md) for field names, submitted value types, streaming, and locking.

Credits: Motion and composition ideas inspired by UI Stacks (MIT), rebuilt with UI SDK and Agent-UI tokens.
