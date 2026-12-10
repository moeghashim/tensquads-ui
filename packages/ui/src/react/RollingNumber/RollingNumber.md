# RollingNumber

A tabular number that rolls changed digits vertically when its value updates, formatted for English or Arabic.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `value` | `number` | Numeric value to format and display. |
| `locale` | `"en" \| "ar"` | Selects English (`en-US`) or Arabic-Indic (`ar-EG-u-nu-arab`) formatting. Defaults to `"en"`. |
| `format` | `Intl.NumberFormatOptions` | Optional `Intl.NumberFormat` options such as currency, percent, or fraction digits. |
| `label` | `string` | Optional screen-reader context label read before the formatted value. |

`RollingNumber` makes the internal D36 rolling-digits primitive public with a stable React API. Only digits that change roll vertically, staggered from the last digit. Screen readers announce the full formatted value once through a polite live region.

## Motion

Changed digits travel vertically through a clipped `1lh` reel using `--ts-ease-move` and `--ts-stagger`. Reduced motion replaces the reel travel with a fade over `--ts-duration-basic`.

```tsx
import { RollingNumber } from "@tensquads/ui/react";

<RollingNumber
  value={14820.5}
  locale="en"
  format={{ style: "currency", currency: "SAR" }}
  label="Today's revenue"
/>
```

## OpenUI

Use `RollingNumber(value, style?, currency?, maximumFractionDigits?, minimumFractionDigits?, label?)`. The OpenUI definition accepts `value`, `style` (`"decimal" | "currency" | "percent"`), optional `currency` (defaults to `"SAR"` when `style` is `"currency"`), optional `maximumFractionDigits` and `minimumFractionDigits`, and optional `label`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`).

Currency codes must contain three ASCII letters. Fraction-digit bounds must be integers from 0 to 20. When both bounds are supplied, the minimum must not exceed the maximum. Invalid formatting props render no number, including during streaming.

## Credits

Takes the rolling number counter idea from UI Stacks (MIT), built on the internal D36 `RollingDigits` motion primitive and Agent-UI tokens.
