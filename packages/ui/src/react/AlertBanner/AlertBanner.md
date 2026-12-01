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
| `onDismiss` | `() => void` | Called when the banner is dismissed. |
| `open`, `defaultOpen` | `boolean` | Controls visibility; defaults to uncontrolled open. |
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

AlertBanner enters with a fade and 4px block slide over `--ts-duration-enter` and `--ts-ease-enter`, and fades out on dismiss over `--ts-duration-exit`. Under `prefers-reduced-motion`, movement is replaced with a fade. Layout uses logical CSS properties and mirrors cleanly in RTL.

Visibility and dismissal use a `@ui-sdk/core` primitive rendered with `@ui-sdk/react/primitive` parts.

## OpenUI

Use `AlertBanner(tone, title, description, actionLabel, dismissible)`. The renderer supplies the locale.

The action emits `{ type: "AlertBannerAction", params: { label } }`. Dismiss emits `{ type: "AlertBannerDismiss" }`. Action text is the button label or the localized dismiss label. Actions use the enclosing form name, or `"AlertBanner"` outside a form. The action is disabled and dismiss is unavailable while streaming. See [TensquadsRenderer](../../openui/TensquadsRenderer.md) for action handling.
