# Toast

Import `ToastRegion`, `Toast`, `ToastTitle`, `ToastDescription`, `ToastAction`, `ToastClose`, `toast`, and `createToaster` from `@tensquads/ui/react`. Toast wraps UI SDK's Toast parts (`@ui-sdk/react/toast`) to display short notices with an optional action, timed dismissal, swipe-to-dismiss, and screen-reader announcements.

Toast has no OpenUI definition. Notices are triggered imperatively with timeouts and client callbacks rather than streamed as static UI.

```tsx
import { Button, Toast, ToastClose, ToastDescription, ToastRegion, ToastTitle, toast } from "@tensquads/ui/react";

export function SavePriceList() {
	return (
		<>
			<Button onClick={() => toast.success("Price list saved", { description: "42 products updated." })}>
				Save price list
			</Button>
			<ToastRegion>
				{() => (
					<Toast>
						<ToastTitle />
						<ToastDescription />
						<ToastClose>Dismiss</ToastClose>
					</Toast>
				)}
			</ToastRegion>
		</>
	);
}
```

Mount `<ToastRegion />` once near the app root to display notices from the exported `toast` queue. For an isolated queue, create it once with `useState(() => createToaster())` and pass it as `<ToastRegion toaster={toaster} />`. Call the queue from event handlers. Custom `children` replace the default notice renderer.

Pass `cancel: { label, onCancel }` in the notice options to show a cancel button. It runs `onCancel` through `ToastClose.action` before closing, and waits for a returned promise. The generic dismiss button closes without running `onCancel`.

Set `duration` in milliseconds in `toast(title, { duration })` or `createToaster({ duration })`. The default is 5000 ms. Use `Infinity` to keep a notice until dismissed. Loading notices stay until updated or dismissed.

Press `F6` (or the region's `shortcut`) to move focus to the newest toast and back. Press `Escape` on a focused toast to dismiss it. Set `dismissible: false` to hide the generic dismiss button and disable Escape and swipe dismissal; an explicit cancel button remains available. Timers pause while the pointer or focus is inside the region, while the page is hidden, or while its window is inactive. Errors are announced assertively; other notices are announced politely. Set a notice's `priority` to override this.

## Props

Every part also forwards the other UI SDK and native HTML props of its element, including `render` and `className`.

### ToastRegion

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `toaster` | `Toaster<any>` | No | — | Queue the region shows; default is the exported `toast` queue. |
| `side` | `"top" \| "bottom"` | No | — | Block side of the screen. |
| `align` | `"start" \| "center" \| "end"` | No | — | Inline alignment. |
| `maxVisible` | `number` | No | — | Notices shown at once. |
| `expanded` | `boolean` | No | — | Keeps the stack spread out. |
| `shortcut` | `string \| null` | No | — | Key that moves focus to the newest notice; default is F6. |
| `pauseOnHover` | `boolean` | No | — | Pauses timers under the pointer. |
| `pauseOnWindowBlur` | `boolean` | No | — | Pauses timers while the window is inactive. |
| `pendingAnnouncement` | `string` | No | — | Screen-reader text while an action runs. |
| `container` | `PopupContainer` | No | — | Element that receives the region. |
| `locale` | `"ar" \| "en"` | No | `"en"` | Language of the built-in labels. |
| `closeLabel` | `string` | No | — | Accessible name of the dismiss button. |

### ToastAction

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `onAction` | `(event: Event \| undefined, details: ActionDetails) => unknown` | No | — | Runs the notice action; a returned promise sets `data-pending`. |
| `dismiss` | `boolean` | No | — | Closes the notice after the action. |

### ToastClose

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `action` | `(event: Event \| undefined, details: ActionDetails) => unknown` | No | — | Runs before the notice closes. |
| `aria-label` | `string` | No | — | Accessible name of an icon-only button. |

`Toast`, `ToastTitle` and `ToastDescription` have no own props.

### toast and createToaster

`toast(title, options)` adds a notice and returns its id. `toast.success`, `toast.info`, `toast.warning`, `toast.error`, `toast.loading`, `toast.promise`, `toast.update` and `toast.dismiss` also exist. `createToaster(options?)` returns a separate queue for one region.

### ToastOptions

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | No | Reuses a showing notice with this id. |
| `title` | `string` | No | Main message. |
| `description` | `string` | No | Detail under the title. |
| `type` | `"default" \| "success" \| "error" \| "info" \| "warning" \| "loading"` | No | Kind of notice; styles and announcement. |
| `duration` | `number` | No | Time in milliseconds; `Infinity` keeps the notice. |
| `priority` | `"polite" \| "assertive"` | No | Announcement priority. |
| `action` | `{ label: string; onAction?: (event: Event \| undefined, details: ActionDetails) => unknown; href?: string; dismiss?: boolean }` | No | Action button or link. |
| `cancel` | `{ label: string; onCancel?: (event: Event \| undefined, details: ActionDetails) => void }` | No | Cancel button. |
| `dismissible` | `boolean` | No | `false` removes the dismiss button, Escape and swipe. |
| `data` | `unknown` | No | Host data kept with the notice. |
| `onDismiss` | `(details: ToastDismissDetails) => void` | No | Called when the notice closes. |

## Motion

Notices stack by depth and spread out on hover or focus. The deck uses `--ts-spring-smooth` for changes in scale and position. Swipe a dismissible notice toward inline end. Release speed and distance determine whether it springs back or leaves. Reduced motion keeps opacity transitions and skips spring travel.
