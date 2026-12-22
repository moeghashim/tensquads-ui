# Dialog

Import `Dialog`, its parts, and the matching prop types from `@tensquads/ui/react`. Dialog wraps UI SDK's `@ui-sdk/react/dialog` parts: `Dialog`, `DialogTrigger`, `DialogBackdrop`, `DialogContent`, `DialogTitle`, `DialogDescription`, and `DialogClose`. Each part keeps its UI SDK `data-slot`, `render` prop, open-state API, and forwarded props. The wrapper adds Agent-UI classes only.

Use all required parts and include a `DialogTitle` in every dialog. Use a visible trigger label. Dialog is modal by default. UI SDK manages focus, Tab containment, Escape and backdrop dismissal, scroll lock, and focus return. Use the root's `open` and `onOpenChange` props for controlled state, or `defaultOpen` for an initially open dialog. `DialogContent` supports `initialFocus`, `finalFocus`, and `keepMounted`.

For a hand-built financial or destructive action, set `data-agent-confirm` on its `DialogClose` to a sentence naming the effect and target. The React parts forward this marker; they do not infer it from button styling.

Use `Dialog(triggerLabel, title, description, body, cancelLabel, actionLabel, destructive?)`. The OpenUI definition accepts serializable `triggerLabel`, `title`, `description`, `body`, `cancelLabel`, `actionLabel`, and `destructive` props. When `destructive` is `true`, the primary action button carries `data-agent-confirm` using `title` so the UI SDK agent bridge requires a person's confirmation. Both actions dismiss the dialog. The OpenUI view loads its Dialog parts after mounting in the browser. It renders no server content or loading placeholder.

The content uses `panel`, `panel-border`, `radius-2xl`, `shadow-overlay`, and panel title and description typography tokens. Layout uses logical properties and constrains the content to the viewport.

Motion recipe: Enter and exit on `DialogBackdrop` and `DialogContent` (`--ts-duration-enter`, `--ts-ease-enter` on entry; `--ts-duration-exit`, `--ts-ease-exit` on exit). Reduced motion replaces scale with a fade. Motion recipes adapt ideas from UI Stacks.

```tsx
import {
	Button,
	Dialog,
	DialogBackdrop,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogTitle,
	DialogTrigger,
} from "@tensquads/ui/react";

export function ArchiveDialog() {
	return (
		<Dialog>
			<DialogTrigger render={<Button variant="outline" />}>Archive order</DialogTrigger>
			<DialogBackdrop />
			<DialogContent>
				<DialogTitle>Archive order #1044?</DialogTitle>
				<DialogDescription>The order leaves the active list.</DialogDescription>
				<DialogClose render={<Button variant="soft" />}>Keep order</DialogClose>
				<DialogClose render={<Button />}>Archive</DialogClose>
			</DialogContent>
		</Dialog>
	);
}
```

## Props

### Dialog

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `open` | `boolean` | No | — | Open state (controlled). |
| `defaultOpen` | `boolean` | No | `false` | Open state at first render. |
| `onOpenChange` | `(open: boolean, details: DialogOpenChangeDetails<DialogOpenChangeReason>) => void` | No | — | Called when the dialog opens or closes. |

### DialogClose

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `data-agent-confirm` | `string` | No | — | Sentence that names the effect. The agent bridge then needs a person's confirmation. |

The other parts need no props. Other props of each part (`className`, `style`, `render`, `children` and native HTML props) are forwarded to UI SDK and the DOM element.
