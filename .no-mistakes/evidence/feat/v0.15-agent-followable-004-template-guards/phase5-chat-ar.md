# المحادثة

اعرض محادثة مع بترا ونموذجًا ضمن الرد والمهام المحالة إلى الفريق.

## متى تستخدمه

الحالات التي صُمّم لها قالب المحادثة، ومتى يناسب قالب آخر.

### استخدمه عندما

- لبناء محادثة فردية مع بترا تضم نماذج OpenUI مضمنة ومهام محالة إلى الفريق.
- لعرض ردود Markdown الممزوجة مع OpenUI وإجراءات الدورات التي تُقفل بعد الإرسال.

### متى لا تستخدمه

- لمحادثات جماعية تضم الحضور الحي ومسار RunWaterfall، استخدم لوحة الفريق بدلًا منها.

## المكوّنات المستخدمة

- `Chat`, `ChatHeader`, `ChatLog`, `ChatMessage`, `ChatReply`, `ChatComposer` — conversation surface, inline OpenUI forms and message input.
- `Squadmate` — Petra in the chat header and assigned squadmates in the hand-offs card.
- `Card` — side panel listing squad hand-offs and follow-up suggestions.
- `Button` — replay control, suggestion pills and inline form submission.

## الشيفرة

Copy `templates/chat/` into your app. For a complete workspace page inside `AppShell`, also copy `templates/app-shell/` as a sibling folder. Import the CSS files after the library styles following the [consumer stylesheet setup](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#styles-locale-and-theme):

```css
@import "../app-shell/app-shell.css";
@import "./chat.css";
```

Omit `../app-shell/app-shell.css` if you mount `ChatPage` inside your own shell.

- [عرض على GitHub](https://github.com/moeghashim/tensquads-ui/tree/main/templates/chat)

### ChatPage.tsx

```tsx
import {
	Button,
	Card,
	Chat,
	ChatAssistantMessage,
	ChatComposer,
	ChatError,
	ChatLog,
	ChatReply,
	ChatStep,
	ChatUserMessage,
	ChatWorking,
	Squadmate,
	squadmateCharacterName,
	useChat,
} from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";

const defaults = {
	en: {
		role: "Squad lead",
		reset: "Replay",
		log: "Conversation",
		request: "Any refunds waiting?",
		reply: "Kyoto reviewed the refund queue. One case needs your instructions.",
		step: "Review refund requests",
		done: "Done",
		form: "Refund follow-up",
		note: "Instructions for Kyoto",
		submit: "Send instructions",
		recorded: "Your instructions were sent to Kyoto in this demo.",
		demoReply: "This is a sample conversation. Connect your agent to answer new questions.",
		error: "The reply could not be loaded.",
		retry: "Retry",
		suggestions: ["Any refunds waiting?", "What is low on stock?", "How did ads do this week?"],
		side: "Recent hand-offs",
		sideSubtitle: "Work Petra assigned to the squad",
		handoffs: ["Refund review", "Stock check", "Order tracking"],
	},
	ar: {
		role: "قيادة الفريق",
		reset: "إعادة العرض",
		log: "المحادثة",
		request: "هل هناك طلبات استرداد معلّقة؟",
		reply: "راجع كيوتو طلبات الاسترداد. هناك حالة واحدة تحتاج إلى توجيهك.",
		step: "مراجعة طلبات الاسترداد",
		done: "تم",
		form: "متابعة طلب الاسترداد",
		note: "تعليمات لكيوتو",
		submit: "إرسال التعليمات",
		recorded: "أُرسلت تعليماتك إلى كيوتو في هذا المثال.",
		demoReply: "هذه محادثة تجريبية. اربط وكيلك للإجابة عن الأسئلة الجديدة.",
		error: "تعذّر تحميل الرد.",
		retry: "إعادة المحاولة",
		suggestions: [
			"هل هناك طلبات استرداد معلّقة؟",
			"ما المنتجات أوشكت على النفاد؟",
			"كيف كان أداء الإعلانات هذا الأسبوع؟",
		],
		side: "آخر المهام المحالة",
		sideSubtitle: "المهام التي أحالتها بترا إلى الفريق",
		handoffs: ["مراجعة الاسترداد", "فحص المخزون", "تتبّع الطلبات"],
	},
};

const handoffAgents = ["kyoto", "giza", "pisa"] as const;

export type ChatPageProps = { locale?: Locale; copy?: typeof defaults.en; onReplay?: () => void };

export function ChatPage({ locale = "en", copy = defaults[locale], onReplay }: ChatPageProps) {
	const petra = squadmateCharacterName("petra", locale);
	const kyoto = squadmateCharacterName("kyoto", locale);
	const chat = useChat({
		endpoint: "/api/chat",
		locale,
		transport: async function* ({ turns }) {
			yield turns.at(-1)?.role === "action" ? copy.recorded : copy.demoReply;
		},
	});
	const form = `root = Form(${JSON.stringify(copy.form)}, [Field(${JSON.stringify(copy.note)}, "instructions")], ${JSON.stringify(copy.submit)}, {type: "SendRefundInstructions"})`;
	const reply = ["```openui", form, "```"].join("\n");
	const last = chat.turns.at(-1);

	return (
		<div className="template-chat">
			<Chat className="template-chat__surface" aria-label={copy.log}>
				<header className="template-chat__header">
					<Squadmate agent="petra" state="idle" size={36} locale={locale} />
					<div>
						<h1>{petra}</h1>
						<p>{copy.role}</p>
					</div>
					<Button variant="soft" size="sm" pill onClick={onReplay ?? (() => window.location.reload())}>
						{copy.reset}
					</Button>
				</header>
				<ChatLog aria-label={copy.log}>
					<ChatUserMessage>{copy.request}</ChatUserMessage>
					<ChatAssistantMessage className="template-chat__turn">
						<Squadmate agent="petra" state="idle" size={32} locale={locale} />
						<div className="template-chat__turn-body">
							<ChatStep
								name={kyoto}
								glyph={<Squadmate agent="kyoto" state="done" size={28} locale={locale} />}
								status={copy.step}
								reply={copy.done}
							/>
							<ChatReply reply={copy.reply} locale={locale} />
							<ChatReply
								reply={reply}
								locale={locale}
								isStreaming={chat.busy}
								locked={(id) => chat.locked.has(`initial/${id}`)}
								onAction={(event, id) => chat.act(event, `initial/${id}`)}
							/>
						</div>
					</ChatAssistantMessage>
					{chat.turns.map((turn, index) => {
						const id = `turn-${index}`;
						if (turn.role === "assistant")
							return (
								<ChatAssistantMessage key={id} className="template-chat__turn">
									<Squadmate agent="petra" state="idle" size={32} locale={locale} />
									<ChatReply
										reply={turn.content}
										locale={locale}
										isStreaming={chat.busy && turn === last}
										locked={(block) => chat.locked.has(`${id}/${block}`)}
										onAction={(event, block) => chat.act(event, `${id}/${block}`)}
									/>
								</ChatAssistantMessage>
							);
						return (
							<ChatUserMessage key={id}>
								{turn.role === "action" ? turn.action.summary : turn.content}
							</ChatUserMessage>
						);
					})}
					{chat.busy && last?.role !== "assistant" && (
						<ChatWorking
							locale={locale}
							glyph={<Squadmate agent="petra" state="planning" animated size={24} locale={locale} />}
						/>
					)}
					{chat.error && (
						<ChatError locale={locale} retryLabel={copy.retry} onRetry={() => void chat.retry()}>
							{copy.error}
						</ChatError>
					)}
				</ChatLog>
				<div className="template-chat__composer">
					<div className="template-chat__suggestions">
						{copy.suggestions.map((suggestion) => (
							<Button
								key={suggestion}
								pill
								variant="soft"
								size="sm"
								disabled={chat.busy}
								onClick={() => void chat.send(suggestion)}
							>
								{suggestion}
							</Button>
						))}
					</div>
					<ChatComposer
						locale={locale}
						busy={chat.busy}
						onSend={(message) => void chat.send(message)}
						onStop={chat.stop}
					/>
				</div>
			</Chat>
			<Card title={copy.side} subtitle={copy.sideSubtitle}>
				<ul className="template-chat__handoffs">
					{handoffAgents.map((agent, index) => (
						<li key={agent}>
							<Squadmate agent={agent} state="done" size={28} locale={locale} />
							<div>
								<strong>{squadmateCharacterName(agent, locale)}</strong>
								<p>{copy.handoffs[index]}</p>
							</div>
						</li>
					))}
				</ul>
			</Card>
		</div>
	);
}
```

### chat.css

```css
.template-chat {
	display: grid;
	grid-template-columns: minmax(0, 8fr) minmax(0, 4fr);
	gap: var(--ts-space-8);
	align-items: start;
}

.template-chat__surface.ts-chat {
	box-sizing: border-box;
	min-inline-size: 0;
	block-size: 54rem;
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-3xl);
	background: var(--ts-surface);
	box-shadow: var(--ts-shadow-100);
}

.template-chat__header {
	display: flex;
	flex: none;
	align-items: center;
	gap: var(--ts-space-3);
	padding: var(--ts-space-3) var(--ts-space-5);
	border-block-end: thin solid var(--ts-border-subtle);
}

.template-chat__header h1,
.template-chat__header p,
.template-chat__handoffs p {
	margin: 0;
}

.template-chat__header h1 {
	color: var(--ts-text-emphasis);
	font:
		var(--ts-heading-lg-font-weight) var(--ts-text-sm-font-size) / var(--ts-text-sm-line-height)
		var(--ts-text-sm-font-family);
	letter-spacing: var(--ts-text-sm-letter-spacing);
}

.template-chat__header p,
.template-chat__handoffs p {
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
}

.template-chat__header button {
	margin-inline-start: auto;
}

.template-chat__surface > .ts-chat__log {
	padding: var(--ts-space-6);
}

.template-chat__surface .ts-chat__log-content {
	gap: var(--ts-space-4);
}

.template-chat__turn {
	display: grid;
	grid-template-columns: var(--ts-space-8) minmax(0, 1fr);
	align-items: start;
	gap: var(--ts-space-3);
}

.template-chat__turn-body {
	display: grid;
	gap: var(--ts-space-3);
	min-inline-size: 0;
}

.template-chat__composer {
	padding: var(--ts-space-3) var(--ts-space-6) var(--ts-space-5);
}

.template-chat__composer .ts-chat__composer {
	inline-size: 100%;
	margin: 0 auto;
}

.template-chat__suggestions {
	display: flex;
	flex-wrap: wrap;
	gap: var(--ts-space-2);
	max-inline-size: 48rem;
	margin-inline: auto;
	margin-block-end: var(--ts-space-3);
}

.template-chat__handoffs {
	display: grid;
	gap: var(--ts-space-3);
	margin: 0;
	padding: 0;
	list-style: none;
}

.template-chat__handoffs li {
	display: flex;
	align-items: center;
	gap: var(--ts-space-3);
}

@media (max-width: 56.25rem) {
	.template-chat {
		grid-template-columns: minmax(0, 1fr);
	}
}
```

## التخطيط والاستجابة

- Desktop (`> 56.25rem` / `900px`): two-column grid (`minmax(0, 8fr) minmax(0, 4fr)`) placing the chat surface beside the squad hand-offs card. Message prose caps at `48rem` (`768px`).
- Mobile (`<= 56.25rem` / `900px`): stacks into a single column (`minmax(0, 1fr)`) with the chat surface first and hand-offs below.

## الحركة

Replay, suggestion and send buttons use the press recipe (`--ts-duration-press`, 100 ms). New action turns and replies enter smoothly (`--ts-duration-enter`, 240 ms). Under `prefers-reduced-motion: reduce`, press scaling is disabled and new turns fade in without vertical shift.

## What it shows

A one-on-one assistant workspace with Petra, a scrolling `Chat` log, mixed Markdown and inline OpenUI form replies rendered by `ChatReply` (PLAN.md D22, D23), a composer and a side panel of squad hand-offs and follow-up suggestions. Follows [Chat](https://github.com/moeghashim/tensquads-ui/blob/main/design/screens/Chat.dc.html) and the [chat layout](https://github.com/moeghashim/tensquads-ui/blob/main/DESIGN.md#45-chat).

## Files

- `ChatPage.tsx` — Renders `ChatPage`, the scripted demo transport and `ChatPageProps`; client file.
- `chat.css` — Two-column chat and hand-offs grid, message column widths and responsive stacking; stylesheet, not a client file.

## Copy it

Copy `templates/chat/` into your app. For a complete workspace page inside `AppShell`, also copy `templates/app-shell/` as a sibling folder. Import the CSS files after the library styles following the [consumer stylesheet setup](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#styles-locale-and-theme):

```css
@import "../app-shell/app-shell.css";
@import "./chat.css";
```

Omit `../app-shell/app-shell.css` if you mount `ChatPage` inside your own shell.

## Data

Sample conversation turns, inline OpenUI form markup, suggestions and squad hand-offs live in `templates/chat/ChatPage.tsx` (`defaults`). Pass `ChatPageProps` to customize:

- `locale`: `"en" | "ar"` (defaults to `"en"`).
- `copy`: localized title, subtitle, sample turns, suggestions and hand-off labels.
- `onReplay`: callback to reset the conversation in place by remounting the component with a new key.

Replace the scripted transport in `useChat` inside `ChatPage.tsx` with your live chat endpoint to stream real replies and handle submitted action turns.

## Components used

- `Chat`, `ChatHeader`, `ChatLog`, `ChatMessage`, `ChatReply`, `ChatComposer` — conversation surface, inline OpenUI forms and message input.
- `Squadmate` — Petra in the chat header and assigned squadmates in the hand-offs card.
- `Card` — side panel listing squad hand-offs and follow-up suggestions.
- `Button` — replay control, suggestion pills and inline form submission.

## Layout

- Desktop (`> 56.25rem` / `900px`): two-column grid (`minmax(0, 8fr) minmax(0, 4fr)`) placing the chat surface beside the squad hand-offs card. Message prose caps at `48rem` (`768px`).
- Mobile (`<= 56.25rem` / `900px`): stacks into a single column (`minmax(0, 1fr)`) with the chat surface first and hand-offs below.

## Motion and reduced motion

Replay, suggestion and send buttons use the press recipe (`--ts-duration-press`, 100 ms). New action turns and replies enter smoothly (`--ts-duration-enter`, 240 ms). Under `prefers-reduced-motion: reduce`, press scaling is disabled and new turns fade in without vertical shift.

## Right to left

Set `lang="ar" dir="rtl"` on `<html>` and pass `locale="ar"`. Message alignment, composer controls, send arrow and the side panel mirror automatically through logical CSS properties.

## Accessibility

- `ChatLog` is keyboard-scrollable (`tabIndex={0}`) and announces new assistant messages in a polite live region.
- The composer input and send button have localized accessible names.
- Inline OpenUI form controls lock after submission so duplicate turns cannot be sent.
- Suggestion buttons call `chat.send` immediately with the selected suggestion.
