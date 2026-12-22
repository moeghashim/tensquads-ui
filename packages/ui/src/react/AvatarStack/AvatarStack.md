# AvatarStack

Import `AvatarStack`, `AvatarStackProps`, and `AvatarStackItem` from `@tensquads/ui/react`. AvatarStack builds an overlapping row of `Avatar` components with a presence dot on every avatar and an optional overflow counter.

Each avatar and overflow badge draws a 2 px border in `--ts-avatar-stack-ring` (defaults to `var(--ts-panel)`). Set `--ts-avatar-stack-ring` on a host container to match the surface behind the stack so overlapping rings blend into the background (for example, Team board sets `--ts-avatar-stack-ring: var(--ts-canvas)` on `.template-board__presence` in `templates/team-board/team-board.css`).

On hover or focus within the stack, avatars spread along the inline axis using `--ts-duration-basic` and `--ts-ease-move`, mirroring in RTL. Under `prefers-reduced-motion`, the stack stays still.

```tsx
import { AvatarStack, type AvatarStackItem } from "@tensquads/ui/react";

const members: AvatarStackItem[] = [
	{ id: "manager", alt: "Store manager", initials: "SM" },
	{ id: "kyoto", squadmate: "kyoto", state: "running" },
	{ id: "pisa", squadmate: "pisa", presence: "away" },
];

export function OnlineTeam() {
	return <AvatarStack aria-label="People on this order" items={members} max={2} />;
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `items` | `readonly AvatarStackItem[]` | Yes | — | Members, keyed by `id`. |
| `max` | `number` | No | — | Number of shown items. The rest join the overflow badge. |
| `overflow` | `number` | No | `0` | Extra count for the overflow badge. |
| `size` | `"sm" \| "md" \| "lg"` | No | `"md"` | Diameter of every avatar and the badge. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Overflow number format, squadmate names and presence labels. |

Other `<div>` props are forwarded. `children` is not accepted.

### AvatarStackItem

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Unique key. |
| `alt` | `string` | No | Accessible name. |
| `src` | `string` | No | Photo URL. |
| `initials` | `string` | No | Initials fallback. |
| `squadmate` | `AgentSlug` | No | Squadmate to draw. |
| `state` | `AgentState` | No | Squadmate state. |
| `presence` | `"online" \| "away" \| "offline"` | No | Presence dot. Defaults to `online`. |
| `presenceLabel` | `string` | No | Overrides the presence label. |

`AgentSlug` (from `@tensquads/ui/schemas`) is one of `petra`, `pisa`, `kyoto`, `rio`, `zurich`, `giza`, `machu`, `angkor`, `delphi`, `sydney`, `greenwich`, `alexandria` or `venice`.

`AgentState` (from `@tensquads/ui/schemas`) is one of `blocked`, `checking`, `done`, `dropped`, `escalated`, `idle`, `planning`, `running`, `sentback` or `waiting`.

## OpenUI

Use `AvatarStack(label?, items, max?, overflow?, size?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`).

Credits: Avatar stack pattern inspired by UI Stacks (MIT).
