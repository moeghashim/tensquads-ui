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

## OpenUI

Use `AlertBanner(tone, title, description, actionLabel, dismissible)`. The renderer supplies the locale.
