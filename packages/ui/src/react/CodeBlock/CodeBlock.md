# CodeBlock

A monospace code container with an optional filename, language badge, line numbers, and an integrated `CopyButton`. Code stays left to right in both locales.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `code` | `string` | Plain source code rendered by default and copied by `CopyButton`. |
| `highlighted` | `ReactNode \| readonly ReactNode[]` | Optional host-supplied highlighted nodes. Pass an array of nodes (one per line) to pair with line numbers, or a single node. No syntax highlighter is bundled. |
| `language` | `string` | Optional language pill shown in the header. |
| `filename` | `string` | Optional file name shown in the header. |
| `tag` | `string` | Optional secondary badge shown in the header (for example `host-highlighted`). |
| `showLineNumbers` | `boolean` | Displays 1-based line numbers beside each line. Defaults to `true`. |
| `copyable` | `boolean` | Shows the integrated `CopyButton` in the header. Defaults to `true`. |
| `locale` | `"en" \| "ar"` | Controls default copy button labels. Defaults to `"en"`. |
| `labels` | `CodeBlockLabels` | Overrides `copy`, `copied`, and `failed` labels. |
| `timeoutMs` | `number` | Milliseconds before the copy button resets to idle. |
| `onCopy` | `(value: string) => void` | Called when copying succeeds. |
| `onCopyError` | `(error: unknown) => void` | Called when clipboard access fails. |

`CodeBlock` bundles no syntax highlighter. Pass plain `code` for default rendering, or pass host-highlighted nodes in `highlighted` while keeping plain `code` for clipboard copy.

## Keyboard and motion

The scroll container around `<pre>` is focusable (`tabIndex={0}`) so keyboard users can scroll overflowing lines horizontally. Line numbers are marked `aria-hidden="true"` and `user-select: none`. See [CopyButton](../CopyButton/CopyButton.md) for clipboard feedback and motion.

```tsx
import { CodeBlock } from "@tensquads/ui/react";

<CodeBlock
  filename="verify-webhook.ts"
  language="TypeScript"
  code={`const ok = verifyWebhook(body, header, secret);\nreturn ok;`}
/>
```

## OpenUI

Use `CodeBlock(code, language?, filename?, showLineNumbers?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`).

## Credits

Takes the code block header and copy pattern from UI Stacks (MIT), rebuilt with Agent-UI tokens and no bundled highlighter.
