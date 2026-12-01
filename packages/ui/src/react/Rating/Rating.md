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

The OpenUI definition accepts `Rating(label, value, max, readOnly, disabled, name)`. Inside a Form it submits the selected score by name. Streaming renderers disable interaction.

Credits: Motion and composition ideas inspired by UI Stacks (MIT), rebuilt with UI SDK and Agent-UI tokens.
