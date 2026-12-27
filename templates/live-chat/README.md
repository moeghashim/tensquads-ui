# Live chat

A full-height chat that draws charts, tables, approvals and forms, with its server route.

## What it shows

A header, the message log, the first questions, the composer, Stop, Retry and the error line. A reply holds text and UI. An approval or a form sends the choice as the next turn, and the block locks.

English and Arabic offer the same four first questions about sales, waiting orders, a refund and adding a product. Without a model key, the route streams Claude’s recorded replies so you can watch the UI appear as each reply arrives.

## Files

- `LiveChat.tsx` — The chat page and its controls (a client component).
- `copy.ts` — The words of the page and the first questions, in English and Arabic.
- `data.ts` — The store data that the model answers from.
- `live-chat.css` — Full height.
- `server/chat.ts` — The route: the persona, the data and the model.
- `server/samples.ts` — The sample replies.
- `server/next.ts` — The route for Next.js.
- `server/vite.js` — The route for the Vite dev server. It is JavaScript, so a new Vite app can type-check `vite.config.ts`.
- `server/vite.d.ts` — The type of `chatRoute()`.
- `server/worker.ts` — The route for a Cloudflare Worker.

## Copy it

`npx tensquads-ui add live-chat` writes this folder. Follow the printed steps for your app. The command leaves your existing page and styles in place. After the library styles, add

```css
@import "./live-chat.css";
```

The page:

```tsx
import { LiveChat } from "./LiveChat";

export default function Page() {
	return <LiveChat locale="en" />;
}
```

The route needs the SDK of the model: `npm install @anthropic-ai/sdk@1.10.0`.

In a Vite app, add `chatRoute()` to the plugins in `vite.config.ts`:

```ts
import { chatRoute } from "./src/tensquads/live-chat/server/vite.js";
```

In Next.js, add `suppressHydrationWarning` to `<html>` in the root layout because the theme button sets `data-theme` on it.

The command creates `api/chat/route.ts` under `app/` or `src/app/` if it finds a root layout. If you already have a chat route, the command leaves it in place and prints the export to use. With `app/` and the default template folder, the export is

```ts
export { POST } from "../../../src/tensquads/live-chat/server/next";
```

For a Cloudflare Worker, `server/worker.ts` is the whole route. Set `ANTHROPIC_API_KEY` as a secret of the Worker. A Vite app needs this or its own server in production: `server/vite.js` serves only the dev and preview servers.

## Data

| To change | Edit |
| --- | --- |
| What the model knows | `data.ts`. For records of one person, pass a function as `data` in `server/chat.ts`. |
| Who the model is | `persona` in `server/chat.ts`. |
| The first questions and words | `copy.ts`. A sample reply belongs to the question with the same ID in `server/samples.ts`. |
| The model key | `ANTHROPIC_API_KEY` in `.env.local`, then start the server again. |
| Another model | `providerFor` in `server/chat.ts`. See [custom providers](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#custom-providers-openuistreamprovider). |

`LiveChat` takes `locale`, `endpoint`, `theme` and `onThemeChange`. Before you go live, check who is asking: every answer costs you money, and each person may see only their own data. Check an approval against your own record before you act on it (see [OpenUI server](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#openui-server)).

- **Model:** `claude-haiku-5-5` at `low` effort. For another, change `providerFor`: `createAnthropicProvider(apiKey, "claude-sonnet-5-6", { effort: "medium" })`.
- **What the model is told about the UI:** the chat format and the components that it can draw, then your persona and data ([OpenUI server](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#openui-server)).
- **An approval or a form** reaches the model as the next user turn, for example: `The user chose the action “Approve: Refund SAR 142 for order 1042” in the “ApprovalCard” component. Action name: ApprovalDecision. Values: {"approvalId":"refund-1042","contentHash":"refund-1042","decision":"approve"}`
- **The store is invented.** `data.ts` and the sample replies in `server/samples.ts` hold the same one. Replace both together.

## Components used

`Chat`, `ChatHeader`, `ChatLog`, `ChatReply`, `Suggestions`, `ChatComposer`, `ChatEmptyState`, `ChatWorking`, `ChatError`, `ThemeToggle`, `Button`, `useChat`.

## Layout

The page takes the whole height of the window. Only the log scrolls vertically, so the composer stays visible on a phone. After the first turn, the remaining questions scroll horizontally in one row. A question disappears from the row in both languages when you select it, send its exact text or choose a matching suggestion in a reply. The column is at most 48rem.

## Motion and reduced motion

New blocks enter and the reply grows smoothly. Under reduced motion they only fade.

## Right to left

The language button changes `locale`. The page sets `lang` and `dir` on `<html>`.

## Accessibility

On a server-rendered page, the first questions and composer stay disabled until React hydrates the page. The log is scrollable with the keyboard and announces new replies. A locked block shows a Sent note.

Run this check with the English sample at `/` and no model key. The chart name and sales figure come from the recorded reply.

### Check it with Playwright

```ts
await page.goto("/");
await page.getByRole("button", { name: "How did sales go this week?" }).click();
await page.getByRole("region", { name: "Sales by day in SAR" }).scrollIntoViewIfNeeded();
const tile = page.getByRole("article").filter({ hasText: "Week before" }).last();
await expect(tile).toMatchAriaSnapshot("- article: /SAR 40,310/");
await page.screenshot({ path: "chat.png" });
```
