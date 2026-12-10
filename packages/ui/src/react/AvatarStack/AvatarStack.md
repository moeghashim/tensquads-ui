# AvatarStack

Import `AvatarStack`, `AvatarStackProps`, and `AvatarStackItem` from `@tensquads/ui/react`. AvatarStack builds an overlapping row of `Avatar` components with a presence dot on every avatar and an optional overflow counter.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `items` | `readonly AvatarStackItem[]` | List of members keyed by `id`. Each `AvatarStackItem` has `{ id: string; alt?: string; src?: string; initials?: string; squadmate?: AgentSlug; state?: AgentState; presence?: "online" \| "away" \| "offline"; presenceLabel?: string }`. Each item renders an `Avatar` and defaults its `presence` to `"online"` so presence stays visible at a glance. |
| `max` | `number` | Caps the number of rendered `items` and folds the remainder into the overflow badge. |
| `overflow` | `number` | Adds an explicit overflow count to the trailing badge. |
| `size` | `"sm" \| "md" \| "lg"` | Applies a consistent diameter to every avatar and the overflow badge. Defaults to `"md"`. |
| `locale` | `"en" \| "ar"` | Formats the overflow count and localizes squadmates and presence labels. Defaults to `"en"`. |

Each avatar and overflow badge draws a 2 px border in `--ts-avatar-stack-ring` (defaults to `var(--ts-panel)`). Set `--ts-avatar-stack-ring` on a host container to match the surface behind the stack so overlapping rings blend into the background (for example, Team board sets `--ts-avatar-stack-ring: var(--ts-canvas)` on `.template-board__presence` in `templates/team-board/team-board.css`).

On hover or focus within the stack, avatars spread along the inline axis using `--ts-duration-basic` and `--ts-ease-move`, mirroring in RTL. Under `prefers-reduced-motion`, the stack stays still.

## OpenUI

Use `AvatarStack(label?, items, max?, overflow?, size?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`).

Credits: Avatar stack pattern inspired by UI Stacks (MIT).
