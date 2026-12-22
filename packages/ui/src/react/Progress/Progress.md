# Progress

Import `Progress`, `ProgressLabel`, `ProgressValue`, `ProgressTrack`, `ProgressIndicator`, and their prop types from `@tensquads/ui/react`. Progress wraps UI SDK's Progress parts (`@ui-sdk/react/progress`) to display determinate or indeterminate task progress.

```tsx
import { Progress } from "@tensquads/ui/react";

export function UploadProgress() {
	return <Progress label="Uploading catalog" value={64} />;
}
```

Pass `ProgressLabel`, `ProgressValue`, `ProgressTrack`, and `ProgressIndicator` as children for full UI SDK composition.

Determinate fills transition along the inline axis with `--ts-duration-enter` and `--ts-ease-move`. Indeterminate bars sweep smoothly along the inline axis and mirror in RTL. Under `prefers-reduced-motion`, transitions and the sweep stop, leaving a static bar with the accessible value.

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `number \| null` | No | — | Progress between `min` and `max`. Omit or pass `null` for an indeterminate bar. |
| `min` | `number` | No | `0` | Lower bound. |
| `max` | `number` | No | `100` | Upper bound. |
| `tone` | `"default" \| "success" \| "danger"` | No | `"default"` | Fill colour (`"default" \| "success" \| "danger"`). |
| `label` | `ReactNode` | No | — | Label rendered with `ProgressLabel` and `ProgressValue` when there are no `children`. |
| `showValue` | `boolean` | No | `true` | Shows the formatted value beside `label` when determinate. |
| `locale` | `string` | No | — | Formats the value. `"ar"` uses Arabic-Indic digits (`ar-EG-u-nu-arab`). |
| `format` | `Intl.NumberFormatOptions` | No | — | Customizes the shown value. |
| `getValueLabel` | `(value: number \| null, details: GaugeLabelDetails<number \| null>) => string` | No | — | Text that screen readers announce. |

`Progress` also forwards native `div` props. Pass `ProgressLabel`, `ProgressValue`, `ProgressTrack` and `ProgressIndicator` as children for full composition; they forward their UI SDK part props.

## OpenUI

Use `Progress(label, value?, min?, max?, tone?)`. Pass `null` for `value` to render an indeterminate progress bar. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`).

Credits: Determinate and indeterminate progress bar motion inspired by UI Stacks (MIT).
