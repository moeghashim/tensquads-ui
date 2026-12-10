# Dialog

Import `Dialog`, its parts, and the matching prop types from `@tensquads/ui/react`. Dialog wraps UI SDK's `@ui-sdk/react/dialog` parts: `Dialog`, `DialogTrigger`, `DialogBackdrop`, `DialogContent`, `DialogTitle`, `DialogDescription`, and `DialogClose`. Each part keeps its UI SDK `data-slot`, `render` prop, open-state API, and forwarded props. The wrapper adds Agent-UI classes only.

Use all required parts and include a `DialogTitle` in every dialog. Use a visible trigger label. Dialog is modal by default. UI SDK manages focus, Tab containment, Escape and backdrop dismissal, scroll lock, and focus return. Use the root's `open` and `onOpenChange` props for controlled state, or `defaultOpen` for an initially open dialog. `DialogContent` supports `initialFocus`, `finalFocus`, and `keepMounted`.

For a hand-built financial or destructive action, set `data-agent-confirm` on its `DialogClose` to a sentence naming the effect and target. The React parts forward this marker; they do not infer it from button styling.

Use `Dialog(triggerLabel, title, description, body, cancelLabel, actionLabel, destructive?)`. The OpenUI definition accepts serializable `triggerLabel`, `title`, `description`, `body`, `cancelLabel`, `actionLabel`, and `destructive` props. When `destructive` is `true`, the primary action button carries `data-agent-confirm` using `title` so the UI SDK agent bridge requires a person's confirmation. Both actions dismiss the dialog. The OpenUI view loads its Dialog parts after mounting in the browser. It renders no server content or loading placeholder.

The content uses `panel`, `panel-border`, `radius-2xl`, `shadow-overlay`, and panel title and description typography tokens. Layout uses logical properties and constrains the content to the viewport.

Motion recipe: Enter and exit on `DialogBackdrop` and `DialogContent` (`--ts-duration-enter`, `--ts-ease-enter` on entry; `--ts-duration-exit`, `--ts-ease-exit` on exit). Reduced motion replaces scale with a fade. Motion recipes adapt ideas from UI Stacks.
