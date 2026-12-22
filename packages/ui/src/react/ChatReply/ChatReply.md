# ChatReply

Import `ChatReply` and `ChatReplyProps` from `@tensquads/ui/react`. Pass a streaming reply string and its active locale. ChatReply renders Markdown text and fenced `openui` blocks in reading order. Each OpenUI block uses `TensquadsRenderer`; renderer props pass through except for the action and locking adaptations described below.

Text supports paragraphs, headings, ordered and unordered lists, inline code, fenced code, strong text, and safe `http`, `https`, and `mailto` links. Raw HTML is rendered as text. Code blocks always use left-to-right direction. An unfinished OpenUI fence is sent to the renderer as a live stream and its fence markers stay hidden.

Backslash escapes render punctuation as literal text in plain inline text and inside strong text. For example, `A \*\*B\*\*` displays as `A **B**` without making B bold. Escape Markdown punctuation when inserting user values into reply text.

ChatReply has no OpenUI definition because it renders the mixed Markdown and OpenUI reply protocol itself. It uses Agent-UI typography, spacing, color, and radius tokens and supports automatic text direction.

```tsx
import { ChatReply } from "@tensquads/ui/react";

const reply = "Order **#1044** is packed.\n\n- Two mugs\n- One kettle";

export function PackedReply() {
	return (
		<ChatReply
			reply={reply}
			locale="en"
			onError={(errors) => {
				if (errors.length > 0) console.error(errors);
			}}
		/>
	);
}
```

`reply` is required. Update it with the full accumulated string as tokens arrive. `locale` defaults to `"en"`; pass the chat's active locale. Each OpenUI block receives it through the [renderer locale contract](../../openui/TensquadsRenderer.md). Supply translated reply text yourself. `onError` forwards each OpenUI block's [renderer error notifications](../../openui/TensquadsRenderer.md), including empty arrays. An empty array describes that block, not the whole reply; errors are not aggregated across blocks. Replies without OpenUI blocks do not call it. For server prompt setup, see [OpenUI server](../../../../../README.md#openui-server).

Set `plainText` to preserve whitespace and render Markdown, HTML, and OpenUI fences as literal text. This mode links HTTP and HTTPS URLs, preserves balanced parentheses in their paths, and leaves trailing sentence punctuation outside the link. It does not create OpenUI blocks or dispatch actions. The default is `false`.

`onAction(event, blockId)` returns the host acceptance result (`false` vetoes; promises are supported). Return `chat.act(event, blockId)` when using `useChat`. It receives the upstream `ActionEvent` and the stable block ID within this reply, including nested list blocks. When omitted, the nested renderer receives no action handler; each component applies its documented behavior for an absent handler. Pass `locked={(blockId) => consumed.has(blockId)}` after accepting an action to keep its form state visible while disabling that block. A boolean locks all blocks. A locked block shows a Sent note (Arabic أُرسلت) below its content, keeps its values in normal text, and uses the default cursor so it reads as a record rather than a broken field. See [Chat](../Chat/Chat.md) for wiring these callbacks to `useChat`, rendering action turns, transport, and retry usage.

Use [Form](../Form/Form.md) inside an OpenUI block to submit its supported controls as the next action turn. Its contract lists the supported controls and submitted value types.

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `reply` | `string` | Yes | — | Full accumulated reply text. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Locale of the OpenUI blocks. |
| `isStreaming` | `boolean` | No | `false` | Marks a live reply for the renderer and enables stream motion on first render. |
| `plainText` | `boolean` | No | `false` | Shows Markdown, HTML and fences as literal text. |
| `onError` | `(errors: OpenUIError[]) => void` | No | — | Renderer errors of each OpenUI block, also empty arrays. |
| `onAction` | `(event: ActionEvent, blockId: string) => void \| boolean \| Promise<void \| boolean>` | No | — | Action handler. `false` vetoes. |
| `locked` | `boolean \| ((blockId: string) => boolean)` | No | `false` | Disables blocks and shows a Sent note. |

The other [TensquadsRenderer](../../openui/TensquadsRenderer.md) props pass to each block.

## Motion

Pass `isStreaming` on the first render to enable stream motion. New blocks enter with `--ts-spring-gentle`, including the last block when streaming ends. A smooth spring follows measured height changes as text wraps. Updating an existing block does not replay its entrance. Replies mounted without streaming stay at rest. Reduced motion updates height immediately and fades in content.
