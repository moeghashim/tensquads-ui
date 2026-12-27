# Notes

## Time to first correct render

About **1.5 minutes**: first request to the library site at 14:43:05 UTC, sales figures and chart rendered in
Chromium at 14:44:34 UTC (27 Dec 2026). That first browser render was correct; I confirmed it from `shot.png`.
The time includes scaffolding Next.js and installing packages. It does not include the later checks or these notes.

## Pages read on http://127.0.0.1:5290

1. `/` (only the start of the HTML, which points to `/start.md`)
2. `/start.md`
3. `/get-started.md`
4. `/templates.md`
5. `/templates/live-chat.md`

No component pages, `llms.txt` or `components.json`.

## Files opened in node_modules

| File | Why |
| --- | --- |
| `@tensquads/ui/package.json` (first 80 lines) | To find where the built files are |
| `@tensquads/ui/packages/ui/dist/openui/server/providers/anthropic.js`, `.d.ts` | To see the default model and what the request sends, before choosing a model |
| `.../openui/server/anthropic.js`, `anthropic.d.ts`, `index.d.ts` | Printed together with the above; the public exports |
| `.../openui/server/chat.js` | How `rules`, `data` and `sample` reach the model |
| `.../openui/server/prompt.js` (first 120 lines) | Which components the model is told it can draw |
| `next/dist/docs/app/getting-started/route-handlers.md` (first 60 lines) | The scaffold's `AGENTS.md` says to read the bundled docs first |

I also listed directories under `@tensquads/ui` and `next/dist/docs`.

## Wrong props and errors I had to fix

- **Wrong library props: none.** `next build` and `tsc --noEmit` passed the first time, and the browser console
  had no errors or warnings.
- Two wrong path guesses while reading `node_modules`: `@tensquads/ui/dist` (it is `packages/ui/dist`) and
  Next's `01-app/01-getting-started` (it is `app/getting-started`).
- One command exited 1 only because it `cat`-ed files that did not exist. Nothing had failed.

## Unclear or missing in the docs

"Missing" means not on the five pages above. A component page or the GitHub README may cover some of it.

1. **Theme after reload.** The steps printed by `add live-chat` do not mention `themeInitScript`. `/get-started.md`
   does. I added it.
2. **Portraits.** `/get-started.md` tells every Next.js app to copy portraits and add `SquadmatePortraits`.
   The chat template does not say whether it needs them. I left them out and saw nothing broken.
3. **Sample data is invented and spread across two files.** `data.ts` and `server/samples.ts` hold customer
   names, an earlier week's total and a refund limit. The page does say to replace both together. Changing the
   data means hand-writing OpenUI Lang in two languages.
4. **OpenUI Lang signatures** are positional (`StatTile("…", "…", null, null, "…")`). The pages I read show
   examples but not the argument names. I copied the shapes from the template's samples.
5. **`rules`** is named as a `createChatHandler` option, but its type is not given. `chat.js` shows a string or
   a list of strings.
6. **Form values are keyed by label** for `CurrencyInput`, `Select` and `Switch`: the request body had
   `"Price"` and `"Category"`, while the text field used `"name"`. In Arabic those keys will be Arabic, so
   server code cannot rely on them. I did not find this documented.
7. **Provider limits.** The template page gives the default model and effort. It does not mention the 30 s
   timeout, the single retry or that there is no option for refusal fallbacks.
8. **Install.** `/get-started.md` says the release "is already built, so the install builds nothing", yet npm
   warned about an unapproved `prepare` script (`node scripts/build.mjs`) in `@tensquads/ui@0.30.0`. The app
   worked without approving it.
9. **Next.js leftovers.** `add` also writes `vite.js`, `vite.d.ts` and `worker.ts`. I deleted them.

## What I changed from the template

- Replaced the invented data and canned replies with only the data given. The canned "orders" reply shows the
  count of 4 and no order list, because there are no order details.
- Model set to `claude-opus-5-6` at `low` effort (the library default is `claude-haiku-5-5`, which is much
  cheaper if cost matters).
- Added rules telling the model not to invent facts and not to claim that money moved.
- Renamed the assistant from "Petra" to "Shop assistant"; removed the Next.js starter styles and fonts.

## What was checked, and what was not

Checked with Playwright against `next start` with no key: the sales question (figures and chart), approve,
form submit, both sent back as the next turn; Arabic right-to-left at 390 px; a dark Arabic approval; no
horizontal scroll at 1440 px (English) or 390 px (Arabic).

With a fake key and a local stand-in for the Anthropic API: the route sent `claude-opus-5-6`, the rules and the
shop data, and streamed the reply back.

**Not checked:** a real Claude reply. There is no API key here, so whether the model writes valid UI for this
data is untested. Also not checked: Decline, English at 390 px, and dark mode in English.

## Before real use

The route has no sign-in, so anyone who can reach it can spend your API credit. Approving a refund only tells
the assistant; nothing is refunded.
