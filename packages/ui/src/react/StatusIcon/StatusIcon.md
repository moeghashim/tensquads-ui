# StatusIcon

A workflow status icon for `backlog`, `todo`, `in-progress`, `in-review`, `ready`, `done`, `canceled`, or `blocked`, with a localized screen-reader label and D36 icon swap motion.

```tsx
import { StatusIcon } from "@tensquads/ui/react";

export function TicketStatus() {
	return <StatusIcon status="in-progress" locale="en" showLabel />;
}
```

Colour signals state only, using Agent-UI status tokens (`--ts-warning-solid`, `--ts-discovery-solid`, `--ts-info-solid`, `--ts-success-solid`, `--ts-danger-solid`) and neutral greys for `backlog`, `todo`, and `canceled`. Pair the icon with a visible word or keep its default screen-reader label so state is never conveyed by colour alone.

## Props

`StatusIcon` also forwards native `<span>` attributes and `className`.

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `status` | `WorkflowStatus` | Yes | — | One of `"backlog"`, `"todo"`, `"in-progress"`, `"in-review"`, `"ready"`, `"done"`, `"canceled"` or `"blocked"`. |
| `size` | `number` | No | `16` | Icon width and height in pixels. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Language of the default status label. |
| `label` | `string` | No | — | Overrides the status text; pass `""` when an adjacent word names the status. |
| `showLabel` | `boolean` | No | `false` | Shows the status text beside the icon. |

## Motion

Changing `status` plays the D36 icon swap animation (scale `0.5` to `1` with fade over `--ts-duration-enter` and `--ts-ease-pop`) while keeping the icon slot size fixed. Reduced motion replaces scaling with a fade over `--ts-duration-basic`.

## OpenUI

Use `StatusIcon(status, size?, label?, showLabel?)`. The OpenUI definition accepts `status`, optional `size` (12–32, default 16), optional `label`, and `showLabel` (default `false`). The adapter reads `OpenUILocaleContext` (defaulting to `"en"`).

## Credits

Takes the workflow task status icon set idea from UI Stacks (MIT), rebuilt with custom SVG glyphs, D36 icon swap motion, and Agent-UI tokens.
