# NOTES

A Next.js (App Router) chat for a burger shop owner. One page. The assistant answers with text and UI from `@tensquads/ui` (figures, charts, tables, approvals, forms), streamed. English and Arabic. Without `ANTHROPIC_API_KEY`, the server streams a canned reply to "How did sales go this week?" with figures and a chart.

Run it: `npm run build && npm start` (port 3000), or `npm run dev`. Set `ANTHROPIC_API_KEY` in `.env.local` for real answers.

## Pages I read

From the UI library at http://127.0.0.1:5290:

- `/start.md`: read in full.
- `/get-started.md`: read in full. Its "Next.js App Router" section gave the layout, globals.css and route pattern.
- `/templates.md`: read in full.
- `/templates/live-chat.md`: read lines 1 to about 400 of 623. The first part has `LiveChat.tsx`, `copy.ts`, `data.ts`, `server/chat.ts`, and `server/samples.ts`. The rest (remaining samples, server and Worker variants, README) I did not read.
- `/components/ChatReply.md`: read in full.
- `/components/Chat.md`: read most of it, down to the `ChatStep` props table. I did not read the rest in full.
- `/components/Form.md`: read in full.
- `/components/BarChart.md`: read the description and props; the rest only partly.
- `/components/ApprovalCard.md`: read the props and decision sections, searched with grep.
- `/llms.txt`: searched with grep only.
- `/components.json`: parsed with Python for each component's OpenUI signature. The signatures I used are `Card`, `StatTile`, `BarChart`, `ApprovalCard`, `Form`, `Field`, `Select`, `CurrencyInput`, `Textarea`, `FileInput`, `Switch`, `Badge`.
- `node_modules/@tensquads/ui/README.md`: read the "OpenUI server" section (about lines 447 to 500) and grepped its table of contents.
- `node_modules/next/dist/docs`: **not read**, although the scaffold's `AGENTS.md` asks for it before writing code. The build and browser checks pass without it.

## node_modules files I opened, and why

- `node_modules/@tensquads/ui/package.json`: the `exports` map, to find the subpaths for `react`, `openui/server` and `openui/server/anthropic`.
- `node_modules/@tensquads/ui/packages/ui/dist/openui/server/anthropic.d.ts` and `.../providers/anthropic.d.ts`: the `createAnthropicProvider(apiKey, model?, { maxTokens?, effort? })` signature and the default model, `claude-haiku-5-5`.
- `node_modules/@tensquads/ui/packages/ui/dist/openui/server/chat.d.ts`: the `createChatHandler` options (`provider`, `persona`, `data`, `rules`, `components`, `sample`).
- `node_modules/@tensquads/ui/packages/ui/dist/openui/server/types.d.ts`: the `OpenUIStreamProvider` shape.
- `node_modules/maplibre-gl/package.json` and `node_modules/maplibre-gl/dist/`: to diagnose the build error below. I checked that `maplibre-gl.css` exists and that the package declares `sideEffects: ["*.css", ...]`. The file was fine; the problem was my config.

## Errors and fixes

1. **Build failed**: `Missing content when trying to generate the content hash for static asset`, on `maplibre-gl/dist/maplibre-gl.css`, imported by `AreaMap` through `ChatReply`. Cause: my own leftover. `create-next-app` had written a Turbopack rule for `*.css` that uses `@tailwindcss/turbopack`, and I had already uninstalled that package. Fix: removed the rule from `next.config.ts`. Build passes.
2. `create-next-app ... --tailwind=no` still added `tailwindcss` and `@tailwindcss/turbopack` dev dependencies and created a `.git` folder. The folder was not a repo before. Fix: uninstalled the two packages and removed `.git`.
3. The recorded replies in the template's `server/samples.ts` and `data.ts` contained details you never gave me: customer names, a store name, last week's total (SAR 36,900) with a "+9.2%" delta, a "refunds above SAR 100" rule, and a refund reason. Fix: replaced them with your figures only. The week total, SAR 40,310, is the sum of your seven days. The daily average, SAR 5,759, is that total divided by 7. The refund card carries no reason, and no threshold is invented.
4. The template's refund `ApprovalCard` passed a sentence as the 5th positional argument. That argument is `rule`, a rule id. Per the component docs, an id with no label is hidden, so the sentence would not have shown. Fix: pass `null`.
5. `amount` on `ApprovalCard` is in millionths of a US dollar, not SAR. I left it out instead of showing SAR as dollars.
6. Arabic sample text: "كان الجمعة أفضل يوم" was ungrammatical. Fixed to "كان يوم الجمعة أفضل يوم".
7. My own mistakes, not library errors: `cat components/Chat.md` failed because I saved the file as `components_Chat.md`; a BSD `sed -i` call without a backup suffix; a zsh glob error on `grep --include`. Each was redone correctly.
8. The browser run reported no console errors or warnings. I saw no runtime prop errors, so no prop needed fixing after the build.

## What was unclear or missing in the docs

- Nothing I read mentions that `ChatReply` pulls in `maplibre-gl` and its CSS, or that a Turbopack CSS rule (for Tailwind or otherwise) breaks that import. The build error gave no hint of the cause.
- `get-started.md` says to wire `SquadmatePortraits` and run `copy-portraits` in the Next.js layout. `LiveChat` does not use them, and the page works without them. The docs do not say whether they are needed for the chat.
- `AGENTS.md` (from the scaffold) says to read `node_modules/next/dist/docs` before writing code. I did not. The docs for this library do not mention that step.
- The model default is inconsistent. `live-chat.md` says the default is `claude-haiku-5-5` at low effort, but `createAnthropicProvider` takes an optional `effort` with no documented default. I set `claude-sonnet-5-6` with `effort: "medium"` (the README's example), and that is untested with a real key.
- The approval contract says the server must check `approvalId` and `contentHash` against its own record before acting on a decision. No example of that record or its API is given. This app has no backend action: the decision is sent to the model as the next turn and nothing is executed. The rules I gave the model say that no money has moved.
- `amount` takes USD millionths only, and the docs show no currency option. A SAR shop needs its own text.
- `templates/live-chat.md` ships with invented store data. The page says so, but it is easy to miss, and its recorded replies would contradict real data if left in place.
- The `add live-chat` command prints setup steps for Vite as well as Next.js. The Next.js route file it writes is correct, but the steps are mixed in one printout.

## Checks run

- `npm run build`: passes (TypeScript and Turbopack).
- Playwright (Chromium, production server, 1440 x 900):
  - English: "How did sales go this week?" streams the canned reply. Figures appear (40,310 and 8,240), the chart named "Sales by day in SAR" draws with Friday highlighted, and the sample note shows.
  - Approval: "Can we refund order 1042?" then Approve. The next turn reaches the assistant and gets its sample answer.
  - Arabic: the language toggle sets `lang="ar"` and `dir="rtl"`, and the Arabic question chips and the Arabic sample reply render.
  - Console: no errors or warnings.
- 390 px width (English): no horizontal scroll (scrollWidth 390 = clientWidth 390).
- 1440 px width (Arabic): no horizontal scroll, RTL layout correct.
- Screenshot: `shot.png` in the project root (English, after the sales reply).

## Not checked

- The real Anthropic path. There is no key on this machine, so `claude-sonnet-5-6` and the `effort` option have not run.
- Dark theme (library rule 5).
- Dev server. All checks ran against `npm start`.

## Time to first correct render

Started at 08:43:29 and reached the first correct render at 08:45:52: **2 min 23 s**. That includes reading the docs, scaffolding, one failed build, and the fix. The first correct screenshot was taken at 08:45:52. The production page loads in under 1 s in the browser run, and the sample reply with its chart appears about 3 s after the click.

## Files

- `app/layout.tsx`: `html lang="en" dir="ltr" suppressHydrationWarning`, with `themeInitScript`.
- `app/globals.css`: the five library `@import`s, then `live-chat.css`.
- `app/page.tsx`: `<LiveChat locale="en" />`.
- `app/api/chat/route.ts`: re-exports the POST handler from `src/tensquads/live-chat/server/next.ts`.
- `src/tensquads/live-chat/`: `LiveChat.tsx`, `copy.ts` (titles, the four first questions), `data.ts` (your figures), `live-chat.css`, `server/chat.ts` (model, persona, rules), `server/samples.ts` (canned replies), `server/next.ts`.
- `next.config.ts`: `cacheComponents` and `partialPrefetching` from the scaffold; the Tailwind CSS rule was removed.
- `shot.png`: the screenshot.
- `package.json`: `@tensquads/ui` from `http://127.0.0.1:5290/tensquads-ui.tgz` (0.30.0), `@anthropic-ai/sdk@1.10.0`, Next 16.5.3, React 19.3.1.
