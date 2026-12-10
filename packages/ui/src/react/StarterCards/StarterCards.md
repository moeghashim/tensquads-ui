# StarterCards

A two-column grid of starting prompt cards for an empty chat. Stacks to one column on narrow viewports.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `items` | `readonly StarterCardItem[]` | Cards with `title`, optional `description`, `prompt`, `icon` (`"bar-chart" \| "inbox" \| "shield" \| "file-text" \| "code" \| "clock"` or a React node), `id`, and `disabled`. |
| `onSelect` | `(prompt: string, item: StarterCardItem) => void` | Called when a card is pressed. `prompt` defaults to `item.title`. |
| `disabled` | `boolean` | Disables all starter cards. |
| `locale` | `"en" \| "ar"` | Controls the default group label (`Starter prompts` / `بطاقات البداية`). Defaults to `"en"`. |
| `label` | `string` | Custom accessible name for the group. |

## Keyboard and motion

Each card is a UI SDK `Button` reachable with Tab and activated with Enter or Space. Cards use the D36 press recipe (`--ts-duration-press`, `--ts-ease-pop`); reduced motion keeps color feedback without scaling.

```tsx
import { StarterCards } from "@tensquads/ui/react";

<StarterCards
  items={[
    {
      icon: "bar-chart",
      title: "Review this week's revenue",
      description: "Compare daily SAR totals and refund rate against last week.",
    },
    {
      icon: "inbox",
      title: "Triage pending approvals",
      description: "Inspect refunds and payouts waiting on your decision.",
    },
  ]}
  onSelect={(prompt) => console.log(prompt)}
/>
```

## OpenUI

Use `StarterCards(items, label?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`). Selecting a card sends the prompt as a chat action turn (D23). Cards disable while streaming or locked.

## Credits

Takes the empty-chat starter cards idea from UI Stacks (MIT), rebuilt on UI SDK `Button` and Agent-UI tokens.
