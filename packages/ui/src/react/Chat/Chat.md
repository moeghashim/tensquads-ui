# Chat

Import `Chat`, `ChatHeader`, `ChatLog`, `ChatUserMessage`, `ChatAssistantMessage`, `ChatWorking`, `ChatError`, `ChatStep`, `ChatEmptyState`, and `ChatComposer` from `@tensquads/ui/react`. Chat parts build a chat surface: a scrolling log, user messages, agent replies, working and error lines, and a composer. The host renders an agent reply as React content inside `ChatAssistantMessage`. See the message props below for attribution and attached runs. Use `ChatStep` for rows that report work by named agents.

```tsx
import {
	Chat,
	ChatAssistantMessage,
	ChatComposer,
	ChatEmptyState,
	ChatError,
	ChatHeader,
	ChatLog,
	ChatReply,
	ChatUserMessage,
	ChatWorking,
	type ChatTransport,
	useChat,
} from "@tensquads/ui/react";

const transport: ChatTransport = async function* () {
	yield "Order #1044 is packed and waits for the courier.";
};

export function SupportChat() {
	const chat = useChat({ endpoint: "/api/chat", locale: "en", transport });
	const last = chat.turns.at(-1);

	return (
		<Chat aria-label="Support chat">
			<ChatHeader onNewChat={chat.reset}>Support</ChatHeader>
			<ChatLog>
				{chat.turns.length === 0 && <ChatEmptyState title="Ask about an order" />}
				{chat.turns.map((turn, index) =>
					turn.role === "assistant" ? (
						<ChatAssistantMessage key={index} author="Kyoto">
							<ChatReply
								reply={turn.content}
								isStreaming={chat.busy && turn === last}
								disabled={chat.busy && turn !== last}
								onAction={(event, blockId) => chat.act(event, `${index}/${blockId}`)}
								locked={(blockId) => chat.locked.has(`${index}/${blockId}`)}
							/>
						</ChatAssistantMessage>
					) : (
						<ChatUserMessage key={index}>{turn.role === "action" ? turn.action.summary : turn.content}</ChatUserMessage>
					),
				)}
				{chat.busy && last?.role !== "assistant" && <ChatWorking />}
				{chat.error && <ChatError onRetry={chat.retry}>{chat.error.message}</ChatError>}
			</ChatLog>
			<ChatComposer busy={chat.busy} onSend={chat.send} onStop={chat.stop} />
		</Chat>
	);
}
```

`Chat` fills its container. `ChatHeader` accepts heading content as `children` and includes a ghost New chat button that calls `onNewChat`. The host resets the conversation. `ChatLog` scrolls and follows new entries and nested reply growth while the reader remains at the end. Scrolling up pauses following; returning to the end resumes it. A `ref` reaches the element that scrolls. `ChatUserMessage` is the only message bubble. `ChatAssistantMessage` renders plain content by default; pass optional `author`, `invokedBy`, `attributionLabel`, `avatar`, `timestamp`, `run`, and `locale` to show who invoked an agent (for example `Pisa` with a `via Moe` pill, or `بيزا` with `عبر مو` in Arabic) and attach an [AgentRun](../AgentRun/AgentRun.md). `attributionLabel` overrides the text derived from `invokedBy` on both message parts; `locale` defaults to `"en"`. Existing output does not change when these props are omitted. `ChatStep` requires `name` and accepts `invokedBy`, `attributionLabel`, `locale`, `glyph`, `status`, `statusVariant="default" | "danger"`, `responseId`, `running`, `reply`, and `run`. While `running`, a spinner replaces the glyph and honours reduced motion. `ChatEmptyState` accepts `glyph`, `title`, and `description`. `ChatWorking` is a status line for the time before reply text arrives; it accepts `glyph` and `label` (default Working, Arabic جارٍ العمل). Its label shimmers, except under reduced motion. `ChatError` shows a failed turn with a 2px danger rule. It accepts `title` (default Something went wrong, Arabic حدث خطأ), the message as `children`, and `onRetry` with `retryLabel`.

The log content and the composer share a centred column of at most 48rem. `ChatUserMessage` is a solid primary pill. The composer is a floating pill with a round send button.

`ChatLog` defaults to `tabIndex={0}` so readers can focus and scroll it with the keyboard. Pass `tabIndex` to override this default.

`ChatComposer` uses UI SDK Textarea and the library Button. Its textarea starts at one row by default, including in the server HTML, and grows to 200px. You can override the initial row count with `textareaProps.rows`. Enter sends, Shift+Enter inserts a line, and IME composition does not send. `attach` accepts a React node beside Send at the inline end. Send is disabled for empty or whitespace-only text. A send calls the required `onSend(message)` with trimmed text, then clears the draft. Use `defaultValue` for an initial draft, or control it with `value` and `onValueChange(value)`. In controlled mode, the host must apply value changes, including the empty string after sending. `textareaProps.disabled` disables the field and Send and blocks form submission. `textareaProps` accepts additional UI SDK textarea props, such as `aria-label` and focus handlers; the composer owns value, resizing, and submission.

Focus (PLAN.md D71): while the textarea has focus (mouse, touch or keyboard), the composer edge takes `--ts-text` at its rest width and the composer draws no outline. The textarea draws no outline of its own. Send and the `attach` node show the standard focus ring (2px `--ts-ring`, 2px offset) on themselves for keyboard focus only. A browser without `:has()` falls back to `:focus-within`, so the edge may also be dark while a button inside has focus.

While `busy`, sending is blocked and the button becomes Stop. Stop is disabled unless you provide `onStop`. Pressing Stop calls `onStop` and preserves the draft. The host cancels the work and updates `busy`.

Set `locale="ar"` on `ChatHeader`, `ChatEmptyState`, `ChatWorking`, `ChatError`, and `ChatComposer` for their Arabic defaults; each defaults to English. Override copy with `newChatLabel`, `title`, `description`, `sendLabel`, `stopLabel`, `placeholder`, and `textareaProps["aria-label"]`. English control labels are New chat, Send, Stop, and Message. The English placeholder is Ask anything. Arabic defaults use neutral wording. Set document language, direction, and theme as described in the [README](../../../../../README.md#styles-locale-and-theme). The send arrow points up, so it needs no mirroring in RTL.

The chat surface has no OpenUI definition because it hosts replies and inline OpenUI content rather than being streamed as a component. Use [ChatReply](../ChatReply/ChatReply.md) to render a streamed reply inside `ChatAssistantMessage`.

Import `useChat` from `@tensquads/ui/react`. `useChat({ endpoint, locale, transport, onAction })` owns `turns`, `busy`, `error`, and `locked`, and returns `send(text)`, `act(event, elementId)`, `stop()`, `reset()`, and `retry()`. The default transport posts `{ locale, turns }` as JSON to `endpoint` and reads a plain text response stream. A transport can instead return an `AsyncIterable<string>` for deterministic mocks. Each chunk updates the accumulated assistant turn. `stop()` aborts the active operation and keeps text already received; a later request sends that text. When a stream fails, the partial reply stays on the screen with the error, but no later request sends it. The user turn stays. `retry()` resends the last request history, trimmed to the limits, and replaces any partial reply. `reset()` cancels pending work and clears the conversation, error, locks, and retry history. See [OpenUI server](../../../../../README.md#openui-server) for endpoint request handling.

A request holds at most 40 turns and 128 KB (131,072 bytes of UTF-8 JSON). `turns` keeps the whole conversation, and each request sends only the newest turns that fit in both limits. The sent history starts with a user or an action turn. A custom transport receives the same trimmed turns. If the last turn alone is too large, it is sent as it is and the server answers `body_too_large`.

Unmounting aborts the active operation's `AbortSignal` and ignores pending action approvals that resolve later.

`onAction` receives the OpenUI `ActionEvent` and may return a promise; return `false` to veto it. Pending approval sets `busy` and blocks other sends and actions. Accepted actions append a `ChatActionTurn` with its name, source, values, and readable summary, then send it as the next turn. Action values combine action parameters and current form values. Current form values take precedence when keys overlap. Render each action turn's `action.summary` inside `ChatUserMessage` to show its user pill. The hook manages state; the host renders the conversation. Render `chat.error` with `ChatError` and wire `onRetry` to `chat.retry()`. Show `ChatWorking` while `busy` is true and the last assistant turn has no text yet.

### How an action reads to the model

The server turns each action turn into a user message in the locale of the request. The values are JSON with sorted keys. An approval reads:

```text
The user chose the action “Approve: Refund order 881” in the “ApprovalCard” component. Action name: ApprovalDecision. Values: {"approvalId":"refund-881","contentHash":"refund-881","decision":"approve"}
```

A form reads like this. The values sit under the form name, then under each field name, or the label when the field has no name:

```text
The user chose the action “Add branch” in the “add-branch” component. Action name: add-branch. Values: {"add-branch":{"Pickup is open":{"componentType":"Switch","value":true},"name":{"componentType":"Field","value":"Olaya"}}}
```

In Arabic the sentence is Arabic and the values keep the same JSON.

`locked` is a set of consumed element IDs. Give each action a stable ID that includes its reply and OpenUI block. IDs stay locked across text turns and new replies until `reset()`. `ChatReply` supplies the block ID as the second callback argument and accepts a block predicate for `locked`. With this wiring, an accepted action disables its entire OpenUI block, including sibling controls, while keeping the displayed values.

Motion recipes: Press on chat action buttons (`ChatHeader`, `ChatComposer`, `ChatError`, `ChatStep`), and Content resolve on streaming replies rendered with [ChatReply](../ChatReply/ChatReply.md). Reduced motion replaces movement and blur with fades. Motion recipes adapt ideas from UI Stacks.

## A full-height page

`Chat` takes the height of its container, and only `ChatLog` scrolls. Give the page a fixed height and give the chat the row that is left. `minmax(0, 1fr)` keeps the composer on the screen. Put [Suggestions](../Suggestions/Suggestions.md) directly before `ChatComposer`.

```tsx
import {
	Chat,
	ChatAssistantMessage,
	ChatComposer,
	ChatLog,
	ChatUserMessage,
	type ChatTransport,
	PageHeader,
	Suggestions,
	useChat,
} from "@tensquads/ui/react";

const transport: ChatTransport = async function* () {
	yield "Order #1044 is packed and waits for the courier.";
};

export function AssistantPage() {
	const chat = useChat({ endpoint: "/api/chat", locale: "en", transport });

	return (
		<main
			style={{
				display: "grid",
				gridTemplateColumns: "minmax(0, 1fr)",
				gridTemplateRows: "auto minmax(0, 1fr)",
				gap: "var(--ts-space-4)",
				blockSize: "100dvh",
				boxSizing: "border-box",
				padding: "var(--ts-space-4)",
			}}
		>
			<PageHeader title="Support" />
			<Chat aria-label="Support chat">
				<ChatLog>
					{chat.turns.map((turn, index) =>
						turn.role === "assistant" ? (
							<ChatAssistantMessage key={index}>{turn.content}</ChatAssistantMessage>
						) : (
							<ChatUserMessage key={index}>{turn.role === "action" ? turn.action.summary : turn.content}</ChatUserMessage>
						),
					)}
				</ChatLog>
				<Suggestions items={["Where is order 1044?"]} disabled={chat.busy} onSelect={chat.send} />
				<ChatComposer busy={chat.busy} onSend={chat.send} onStop={chat.stop} />
			</Chat>
		</main>
	);
}
```

## Props

`Chat` and `ChatUserMessage` take native `<section>` and `<div>` props only. Every other part also forwards native element props.

### ChatHeader

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `onNewChat` | `() => void` | No | — | Called by the New chat button. |
| `newChatLabel` | `string` | No | — | Button text. Defaults to `New chat` or `محادثة جديدة`. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Language of the default copy. |

### ChatLog

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | No | — | Messages and status rows. |

### ChatAssistantMessage

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `author` | `ReactNode` | No | — | Agent name. |
| `invokedBy` | `string` | No | — | Person who invoked the agent. Shows `via {name}` or `عبر {name}`. |
| `attributionLabel` | `string` | No | — | Overrides the attribution text. |
| `avatar` | `ReactNode` | No | — | Avatar beside the reply. |
| `timestamp` | `string` | No | — | Time text. |
| `run` | `ReactNode` | No | — | Attached run, such as `AgentRun`. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Language of the default copy. |

### ChatStep

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `name` | `string` | Yes | — | Agent name. |
| `invokedBy` | `string` | No | — | As on `ChatAssistantMessage`. |
| `attributionLabel` | `string` | No | — | Overrides the attribution text. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Language of the default copy. |
| `glyph` | `ReactNode` | No | — | Mark at the start of the row. |
| `status` | `string` | No | — | Status text. |
| `statusVariant` | `"default" \| "danger"` | No | `"default"` | Style of the status. |
| `responseId` | `string` | No | — | Response identifier under the heading. |
| `running` | `boolean` | No | `false` | Shows a spinner in place of the glyph. |
| `reply` | `ReactNode` | No | — | Reply content. |
| `run` | `ReactNode` | No | — | Attached run. |
| `onRetry` | `() => void` | No | — | Shows a retry button. |
| `retryLabel` | `string` | No | — | Defaults to `Retry` or `إعادة المحاولة`. |

### ChatEmptyState

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `title` | `string` | No | — | Heading. Defaults to `Preview your agent` or `معاينة الوكيل`. |
| `description` | `string` | No | — | Text under the heading. It has a localized default. |
| `glyph` | `ReactNode` | No | — | Decorative mark. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Language of the default copy. |

### ChatWorking

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `glyph` | `ReactNode` | No | — | Decorative mark. |
| `label` | `string` | No | — | Defaults to `Working` or `جارٍ العمل`. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Language of the default copy. |

### ChatError

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `title` | `string` | No | — | Defaults to `Something went wrong` or `حدث خطأ`. |
| `onRetry` | `() => void` | No | — | Shows a retry button. |
| `retryLabel` | `string` | No | — | Defaults to `Retry` or `إعادة المحاولة`. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Language of the default copy. |

The message goes in `children`.

### ChatComposer

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `string` | No | — | Draft (controlled). |
| `defaultValue` | `string` | No | `""` | Draft at first render. |
| `onValueChange` | `(value: string) => void` | No | — | Called when the draft changes. |
| `onSend` | `(value: string) => void` | Yes | — | Receives the trimmed message. |
| `onStop` | `() => void` | No | — | Called by Stop while `busy`. |
| `busy` | `boolean` | No | `false` | Blocks sending and shows Stop. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Language of the default copy. |
| `attach` | `ReactNode` | No | — | Control beside Send. |
| `placeholder` | `string` | No | — | Defaults to `Ask anything` or `اكتب رسالة`. |
| `sendLabel` | `string` | No | — | Name of Send. |
| `stopLabel` | `string` | No | — | Name of Stop. |
| `textareaProps` | `Omit<ComponentProps<typeof UiTextarea>, "value" \| "defaultValue" \| "onValueChange" \| "onSubmit" \| "submitShortcut" \| "autoResize">` | No | — | Extra UI SDK textarea props. |

### UseChatOptions

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `endpoint` | `string` | Yes | URL for the default transport. |
| `locale` | `"en" \| "ar"` | No | Sent with the turns. Defaults to `en`. |
| `transport` | `ChatTransport` | No | Replaces the fetch transport. |
| `onAction` | `(event: ActionEvent) => boolean \| undefined \| Promise<boolean \| undefined>` | No | Return `false` to veto an action. |

`ChatTransport` is `(request: { endpoint: string; turns: ChatTurn[]; locale: "en" | "ar" }, options: { signal: AbortSignal }) => Promise<Response> | AsyncIterable<string>`. `ActionEvent` comes from `@openuidev/react-lang`.

### UseChatResult

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `turns` | `ChatTurn[]` | Yes | Conversation turns. |
| `busy` | `boolean` | Yes | A request or approval is pending. |
| `error` | `Error \| null` | Yes | Failure of the last request. |
| `locked` | `ReadonlySet<string>` | Yes | Used element IDs. |
| `send` | `(text: string) => Promise<void>` | Yes | Sends a text turn. |
| `act` | `(event: ActionEvent, elementId: string) => Promise<boolean>` | Yes | Sends an action turn. |
| `stop` | `() => void` | Yes | Aborts the request. |
| `reset` | `() => void` | Yes | Clears the conversation. |
| `retry` | `() => Promise<void>` | Yes | Sends the last history again. |

### ChatTurn

A turn is `{ role: "user" | "assistant"; content: string }` or a `ChatActionTurn`.

### ChatActionTurn

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `role` | `"action"` | Yes | Turn kind. |
| `action` | `{ name: string; source: string; values: Record<string, unknown>; summary: string }` | Yes | Action name, source component, values and readable summary. |
