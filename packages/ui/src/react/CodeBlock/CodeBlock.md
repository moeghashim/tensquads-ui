# CodeBlock

A monospace code container with an optional filename, language badge, line numbers, and an integrated `CopyButton`. Code stays left to right in both locales.

`CodeBlock` bundles no syntax highlighter. Pass plain `code` for default rendering, or pass host-highlighted nodes in `highlighted` while keeping plain `code` for clipboard copy.

```tsx
import { CodeBlock } from "@tensquads/ui/react";

const code = "const ok = verifyWebhook(body, header, secret);\nreturn ok;";

export function WebhookSample() {
	return <CodeBlock filename="verify-webhook.ts" language="TypeScript" code={code} />;
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `code` | `string` | Yes | — | Plain source. It renders by default and it is copied. |
| `highlighted` | `ReactNode \| readonly ReactNode[]` | No | — | Host-highlighted nodes, one per line or one node. |
| `language` | `string` | No | — | Language pill. |
| `filename` | `string` | No | — | File name in the header. |
| `tag` | `string` | No | — | Second badge in the header. |
| `showLineNumbers` | `boolean` | No | `true` | Line numbers. |
| `copyable` | `boolean` | No | `true` | Copy button in the header. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Default copy button labels. |
| `labels` | `CodeBlockLabels` | No | — | Same fields as [CopyButtonLabels](../CopyButton/CopyButton.md). |
| `timeoutMs` | `number` | No | `1600` | Reset time of the copy button. |
| `onCopy` | `(value: string) => void` | No | — | Called after copy. |
| `onCopyError` | `(error: unknown) => void` | No | — | Called when the clipboard fails. |

Other `<div>` props, except `children`, are forwarded.

## Keyboard and motion

The scroll container around `<pre>` is focusable (`tabIndex={0}`) so keyboard users can scroll overflowing lines horizontally. Line numbers are marked `aria-hidden="true"` and `user-select: none`. See [CopyButton](../CopyButton/CopyButton.md) for clipboard feedback and motion.

## OpenUI

Use `CodeBlock(code, language?, filename?, showLineNumbers?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`).

## Credits

Takes the code block header and copy pattern from UI Stacks (MIT), rebuilt with Agent-UI tokens and no bundled highlighter.
