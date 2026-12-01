# Toast

Import `ToastRegion`, `Toast`, `ToastTitle`, `ToastDescription`, `ToastAction`, `ToastClose`, `toast`, and `createToaster` from `@tensquads/ui/react`. Toast wraps UI SDK's Toast parts (`@ui-sdk/react/toast`) to display short notices with an optional action, timed dismissal, swipe-to-dismiss, and screen-reader announcements.

Toast has no OpenUI definition. Notices are triggered imperatively with timeouts and client callbacks rather than streamed as static UI.

| Prop / Helper | Type | Behaviour |
| --- | --- | --- |
| `toast(title, options)` | `Toaster` | Enqueues a default notice and returns its ID. Use `toast.success`, `toast.info`, `toast.warning`, `toast.error`, `toast.loading`, `toast.promise`, `toast.update`, and `toast.dismiss`. |
| `createToaster(options)` | `(options?) => Toaster` | Creates an isolated toast queue for a region. |
| `ToastRegion` | `toaster`, `side`, `align`, `maxVisible`, `expanded`, `shortcut`, `locale`, `closeLabel` | Renders the top-layer toast stack. Without `children`, renders each notice with Agent-UI styling, status icon, action button, and close button. |
| `ToastAction` | `onAction`, `dismiss` | Runs the notice action. Supports async promises with `data-pending` and link actions via `href`. |
| `ToastClose` | `action`, `aria-label` | Dismisses the notice. |

Mount `<ToastRegion />` once near the app root to display notices from the exported `toast` queue. For an isolated queue, create it once with `useState(() => createToaster())` and pass it as `<ToastRegion toaster={toaster} />`. Call the queue from event handlers. Custom `children` replace the default notice renderer.

Pass `cancel: { label, onCancel }` in the notice options to show a cancel button. It runs `onCancel` through `ToastClose.action` before closing, and waits for a returned promise. The generic dismiss button closes without running `onCancel`.

Set `duration` in milliseconds in `toast(title, { duration })` or `createToaster({ duration })`. The default is 5000 ms. Use `Infinity` to keep a notice until dismissed. Loading notices stay until updated or dismissed.

Press `F6` (or the region's `shortcut`) to move focus to the newest toast and back. Press `Escape` on a focused toast to dismiss it. Set `dismissible: false` to hide the generic dismiss button and disable Escape and swipe dismissal; an explicit cancel button remains available. Timers pause while the pointer or focus is inside the region, while the page is hidden, or while its window is inactive. Errors are announced assertively; other notices are announced politely. Set a notice's `priority` to override this.

Toasts enter and exit through UI SDK `data-starting-style` and `data-ending-style` with `--ts-duration-enter` / `--ts-ease-enter` and `--ts-duration-exit` / `--ts-ease-exit-snappy`. Action and close controls use the D36 press scale (`0.97` with `--ts-duration-press`). Under `prefers-reduced-motion`, movement is replaced with a fade.
