# Feedback

Thumbs-up and thumbs-down rating buttons for an agent reply, with an optional built-in note field shown only when `onNoteSubmit` is set.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `value` | `"up" \| "down" \| null` | Controlled rating value. |
| `defaultValue` | `"up" \| "down" \| null` | Initial rating when uncontrolled. Defaults to `null`. |
| `onValueChange` | `(value: FeedbackValue) => void` | Called when the rating changes. Pressing the active button clears it to `null`. |
| `onNoteSubmit` | `(note: string) => void \| Promise<void>` | Opt-in note callback. When provided, selecting `down` opens the built-in note field. |
| `disabled` | `boolean` | Disables the rating buttons and note form. |
| `locale` | `"en" \| "ar"` | Controls default accessible names and note form copy. Defaults to `"en"`. |
| `labels` | `FeedbackLabels` | Overrides default copy for `group`, `helpful`, `notHelpful`, `notePrompt`, `notePlaceholder`, `submit`, `cancel`, and `saved`. |

## Keyboard and motion

Built on UI SDK `ToggleGroup` and `Toggle`. Use Left and Right arrow keys to move focus between buttons; press Enter or Space to toggle. Buttons use the D36 press recipe (`--ts-duration-press`) and icon swap recipe (scale 0.5 to 1 with fade); reduced motion fades without scaling.

```tsx
import { Feedback } from "@tensquads/ui/react";

<Feedback
  onValueChange={(rating) => console.log(rating)}
  onNoteSubmit={(note) => console.log(note)}
/>
```

## OpenUI

Feedback is without an OpenUI definition because rating controls belong to reply chrome with host telemetry callbacks, not streamed agent content.

## Credits

Takes the reply feedback and opt-in note drawer idea from UI Stacks (MIT), rebuilt on UI SDK `ToggleGroup` and Agent-UI tokens.
