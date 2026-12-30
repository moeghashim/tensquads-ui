# Rating

Import `Rating` and `RatingItem` from `@tensquads/ui/react`. They wrap `@ui-sdk/react/rating` and preserve all UI SDK part names, slots, `render` props, `value` and `onValueChange(value, details)` shape, and forwarded props.

Stars use neutral Agent-UI ink tokens (`--ts-text-emphasis` when filled and `--ts-border-strong` when empty), with no yellow colour. Set `readOnly` to display a score such as an average, and pass `getValueLabel` so screen readers hear the full score. Arrow keys move between star values, Space selects or clears when `deselectable` is set, and Tab moves into and out of the group in one stop.

Ratings with up to five stars stay on one line. With more than five stars, the stars sit closer together and wrap if needed. Read-only ratings with more than five stars use icon-sized stars so ten fit on a phone.

```tsx
import { Rating, RatingItem } from "@tensquads/ui/react";

export function DeliveryRating() {
	return (
		<Rating aria-label="Delivery experience" defaultValue={4}>
			<RatingItem />
		</Rating>
	);
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `number \| null` | No | — | Controlled score. |
| `defaultValue` | `number \| null` | No | — | Initial score when uncontrolled. |
| `onValueChange` | `(value: number \| null, details: ChangeDetails<RatingValueChangeReason>) => void` | No | — | Called when the score changes. |
| `max` | `number` | No | — | Number of stars. |
| `readOnly` | `boolean` | No | `false` | Shows a score such as an average. |
| `deselectable` | `boolean` | No | `false` | Lets a press on the chosen star clear the score. |
| `getValueLabel` | `(value: number, max: number) => string` | No | — | Full score that screen readers hear. |
| `disabled` | `boolean` | No | `false` | Disables the rating. |

The other UI SDK root props and native HTML props are also forwarded. Without `children`, `Rating` renders one `RatingItem` and `RatingItem` draws stars.

## Motion

Pressing a star scales it to `0.97` with `--ts-duration-press` and `--ts-ease-pop`. Reduced motion replaces scale with a fade.

## OpenUI

The OpenUI definition accepts `Rating(label, value?, max?, readOnly?, disabled?, name?)`. `max` is an integer from 1–10 and defaults to 5. Omitted or null `value` leaves the score unset. A supplied score must be between 0 and `max`; interactive scores must be whole numbers. Set `readOnly=true` for fractional scores. Invalid props render no control and register no form default. Accessible score labels read `OpenUILocaleContext` (defaulting to `"en"`). See [Form](../Form/Form.md) for field names, submitted value types, streaming, and locking.

Credits: Motion and composition ideas inspired by UI Stacks (MIT), rebuilt with UI SDK and Agent-UI tokens.
