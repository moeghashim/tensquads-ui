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

With `onNoteSubmit` set, the note field also opens for an initial `value="down"` or `defaultValue="down"`. Changing the effective rating clears the draft and submission status. With a controlled rating, the host must update `value`; a change request alone preserves the current draft. Adding or removing `onNoteSubmit` also resets the note state.

Submitting passes the trimmed note, which may be empty. While the callback is pending, the note input and submit button are disabled. Cancel and the rating buttons remain available unless `disabled` is set. Cancel clears and closes the note field without changing the rating. Canceling or changing the rating prevents an earlier submission from updating the current note state; it does not cancel the host request.

A successful note submission closes the field and shows the saved status. A thrown error or rejected promise keeps the draft available for retry. The component shows no error message; the host callback owns error reporting. Without `onNoteSubmit`, either selected rating shows the saved status immediately. With it, `up` shows that status immediately, and `down` waits for a successful note submission.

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
