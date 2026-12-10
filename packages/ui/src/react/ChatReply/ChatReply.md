# ChatReply

Import `ChatReply` and `ChatReplyProps` from `@tensquads/ui/react`. Pass a streaming reply string and its active locale. ChatReply renders Markdown text and fenced `openui` blocks in reading order. Each OpenUI block uses `TensquadsRenderer`; renderer props pass through except for the action and locking adaptations described below.

Text supports paragraphs, headings, ordered and unordered lists, inline code, fenced code, strong text, and safe `http`, `https`, and `mailto` links. Raw HTML is rendered as text. Code blocks always use left-to-right direction. An unfinished OpenUI fence is sent to the renderer as a live stream and its fence markers stay hidden.

Backslash escapes render punctuation as literal text in plain inline text and inside strong text. For example, `A \*\*B\*\*` displays as `A **B**` without making B bold. Escape Markdown punctuation when inserting user values into reply text.

ChatReply has no OpenUI definition because it renders the mixed Markdown and OpenUI reply protocol itself. It uses Agent-UI typography, spacing, color, and radius tokens and supports automatic text direction.

```tsx
import { ChatReply } from "@tensquads/ui/react";

<ChatReply
  reply={reply}
  locale="en"
  onError={(errors) => {
    if (errors.length > 0) console.error(errors);
  }}
/>;
```

`reply` is required. Update it with the full accumulated string as tokens arrive. `locale` defaults to `"en"`; pass the chat's active locale. Each OpenUI block receives it through the [renderer locale contract](../../openui/TensquadsRenderer.md). Supply translated reply text yourself. `onError` forwards each OpenUI block's [renderer error notifications](../../openui/TensquadsRenderer.md), including empty arrays. An empty array describes that block, not the whole reply; errors are not aggregated across blocks. Replies without OpenUI blocks do not call it. For server prompt setup, see [OpenUI server](../../../../../README.md#openui-server).

Set `plainText` to preserve whitespace and render Markdown, HTML, and OpenUI fences as literal text. This mode links HTTP and HTTPS URLs, preserves balanced parentheses in their paths, and leaves trailing sentence punctuation outside the link. It does not create OpenUI blocks or dispatch actions. The default is `false`.

`onAction(event, blockId)` returns the host acceptance result (`false` vetoes; promises are supported). Return `chat.act(event, blockId)` when using `useChat`. It receives the upstream `ActionEvent` and the stable block ID within this reply, including nested list blocks. When omitted, the nested renderer receives no action handler; each component applies its documented behavior for an absent handler. Pass `locked={(blockId) => consumed.has(blockId)}` after accepting an action to keep its form state visible while disabling that block. A boolean locks all blocks. A locked block shows a Sent note (Arabic أُرسلت) below its content, keeps its values in normal text, and uses the default cursor so it reads as a record rather than a broken field. See [Chat](../Chat/Chat.md) for wiring these callbacks to `useChat`, rendering action turns, transport, and retry usage.

Use [Form](../Form/Form.md) inside an OpenUI block to submit its supported controls as the next action turn. Its contract lists the supported controls and submitted value types.

Motion recipe: Content resolve (`--ts-duration-enter`, `--ts-ease-enter`) on reply blocks when `isStreaming` is true on the first render. New blocks animate as they appear, including a final block added when streaming ends. Updating text within an existing block does not replay its animation. Replies first rendered without `isStreaming` stay at rest, even if it becomes true later. Reduced motion removes blur and fades resolved content as one block when content first appears. Motion recipes adapt ideas from UI Stacks.
