# Suggestions

A row of follow-up prompt pills shown above a chat composer. Selecting a pill calls `onSelect` with the prompt text.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `items` | `readonly (string \| SuggestionItem)[]` | Suggestion strings or `{ id?, label, prompt?, disabled? }` objects. |
| `onSelect` | `(prompt: string, item: SuggestionItem) => void` | Called when a suggestion pill is pressed. `prompt` defaults to `item.label`. |
| `disabled` | `boolean` | Disables all suggestion pills. |
| `locale` | `"en" \| "ar"` | Controls the default group label (`Suggestions` / `اقتراحات`). Defaults to `"en"`. |
| `label` | `string` | Custom accessible name for the group. |

## Keyboard and motion

Each pill is a UI SDK `Button` reachable with Tab and activated with Enter or Space. Pills use the D36 press recipe (`--ts-duration-press`, `--ts-ease-pop`); reduced motion keeps color feedback without scaling.

```tsx
import { Suggestions } from "@tensquads/ui/react";

<Suggestions
  items={["Draft the carrier claim", "List affected orders", "Lower the auto-refund cap"]}
  onSelect={(prompt) => console.log(prompt)}
/>
```

## OpenUI

Use `Suggestions(items, label?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`). Selecting a pill sends the prompt as a chat action turn (D23). Pills disable while streaming or locked.

## Credits

Takes the follow-up suggestion pills idea from UI Stacks (MIT), rebuilt on UI SDK `Button` and Agent-UI tokens.
