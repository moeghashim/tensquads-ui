# Progress

Import `Progress`, `ProgressLabel`, `ProgressValue`, `ProgressTrack`, `ProgressIndicator`, and their prop types from `@tensquads/ui/react`. Progress wraps UI SDK's Progress parts (`@ui-sdk/react/progress`) to display determinate or indeterminate task progress.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `value` | `number \| null` | Current progress between `min` and `max`. Omit or pass `null` for an indeterminate bar. |
| `min`, `max` | `number` | Range bounds. Defaults to `0` and `100`. |
| `tone` | `"default" \| "success" \| "danger"` | Indicator fill colour. Defaults to `"default"`. |
| `label` | `ReactNode` | Shorthand visible label rendered with `ProgressLabel` and `ProgressValue` when `children` is omitted. |
| `showValue` | `boolean` | Shows the formatted value beside `label` when determinate. Defaults to `true`. |
| `locale` | `string` | Formats the percentage or value. `"ar"` uses Arabic-Indic digits (`ar-EG-u-nu-arab`). |
| `format`, `getValueLabel` | UI SDK props | Customizes formatted display and screen-reader announcements. |

Pass `ProgressLabel`, `ProgressValue`, `ProgressTrack`, and `ProgressIndicator` as children for full UI SDK composition.

Determinate fills transition along the inline axis with `--ts-duration-enter` and `--ts-ease-move`. Indeterminate bars sweep smoothly along the inline axis and mirror in RTL. Under `prefers-reduced-motion`, transitions and the sweep stop, leaving a static bar with the accessible value.

## OpenUI

Use `Progress(label, value?, min?, max?, tone?)`. Pass `null` for `value` to render an indeterminate progress bar. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`).

Credits: Determinate and indeterminate progress bar motion inspired by UI Stacks (MIT).
