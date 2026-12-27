# Notes

## Run

```sh
npm run build && PORT=3217 npm run start
node check.mjs            # in a second terminal; rewrites shot.png, other shots go to test-shots/
```

For real answers, put `ANTHROPIC_API_KEY=...` in `.env.local` and restart.

The model is `claude-opus-5-6` (`src/tensquads/live-chat/server/chat.ts`). The library's default is `claude-haiku-5-5`, which costs much less.

## Time to first correct render

About 1 min 45 s, from the first request to the docs site to the end of the first Playwright run that rendered the figures and chart correctly. It is an upper bound: it includes install, build and the whole test script. The first build and the first browser run both passed.

## Pages read

- `/` (the HTML home page; only the first 2 KB, which points to `/start.md`)
- `/start.md`
- `/get-started.md`
- `/templates.md`
- `/templates/live-chat.md`

Through the package's CLI:

- `npx tensquads-ui add live-chat` and its printed steps
- The copied `live-chat/README.md` (first 2 KB only; it matches the template page)
- `npx tensquads-ui docs ApprovalCard`, `Form`, `BarChart` (BarChart cut off near the end of its prop tables)
- `docs ChatReply` was run but I did not read its output

## Files opened in node_modules

All under `@tensquads/ui`.

| File | Why |
| --- | --- |
| `package.json` (first 90 lines) | See the version and export paths |
| `packages/ui/dist/openui/server/anthropic.js` | Look for the default model. It only re-exports |
| `.../openui/server/providers/anthropic.js` | Default model, effort, thinking, timeout |
| `.../openui/server/chat.js`, `chat.d.ts` | Whether the canned reply is streamed, and what `sample` receives |
| `.../openui/server/request.js` | How an approval or a form reaches the model |
| `.../openui/server/prompt.js` (first 150 lines) | What the model is told it can draw |
| `.../openui/server/stream.js` (first 60 lines) | How the response is streamed |

I also listed the `dist` folders.

## Wrong props and errors

No wrong props, type errors, build errors or browser console errors from the library.

My own slips:

- `npx --no-install playwright` failed because Playwright was not a dependency. I installed it as a dev dependency.
- The first test run saved `shot.png` to a temporary folder. I fixed the path and ran it again.

## Unclear or missing in the docs

1. **The canned reply is not streamed in pieces.** The docs say the route "streams a sample reply", but `createChatHandler` yields the whole string as one chunk. `server/next.ts` now splits it.
2. **The default model is not named** on the pages I read. I found it in `providers/anthropic.js`.
3. **`data.ts` does not drive the sample replies.** "Put your data in `live-chat/data.ts`" is true only with a key. `samples.ts` holds another store's numbers, names and refund reason, so I rewrote it to read `data.ts`.
4. **The action sentence is internal.** To answer an approval without a model, `samples.ts` matches the English or Arabic sentence that the server builds. I did not find that format documented on the pages I read.
5. **`ApprovalCard` money is US dollars only** (`amount`, `limit`). For SAR, leave them out and write the amount in the title.
6. **OpenUI arguments are positional.** I copied `Card(..., null, null, null, "stat-grid")` from the example without seeing Card's signature.
7. **Two setups for styles.** The `add` output says to import the CSS in `layout.tsx`; Get started says `@import` in `globals.css`. I used `globals.css`.
8. **Portraits in Next.js.** Get started asks for `copy-portraits` and `SquadmatePortraits`; the `add` output does not. I did both. I did not check whether this chat needs them.
9. **The template's Arabic and English questions differ** (`delivery` in English, `product` in Arabic).
10. **`StatTile` digits pollute `innerText`** (each rolling digit holds 0 to 9). This can confuse text-based tests.
11. **Seen on a 390 px Arabic screen:** the longest figure in a tile is drawn smaller than the others.
12. **No refusal fallback option** in the built-in Anthropic provider. A refusal returns an error to the chat.

npm 11 also skipped the install scripts of `@tensquads/ui` and `@openuidev/lang-core`. Nothing broke.

## Checked

| Check | Result |
| --- | --- |
| `npm run build`, `tsc --noEmit` | Pass |
| Sales question without a key: figures and chart | Pass (`shot.png`) |
| Canned reply arrives in pieces | Pass (28 chunks) |
| Approve, decline and form submit go back as the next turn, and the block locks | Pass |
| English at 1440 px light; Arabic right-to-left at 390 px dark | Pass, no horizontal scroll |
| With a key, against a local stand-in for the API: model, effort, shop data, streaming | Pass |

## Not checked

- **No real Claude reply.** There is no key here, so the UI a real model draws is untested.
- English dark, Arabic light, and the other width for each language.
- **Nothing acts on an approval.** No money moves. Before connecting payments, check the request on your server: `approvalId` and `contentHash` are text the model wrote. The route also has no sign-in.
