# AlertDialog

Import `AlertDialog`, its parts, `createAlertDialogController`, `createConfirm`, `confirm`, and the matching prop types from `@tensquads/ui/react`. AlertDialog wraps UI SDK's `@ui-sdk/react/alert-dialog` parts: `AlertDialog`, `AlertDialogTrigger`, `AlertDialogBackdrop`, `AlertDialogContent`, `AlertDialogTitle`, `AlertDialogDescription`, `AlertDialogClose`, and `AlertDialogShortcut`. Each part keeps its UI SDK `data-slot`, `render` prop, open-state API, and forwarded props.

Use AlertDialog when a person must confirm an action before it continues, such as a refund or delete. Always place the safe cancel `AlertDialogClose` first so initial focus lands on the safe action. Place the confirming `AlertDialogClose` second with `value="confirm"`. For money or destructive actions, add `data-agent-confirm` with a sentence naming the effect so UI SDK's agent bridge requires person confirmation (PLAN.md D31). AlertDialog is always modal, traps Tab inside, ignores outside clicks, and returns focus to the trigger on Escape or close.

```tsx
import { AlertDialog, AlertDialogBackdrop, AlertDialogClose, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger, Button } from "@tensquads/ui/react";

export function RefundConfirmation() {
	return (
		<AlertDialog>
			<AlertDialogTrigger render={<Button variant="danger" />}>Refund order</AlertDialogTrigger>
			<AlertDialogBackdrop />
			<AlertDialogContent>
				<AlertDialogTitle>Refund order #1044?</AlertDialogTitle>
				<AlertDialogDescription>This returns the full amount to the customer card. This action cannot be undone.</AlertDialogDescription>
				<div data-slot="alert-dialog-actions">
					<AlertDialogClose render={<Button variant="soft" />}>Keep order</AlertDialogClose>
					<AlertDialogClose value="confirm" data-agent-confirm="Refund order #1044 to the customer card" render={<Button variant="danger" />}>
						Refund order
					</AlertDialogClose>
				</div>
			</AlertDialogContent>
		</AlertDialog>
	);
}
```

The example shows the confirmation interface only. The host must connect the confirming action to its own refund or delete handler. Closing the dialog does not perform that action.

Use `AlertDialog(triggerLabel, title, description, cancelLabel, confirmLabel, destructive?, agentConfirm?)`. The OpenUI definition requires serializable `triggerLabel`, `title`, `description`, `cancelLabel`, and `confirmLabel` props. `destructive` defaults to `true`; the confirm button then carries `data-agent-confirm` using `agentConfirm` or, when omitted, `title`. An explicit `agentConfirm` also applies when `destructive` is `false`. The streamed view only opens and closes the dialog; it does not emit an OpenUI action or execute a refund or delete. Use React composition to connect host actions. The OpenUI view loads its AlertDialog parts after mounting in the browser and renders no server content.

The panel uses `panel`, `panel-border`, `radius-2xl`, `shadow-overlay`, and panel title typography tokens. The backdrop fades over `--ts-duration-exit` and `--ts-ease-exit`. The panel scales from `0.98` to `1` and fades via `data-starting-style` and `data-ending-style` over `--ts-duration-enter` and `--ts-ease-enter` on entry and `--ts-duration-exit` and `--ts-ease-exit` on exit. Reduced motion replaces scaling with a fade.

Credits: motion recipe ideas from UI Stacks (MIT), rebuilt with Agent-UI tokens and UI SDK.

## Props

### AlertDialog

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `open` | `boolean` | No | — | Open state (controlled). |
| `defaultOpen` | `boolean` | No | `false` | Open state at first render. |
| `onOpenChange` | `(open: boolean, details: DialogOpenChangeDetails<AlertDialogOpenChangeReason>) => void` | No | — | Called when the dialog opens or closes. |

### AlertDialogClose

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `string` | No | — | Result of the close. Use `confirm` for the confirming button. |
| `data-agent-confirm` | `string` | No | — | Sentence that names the effect. The agent bridge then needs a person's confirmation. |

The other parts need no props. Other props of each part (`className`, `style`, `render`, `children` and native HTML props) are forwarded to UI SDK and the DOM element. `AlertDialogContent` also accepts UI SDK `initialFocus`, `finalFocus` and `keepMounted`.
