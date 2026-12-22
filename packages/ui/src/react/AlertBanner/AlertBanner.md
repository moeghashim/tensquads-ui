# AlertBanner

Import `AlertBanner` and its prop types from `@tensquads/ui/react`. AlertBanner displays an inline status or warning notice with a title, optional description, optional action, and optional dismiss control.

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

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tone` | `"info" \| "success" \| "warning" \| "danger"` | No | `"info"` | Surface colour, icon and default role (`alert` for `danger`, else `status`). |
| `title` | `ReactNode` | Yes | — | Heading of the notice. |
| `description` | `ReactNode` | No | — | Supporting copy under the title. |
| `action` | `ReactNode` | No | — | Action control, such as a soft small `Button`. |
| `dismissible` | `boolean` | No | `false` | Shows a dismiss button at the inline end. |
| `dismissLabel` | `string` | No | — | Accessible name of the dismiss button. Defaults to `Dismiss` or `إغلاق`. |
| `onDismiss` | `() => void` | No | — | Uncontrolled: called after the exit animation. Controlled: requests dismissal; the host must set `open` to `false`. |
| `open` | `boolean` | No | — | Controls visibility. |
| `defaultOpen` | `boolean` | No | `true` | Initial visibility without `open`. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Language of the default dismiss label. |
| `icon` | `ReactNode` | No | — | Replaces the default tone icon. |

Other `<div>` props, such as `role` and `className`, are forwarded.

## OpenUI

Use `AlertBanner(tone?, title, description?, actionLabel?, dismissible?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`).

The action emits `{ type: "AlertBannerAction", params: { label } }`. Dismiss emits `{ type: "AlertBannerDismiss" }`. Action text is the button label or the localized dismiss label. Actions use the enclosing form name, or `"AlertBanner"` outside a form. The action is disabled and dismiss is unavailable while streaming. Pass `onAction` to `TensquadsRenderer` to receive these events. See [ChatReply](../ChatReply/ChatReply.md) for action handling and locking inside chat replies.

OpenUI dismissal keeps the banner visible while `onAction` is pending and ignores repeated dismiss presses until it settles. Returning or resolving to `false`, throwing, or rejecting keeps the banner open for another attempt. Any other return or resolved value accepts dismissal and hides the banner immediately. Without a handler, dismissal hides the banner immediately.

Both actions include current values from the enclosing form. See [Form](../Form/Form.md) for the form-state shape.
