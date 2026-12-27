# NOTES

What was built: a one-page Next.js 16 app (`app/page.tsx`) with a chat for a burger shop owner. Replies are text plus `@tensquads/ui` components (stat tiles, bar chart, table, approval card, form). The chat is streamed from `app/api/chat/route.ts`, with the model on the server. Without `ANTHROPIC_API_KEY` the route streams a canned reply for the first questions. Approvals and form submits are sent back to the server as the next turn.

Versions used: Next.js 16.5.3 (Turbopack), React 19.3.1, `@tensquads/ui` 0.30.0 from `http://127.0.0.1:5290/tensquads-ui.tgz`, `@anthropic-ai/sdk` 1.10.0 (exact, the peer pin), Node 26.13.1, Playwright 1.66.1, Chromium from the Playwright cache.

## 1. Pages read

Library site (`http://127.0.0.1:5290`):

- `/start.md`: full. Its rule 5 (check EN/AR, light/dark, 1440 and 390 px, and scroll a chart into view before a full-page screenshot) shaped the checks.
- `/get-started.md`: full. Its Next.js section and the "Render streamed UI" section were the basis for the route.
- `/templates.md`: full.
- `/llms.txt`: first 8,000 characters only (the component list and the Agent-ready section). Not the rest.
- `/templates/live-chat.md`: full. The template (page, copy, data, samples, route, CSS) is what the app is built from.
- `/components/ChatReply.md`: full.
- `/components/Chat.md`: the first ~9,000 characters (usage, `useChat`, composer, action turns, cut off mid-section) and lines 250–286 (option and result types). The rest, including the part props (ChatStep, ChatEmptyState and similar), was not read.
- `/components/ApprovalCard.md`, `/components/DataTable.md`, `/components/Form.md`, `/components/BarChart.md`: props and "OpenUI" sections, read with grep. Not read in full.
- `/components/StatTile.md`, `Card.md`, `Textarea.md`, `Select.md`, `CurrencyInput.md`, `TimeInput.md`, `Field.md`: OpenUI signatures only, read with grep.
- Not read: `/llms-full.txt`, `/foundations/guide.md`, `/components.json`, and the other component pages.

CLI (`npx tensquads-ui`):

- `add live-chat --dry-run`, then `add live-chat`: read the printed steps and the files it wrote.
- `docs ApprovalCard`: read the OpenUI argument order for ApprovalCard.

Library README (`node_modules/@tensquads/ui/README.md`): lines 1–30 (for coding agents), 236–386 (styles, Next.js App Router steps), 406–560 (OpenUI client and server, options, custom route), 556–632 (custom providers, adding components).

Next.js (`node_modules/next/dist/docs/`): the directory listing and a grep for route re-exports, deprecations and metadata. The guides were not read in full, although `AGENTS.md` asks for it before writing code. See the gaps below.

Local: `AGENTS.md` (written by `create-next-app`).

## 2. Files opened in node_modules, and why

- `node_modules/@tensquads/ui/package.json`: to read the `exports` map (which subpaths exist: `react`, `openui`, `openui/server`, `openui/server/anthropic`, `layer.css`, and so on), the peer dependency pin for `@anthropic-ai/sdk` (1.10.0), and the `react-server` condition on the components.
- `node_modules/@tensquads/ui/README.md`: the library's own setup, Next.js and OpenUI guide (see the line ranges above).
- `node_modules/next/dist/docs/`: listed and grepped only.

Not opened: any file under `node_modules/@tensquads/ui/packages/`, `node_modules/@anthropic-ai/sdk/`, or the Next.js source.

## 3. Wrong props, errors, and what I changed

None of these came from a TypeScript error: `tsc --noEmit` and `npm run build` passed on the first run after the files were written. The problems were these:

1. **Scaffold config.** `create-next-app@16` wrote `next.config.ts` with `cacheComponents: true`, `partialPrefetching`, and a Turbopack rule that runs `@tailwindcss/turbopack` on every `*.css`. That would run Tailwind over the library's CSS. I removed the rule and the flags, and removed Tailwind. I did this before running anything, so it was not seen as an error.
2. **Scaffold git.** `create-next-app` ran `git init` even with `--skip-git`. I removed the `.git` folder because the folder was not a repo before.
3. **SDK version.** The docs say `@anthropic-ai/sdk` 1.10.0 is the tested version, and the package peer-depends on that exact version. The first install gave `^1.10.0`. I pinned it with `--save-exact`.
4. **Click before hydration.** My first Playwright run clicked a suggestion right after `domcontentloaded`. The suggestion buttons are in the server HTML before React hydrates, so the click did nothing and the wait timed out. Fix: wait for `networkidle` before clicking. A real user can hit the same window on a slow connection.
5. **Rolling numbers.** `StatTile` splits each figure into per-digit elements (`RollingNumber`), so `getByText("SAR 40,310")` never matched, even though the figure is on screen. Fix: assert on the chart's text summary and the card titles instead.
6. **Chart in view.** The chart's text summary is not in the DOM until the chart scrolls into view. The docs say "A chart draws when in view" (start.md rule 5). I had not applied it until the first failed run. Fix: scroll the chart card into view, then wait.
7. **Template data.** The live-chat template contains invented figures that are not labelled as sample data: SAR 36,900 for the week before, 612 orders, an average order of SAR 65.90, four customer names and order details, and a refund rule ("Refunds above SAR 100 need the owner"). I replaced all of it. The app's data is now only what you gave (the seven daily figures, the count of four waiting orders, and order 1042 for SAR 142).
8. **Invented waiting orders.** You gave a count of four waiting orders, not their details. The app says so: the orders answer shows order 1042 and states that the other three are not in the data. I did not invent them.

## 4. Unclear or missing in the docs

- **Next.js path is split across pages.** `start.md` is about Vite. Next.js steps are in `get-started.md` and the README. The CLI's printed steps say to add the CSS imports to `app/layout.tsx`, but the README and `get-started.md` say `app/globals.css`. I used `globals.css`. Both work.
- **CLI does not write `app/page.tsx`.** The printed step gives the page code, but `add live-chat` only writes the route and the `src/tensquads/live-chat/` folder. I wrote the page by hand.
- **CLI writes to `src/` in an app without `src/`.** `add live-chat` wrote `src/tensquads/live-chat/` and `app/api/chat/route.ts` (which re-exports from `src/`). It works, but the docs do not say that the folder choice is fixed.
- **Custom route example misses `mode: "chat"`.** The README says "pass `mode: "chat"`" for a chat reply, but the custom-route example calls `buildSystemPrompt({ locale })`. The default mode is `"ui"` (OpenUI only), so that example would not produce Markdown with `openui` fences.
- **Approval currency.** The ApprovalCard `amount` and `limit` are in millionths of a US dollar, and there is no currency option. Order 1042 is in SAR, so I left the amount off.
- **Approval check is described, not shown.** The README says the server must check `approvalId` and `contentHash` against its own record before it acts. The template has no record store and no example. My demo does not act on the approval at all: the sample reply says no money moved.
- **Model choice.** The template default is `claude-haiku-5-5`. I set `claude-sonnet-5-6` in `server/chat.ts`. The docs say the thinking-off setting applies only to Haiku, and do not say what `effort` does for Sonnet. I could not test this path, since there is no key.
- **Template question sets differ by language.** The English template asks "Set up delivery", the Arabic one asks "Add a product". The sample reply table is keyed by question ID, so each language has a reply that the other does not. I changed both to `product`.
- **`declare const process` in `server/next.ts`.** The template declares `process` by hand. With `@types/node` installed this is unnecessary. Harmless.
- **Next.js route re-export.** The docs I searched have no page on re-exporting a route handler from another file (`export { POST } from "..."`). It works here (`POST /api/chat 200` in the dev log), but I could not point to a page that says so.
- **Suggestions before hydration.** The docs do not say that suggestion buttons work only after hydration.
- **Sample-only log line.** The dev server logs "createChatHandler has no provider, so it streams a sample reply." on every request when there is no key. Not documented, and noisy.
- **`ApprovalCard` OpenUI arguments.** The positional list is in the prose of the component page and in `npx tensquads-ui docs ApprovalCard`, not in a table. I used the CLI output.

## 5. Time to first correct render

Measured in headless Chromium (Playwright) on this Mac, with `next dev` on port 3102 and the canned sample route (no model call). "Correct" means the sales answer is shown with its chart drawn and its text summary attached. The clock starts when `next dev` is spawned.

- Cold (`.next` deleted first): **5,413 ms**. The server answered at 2,288 ms and the page shell was visible at 3,018 ms.
- Warm: **4,707 ms**.

The first run of the same script, before the fixes in section 3, did not reach a correct render at all, because of the click-before-hydration problem.

## 6. Verification

- `npx tsc --noEmit`: passes.
- `npm run build`: passes. Routes: `/` (static), `/api/chat` (dynamic).
- Playwright, English, 1440 px: the sales answer renders with four tiles and a seven-day bar chart with Friday highlighted. The screenshot is `shot.png` in the project root.
- Playwright, orders question: the table shows order #1042.
- Playwright, refund approval: clicking Approve sends the decision as the next turn, and the sample reply comes back.
- Playwright, form: a filled-in "Add item" form submits as the next turn, and the sample reply comes back.
- Playwright, Arabic: the language switch sets `lang="ar"` and `dir="rtl"`. The Arabic sales answer draws with Arabic labels and digits, with no "could not be shown" block. Screenshot: `scratchpad/shot_ar.png`.
- Playwright, 390 px: no horizontal overflow.
- Console: no errors or warnings in the English run.

Not verified: a real model reply. There is no `ANTHROPIC_API_KEY` on this machine, so the model path, the system prompt output, and the action handling with a real model are untested.

## 7. Files

- `app/layout.tsx`: `lang`/`dir`, `suppressHydrationWarning`, library theme script.
- `app/globals.css`: the five library style imports in order, then the template CSS.
- `app/page.tsx`: renders `LiveChat` with `locale="en"`.
- `app/api/chat/route.ts`: `POST` from `src/tensquads/live-chat/server/next.ts`.
- `src/tensquads/live-chat/`: the template, with the owner's data (`data.ts`), questions (`copy.ts`), sample replies (`server/samples.ts`), and the model, persona and rules (`server/chat.ts`).
- `next.config.ts`: empty config (see section 3, item 1).
- `app/favicon.ico`: deleted (the `create-next-app` default). The app has no favicon of its own.
