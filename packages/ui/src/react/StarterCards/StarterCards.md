# StarterCards

A two-column grid of starting prompt cards for an empty chat. Stacks to one column on narrow viewports.

```tsx
import { StarterCards } from "@tensquads/ui/react";

export function ChatStarters() {
	return (
		<StarterCards
			items={[
				{
					icon: "bar-chart",
					title: "Review this week's revenue",
					description: "Compare daily SAR totals and refund rate against last week.",
				},
				{ icon: "inbox", title: "Triage pending approvals", description: "Inspect refunds and payouts waiting on your decision." },
			]}
			onSelect={(prompt) => console.log(prompt)}
		/>
	);
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `items` | `readonly StarterCardItem[]` | Yes | — | Cards to show. |
| `onSelect` | `(prompt: string, item: StarterCardItem) => void` | No | — | Called on press; `prompt` defaults to `item.title`. |
| `disabled` | `boolean` | No | `false` | Disables all cards. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Default group name (`Starter prompts` / `بطاقات البداية`). |
| `label` | `string` | No | — | Accessible name of the group. |

Native `div` props (except `onSelect`) are also forwarded.

### StarterCardItem

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | Yes | Card title. |
| `id` | `string` | No | Card id. |
| `description` | `string` | No | Text under the title. |
| `prompt` | `string` | No | Prompt sent on select. |
| `icon` | `"bar-chart" \| "inbox" \| "shield" \| "file-text" \| "code" \| "clock" \| ReactNode` | No | `"bar-chart" \| "inbox" \| "shield" \| "file-text" \| "code" \| "clock"` or a node. |
| `disabled` | `boolean` | No | Disables the card. |

## Keyboard and motion

Each card is a UI SDK `Button` reachable with Tab and activated with Enter or Space. Cards use the D36 press recipe (`--ts-duration-press`, `--ts-ease-pop`); reduced motion keeps color feedback without scaling.

## OpenUI

Use `StarterCards(items, label?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`). Selecting a card sends the prompt as a chat action turn (D23). Cards disable while streaming or locked.

## Credits

Takes the empty-chat starter cards idea from UI Stacks (MIT), rebuilt on UI SDK `Button` and Agent-UI tokens.
