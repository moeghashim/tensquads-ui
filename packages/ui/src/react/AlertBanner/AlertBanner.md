# AlertBanner

Import `AlertBanner` and its prop types from `@tensquads/ui/react`. AlertBanner displays an inline status or warning notice with a title, optional description, optional action, and optional dismiss control.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `tone` | `"info" \| "success" \| "warning" \| "danger"` | Sets surface colour, icon, and default live-region role (`alert` for `danger`, `status` otherwise). Defaults to `"info"`. |
| `title` | `ReactNode` | Primary notice heading. |
| `description` | `ReactNode` | Optional supporting copy beneath the title. |
| `action` | `ReactNode` | Optional action control, such as a soft small `Button`. |
| `dismissible` | `boolean` | Shows a dismiss button at the inline end. Defaults to `false`. |
| `dismissLabel` | `string` | Accessible label for the dismiss button. Defaults to `"Dismiss"` in English or `"إغلاق"` in Arabic. |
| `onDismiss` | `() => void` | In uncontrolled mode, called after the exit animation finishes. In controlled mode, requests dismissal; the host must set `open` to `false`. |
| `open`, `defaultOpen` | `boolean` | `open` controls visibility. Without it, `defaultOpen` sets initial visibility and defaults to `true`. |
| `locale` | `"en" \| "ar"` | Sets the default dismiss button label. |
| `icon` | `ReactNode` | Replaces the default tone icon. |

```tsx
import { AlertBanner, Button } from "@tensquads/ui/react";

export function StockNotice() {
	return (
		<AlertBanner
			tone="warning"
			title="Low stock on stoneware mugs"
			description="Giza reports 6 units remaining at Riyadh North Hub."
			action={
				<Button variant="soft" size="sm">
					Restock
				</Button>
			}
			dismissible
		/>
	);
}
```

AlertBanner enters with a fade and block slide of `--ts-space-1` over `--ts-duration-enter` and `--ts-ease-enter`. Uncontrolled dismissal fades out over `--ts-duration-exit` before hiding the banner. Controlled visibility changes hide it immediately. Under `prefers-reduced-motion`, entry uses a fade and dismissal has no animation. Layout uses logical CSS properties and mirrors cleanly in RTL.

Visibility and dismissal use a `@ui-sdk/core` primitive rendered with `@ui-sdk/react/primitive` parts.

## OpenUI

Use `AlertBanner(tone?, title, description?, actionLabel?, dismissible?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`).

The action emits `{ type: "AlertBannerAction", params: { label } }`. Dismiss emits `{ type: "AlertBannerDismiss" }`. Action text is the button label or the localized dismiss label. Actions use the enclosing form name, or `"AlertBanner"` outside a form. The action is disabled and dismiss is unavailable while streaming. Pass `onAction` to `TensquadsRenderer` to receive these events. See [ChatReply](../ChatReply/ChatReply.md) for action handling and locking inside chat replies.

OpenUI dismissal keeps the banner visible while `onAction` is pending and ignores repeated dismiss presses until it settles. Returning or resolving to `false`, throwing, or rejecting keeps the banner open for another attempt. Any other return or resolved value accepts dismissal and hides the banner immediately. Without a handler, dismissal hides the banner immediately.

Both actions include current values from the enclosing form. See [Form](../Form/Form.md) for the form-state shape.
