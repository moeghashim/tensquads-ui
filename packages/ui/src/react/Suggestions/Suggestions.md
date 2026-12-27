# Suggestions

A row of follow-up prompt pills shown above a chat composer. Selecting a pill calls `onSelect` with the prompt text. For automatic spacing, put `Suggestions` immediately before `ChatComposer` with both as direct children of [Chat](../Chat/Chat.md#a-full-height-page).

```tsx
import { Suggestions } from "@tensquads/ui/react";

export function ClaimFollowUps() {
	return (
		<Suggestions
			items={["Draft the carrier claim", "List affected orders", "Lower the auto-refund cap"]}
			onSelect={(prompt) => console.log(prompt)}
		/>
	);
}
```

## Props

`Suggestions` also forwards native `<div>` attributes and `className`.

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `items` | `readonly (string \| SuggestionItem)[]` | Yes | — | Prompts shown as pills. |
| `onSelect` | `(prompt: string, item: SuggestionItem) => void` | No | — | Called when a pill is pressed. `prompt` defaults to `item.label`. |
| `disabled` | `boolean` | No | `false` | Disables all pills. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Default group name (`Suggestions` or `اقتراحات`). |
| `label` | `string` | No | — | Accessible name of the group. |

### SuggestionItem

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | No | Stable id of the pill. |
| `label` | `string` | Yes | Text on the pill. |
| `prompt` | `string` | No | Text sent to `onSelect`; defaults to `label`. |
| `disabled` | `boolean` | No | Disables this pill. |

## Keyboard and motion

Each pill is a UI SDK `Button` reachable with Tab and activated with Enter or Space. Pills use the D36 press recipe (`--ts-duration-press`, `--ts-ease-pop`); reduced motion keeps color feedback without scaling.

## OpenUI

Use `Suggestions(items, label?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`). Selecting a pill sends the prompt as a chat action turn (D23). Pills disable while streaming or locked.

Inside a `ChatReply` OpenUI block, suggestions start at the start edge of the reply.

## Credits

Takes the follow-up suggestion pills idea from UI Stacks (MIT), rebuilt on UI SDK `Button` and Agent-UI tokens.
