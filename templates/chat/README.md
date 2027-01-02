# Chat

Show a conversation with Petra, an inline form action and squad hand-offs.

## What it shows

A one-on-one assistant workspace with Petra, a scrolling `Chat` log, mixed Markdown and inline OpenUI form replies rendered by `ChatReply` (PLAN.md D22, D23), a composer and a side panel of squad hand-offs and follow-up suggestions. Follows [Chat](../../design/screens/Chat.dc.html) and the [chat layout](../../DESIGN.md#45-chat).

## Files

- `ChatPage.tsx` — Renders `ChatPage`, the scripted demo transport and `ChatPageProps`; client file (`"use client"`, can be rendered directly from a Next.js App Router server page).
- `chat.css` — Two-column chat and hand-offs grid, message column widths and responsive stacking; stylesheet, not a client file.

## Copy it

Copy `templates/chat/` into your app. For a complete workspace page inside `AppShell`, also copy `templates/app-shell/` as a sibling folder. Import the CSS files after the library styles following the [consumer stylesheet setup](../../README.md#styles-locale-and-theme):

```css
@import "../app-shell/app-shell.css";
@import "./chat.css";
```

Omit `../app-shell/app-shell.css` if you mount `ChatPage` inside your own shell.

The page:

```tsx
import { ChatPage } from "./ChatPage";

export default function Page() {
	return <ChatPage locale="en" />;
}
```

With the side navigation, run `npx tensquads-ui add app-shell` for its files and style line, then use this page:

```tsx
import { AppShell } from "../app-shell/AppShell";
import { ChatPage } from "./ChatPage";

export default function Page() {
	return (
		<AppShell locale="en" current="chat">
			<ChatPage locale="en" />
		</AppShell>
	);
}
```

## Data

Sample conversation turns, inline OpenUI form markup, suggestions and squad hand-offs live in `templates/chat/ChatPage.tsx` (`defaults`). Pass `ChatPageProps` to customize:

- `locale`: `"en" | "ar"` (defaults to `"en"`).
- `copy`: localized title, subtitle, sample turns, suggestions and hand-off labels.
- `onReplay`: clear `question` and remount `ChatPage` with a new key in this callback. Passing the same question to the new instance sends it again.
- `question`: a question that the owner asked on another page. The chat sends it one time as the first new turn. Do not put it in the URL: keep it in `sessionStorage` and remove it after one read.

Replace the scripted transport in `useChat` inside `ChatPage.tsx` with your live chat endpoint to stream real replies and handle submitted action turns.

### Maps in a reply

`ChatReply` draws an [AreaMap](../../packages/ui/src/react/AreaMap/AreaMap.md) when the reply holds `root = AreaMap(...)` in an `openui` block. The reply names places by id only. Your app gives the coordinates:

```tsx
import { AreaMapDataProvider, type AreaMapPlace, type AreaMapSpot } from "@tensquads/ui/react";
import { ChatPage } from "./ChatPage";

export function ChatWithMaps({ spot, places }: { spot: AreaMapSpot; places: readonly AreaMapPlace[] }) {
	return (
		<AreaMapDataProvider spot={spot} places={places}>
			<ChatPage locale="en" />
		</AreaMapDataProvider>
	);
}
```

- `spot`: the owner's `lat`, `lng` and `label`.
- `places`: each place that your research found, with `id`, `number`, `name`, `lat` and `lng`. List the ids in the system prompt of your model.
- By default, the browser requests streets from OpenFreeMap, an outside service. See [AreaMap street sources](../../packages/ui/src/react/AreaMap/AreaMap.md#streets-and-their-source) for privacy and availability limits and how to host or disable streets with `AreaMapSourceProvider`.

The gallery's [chat demo](https://tensquads-ui-preview.moe-678.workers.dev/chat) shows this with sample places.

## Components used

- `Chat`, `ChatLog`, `ChatUserMessage`, `ChatAssistantMessage`, `ChatReply`, `ChatStep`, `ChatWorking`, `ChatError`, `ChatComposer`, `useChat` — conversation surface, step progress, inline OpenUI forms, working/error states and message input.
- `Squadmate`, `squadmateCharacterName` — Petra in the chat header and assigned squadmates in the hand-offs card.
- `Card` — side panel listing squad hand-offs and follow-up suggestions.
- `Button` — replay control, suggestion pills, retry action and inline form submission.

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
