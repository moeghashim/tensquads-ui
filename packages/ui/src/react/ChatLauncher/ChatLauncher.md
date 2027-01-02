# ChatLauncher

Import `ChatLauncher` from `@tensquads/ui/react`. It is a floating button for opening the assistant chat. The host supplies `onClick` and controls navigation. `label`, `waiting`, and `locale` set its localized label and optional waiting count. The accessible name includes the count. Use `ChatLauncher(label?, waiting?, locale?)`. The OpenUI definition accepts `label`, `waiting`, and `locale`; when `locale` is omitted, the adapter uses `OpenUILocaleContext`, then `"en"`. Host navigation remains a React callback.

The component stays in the package for apps that use it. Our templates and gallery screens do not use it: there [`AskBar`](../AskBar/AskBar.md) is how an owner asks Petra on a page, and a page with its own chat has no bar.

Motion recipes: Press (`--ts-duration-press`, `--ts-ease-pop`) and Enter and exit (`--ts-duration-enter`, `--ts-ease-enter` on entry; `--ts-duration-exit`, `--ts-ease-exit` on exit). Reduced motion replaces movement and scale with fades. Motion recipes adapt ideas from UI Stacks.

```tsx
import { ChatLauncher } from "@tensquads/ui/react";

export function AssistantButton() {
	return <ChatLauncher label="Ask Petra" waiting={2} onClick={() => console.log("open chat")} />;
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `label` | `string` | No | — | Button text. Defaults to `Ask Petra` or `اسأل بترا`. |
| `waiting` | `number` | No | — | Waiting count. It shows when above zero and is part of the name. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Default copy and digits. |
| `children` | `ReactNode` | No | — | Replaces the label text. |
| `className` | `string` | No | — | Extra class. |
| `disabled` | `boolean` | No | `false` | Disables the button. |
| `size` | `"sm" \| "md" \| "lg"` | No | `"md"` | Button height. |
| `iconOnly` | `boolean` | No | `false` | Icon-only size. It requires `aria-label`. |

Other [Button](../Button/Button.md) props are forwarded, except `variant` and `pill`.
