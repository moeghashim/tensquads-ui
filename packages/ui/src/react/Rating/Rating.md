# Rating

Import `Rating` and `RatingItem` from `@tensquads/ui/react`. They wrap `@ui-sdk/react/rating` and preserve all UI SDK part names, slots, `render` props, `value` and `onValueChange(value, details)` shape, and forwarded props.

Stars use neutral Agent-UI ink tokens (`--ts-text-emphasis` when filled and `--ts-border-strong` when empty), with no yellow colour. Set `readOnly` to display a score such as an average, and pass `getValueLabel` so screen readers hear the full score. Arrow keys move between star values, Space selects or clears when `deselectable` is set, and Tab moves into and out of the group in one stop.

```tsx
import { Rating, RatingItem } from "@tensquads/ui/react";

<Rating aria-label="Delivery experience" defaultValue={4}>
  <RatingItem />
</Rating>;
```

## Motion

Pressing a star scales it to `0.97` with `--ts-duration-press` and `--ts-ease-pop`. Reduced motion replaces scale with a fade.

## OpenUI

The OpenUI definition accepts `Rating(label, value?, max?, readOnly?, disabled?, name?)`. `max` is an integer from 1–10 and defaults to 5. Omitted or null `value` leaves the score unset. A supplied score must be between 0 and `max`; interactive scores must be whole numbers. Set `readOnly=true` for fractional scores. Invalid props render no control and register no form default. Accessible score labels read `OpenUILocaleContext` (defaulting to `"en"`). See [Form](../Form/Form.md) for field names, submitted value types, streaming, and locking.

Credits: Motion and composition ideas inspired by UI Stacks (MIT), rebuilt with UI SDK and Agent-UI tokens.
