# RollingNumber

A tabular number that rolls changed digits vertically when its value updates, formatted for English or Arabic.

```tsx
import { RollingNumber } from "@tensquads/ui/react";

export function TodaysRevenue() {
	return (
		<RollingNumber
			value={14820.5}
			locale="en"
			format={{ style: "currency", currency: "SAR" }}
			label="Today's revenue"
		/>
	);
}
```

`RollingNumber` makes the internal D36 rolling-digits primitive public with a stable React API. Only digits that change roll vertically, staggered from the last digit. Screen readers announce the full formatted value once through a polite live region.

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `number` | Yes | — | Number to format and show. |
| `locale` | `"en" \| "ar"` | No | `"en"` | `en-US` or Arabic-Indic (`ar-EG-u-nu-arab`) formatting. |
| `format` | `Intl.NumberFormatOptions` | No | — | Formatting options such as currency, percent or fraction digits. |
| `label` | `string` | No | — | Screen-reader context read before the value. |

Native `span` props (except `children`) are also forwarded.

## Motion

Changed digits travel vertically through a clipped `1lh` reel using `--ts-ease-move` and `--ts-stagger`. Reduced motion replaces the reel travel with a fade over `--ts-duration-basic`.

## OpenUI

Use `RollingNumber(value, style?, currency?, maximumFractionDigits?, minimumFractionDigits?, label?)`. The OpenUI definition accepts `value`, `style` (`"decimal" | "currency" | "percent"`), optional `currency` (defaults to `"SAR"` when `style` is `"currency"`), optional `maximumFractionDigits` and `minimumFractionDigits`, and optional `label`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`).

Currency codes must contain three ASCII letters. Fraction-digit bounds must be integers from 0 to 20. When both bounds are supplied, the minimum must not exceed the maximum. Invalid formatting props render no number, including during streaming.

## Credits

Takes the rolling number counter idea from UI Stacks (MIT), built on the internal D36 `RollingDigits` motion primitive and Agent-UI tokens.
