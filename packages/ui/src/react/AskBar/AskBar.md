# AskBar

Import `AskBar` and the type `AskBarProps` from `@tensquads/ui/react`. It is a chat box that floats at the bottom of a page, with the face of a squadmate in it. The owner types a question without leaving the page. The host opens the chat with the question.

```tsx
import { AskBar, Card, PageHeader } from "@tensquads/ui/react";

export function ReportPage({ openChat }: { openChat: (question: string) => void }) {
	return (
		<main>
			<PageHeader title="Places near your store" />
			<Card title="What to do">Stay open later on weekend nights.</Card>
			{/* Last in the content that scrolls. */}
			<AskBar placeholder="Ask Petra about this report" onSend={openChat} />
		</main>
	);
}
```

Put a floating `AskBar` last in the content that scrolls. It reserves space for the bar, the bottom inset and a gap above the bar.

`AskBar` is how an owner asks Petra on a page. A page with its own chat has no bar. [ChatLauncher](../ChatLauncher/ChatLauncher.md) stays in the package for apps that use it; our screens do not use it. Do not use both on one page.

Your app gives the question to its chat, which sends it one time. Do not put the question in the URL: keep it in `sessionStorage` and remove it after one read.

## Beside a side navigation

The floating bar centres in the window. To centre it in the content beside a side navigation, give its two insets a value in your stylesheet, outside any layer. The `app-shell` template does this:

```css
@media (min-width: 960px) {
	.template-shell__panel > .ts-ask-bar[data-floating] {
		inset-inline-start: calc(var(--ts-page-gutter) + var(--ts-side-nav-width) + 1px + var(--ts-space-4));
		inset-inline-end: calc(var(--ts-page-gutter) + var(--ts-space-4));
	}
}
```

The start inset is the room before the content: the page gutter, the navigation and its 1px divider. The end inset is the room after it. Use logical properties, so that right to left works.

The floating bar has `z-index: 20`. A dialog, drawer or menu without a higher `z-index` would open under it. Use `.template-shell:has(.ts-ask-bar[data-floating]) { isolation: isolate; }` to keep popups at the end of `<body>` above the bar. This leaves pages without a floating bar unchanged.

`AskBar` has no OpenUI definition. It is part of a page, not of a reply.

## Behavior

- It is built on [`ChatComposer`](../Chat/Chat.md#chatcomposer). Enter sends and Shift+Enter adds a line. Empty text does not send. After a send, the bar clears an uncontrolled draft. If you pass `value`, update it when `onValueChange("")` fires to clear the field.
- It has one row at first, also in the server HTML. It grows with the text up to the limit of the composer (200px). The face and Send stay beside the last row.
- Floating: it is centred, at most 32rem wide, and it respects the safe area. The reserved space grows with the bar.
- The floating bar checks for overlap when focus changes and when the window or bar resizes. It scrolls a covered control above the bar if the control matches `:focus-visible`. This includes keyboard focus and can include a text field clicked with a pointer.
- `floating={false}` puts the bar in the flow of the page. It reserves no extra space.
- While the field has focus, the edge is dark and there is no blue ring (PLAN.md D71). Send shows the focus ring for keyboard focus.
- The face is decoration. A screen reader does not hear it.
- `busy` blocks sending. The bar has no `onStop`, so Stop shows and is disabled.
- The bar does not print.

Motion recipes: Enter and exit (`--ts-duration-enter`, `--ts-ease-enter` on entry; `--ts-duration-exit`, `--ts-ease-exit` on exit). Set `data-ending-style` on the bar to play the exit before you remove it. Reduced motion replaces movement with a fade. Motion recipes adapt ideas from UI Stacks.

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `onSend` | `(question: string) => void` | Yes | — | Receives the trimmed question. |
| `placeholder` | `string` | No | — | Defaults to `Ask Petra` or `اسأل بترا`, with the name of `squadmate`. |
| `label` | `string` | No | — | Accessible name of the field. Defaults to the localized question even when you customize `placeholder`. |
| `squadmate` | `AgentSlug` | No | `"petra"` | Whose face the bar shows. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Language of the default copy. |
| `busy` | `boolean` | No | `false` | Blocks sending. |
| `disabled` | `boolean` | No | `false` | Disables the field and Send. |
| `value` | `string` | No | — | Draft (controlled). |
| `defaultValue` | `string` | No | `""` | Draft at first render. |
| `onValueChange` | `(value: string) => void` | No | — | Called when the draft changes. |
| `floating` | `boolean` | No | `true` | `false` puts the bar in the flow of the page. |

`AgentSlug` (from `@tensquads/ui/schemas`) is one of `petra`, `pisa`, `kyoto`, `rio`, `zurich`, `giza`, `machu`, `angkor`, `delphi`, `sydney`, `greenwich`, `alexandria` or `venice`. The bar forwards `ref` and other `div` props except `children`, `onChange` and `defaultValue`.
