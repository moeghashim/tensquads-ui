# Notes: burger shop chat on `@tensquads/ui` 0.29.0

## Run it

```sh
npm install
npm run build && npm start -- -p 3123     # no key: canned replies
ANTHROPIC_API_KEY=... npm start           # real model
node check.mjs                            # browser check against :3123 with no key; rewrites shot.png
```

Without a key the three suggested questions work in both languages (sales, refund, buns form).
Anything else gets a "demo mode" reply.

**Not tested: a real model.** There is no key on this machine. The server path was run against a
local stand-in for the Anthropic API, which confirmed the request (model, parameters, shop data,
action turn as text). Whether the model writes good OpenUI is unverified.

## How long the first correct render took

Measured from the creation of the project folder, so approximate:

- About 3 min 15 s to the end of the first browser run. It looked right but logged console errors.
- About 3 min 50 s to the end of the first run with no errors.

## Pages read

Site: `https://tensquads-ui-preview.moe-678.workers.dev`

| Page | How much |
| --- | --- |
| `/` | by a helper agent |
| `/llms.txt` | all |
| `/llms-full.txt` (1.6 MB) | helper read the first 40k characters; I only searched its headings and a few terms |
| `/get-started.md` | all |
| `/components/Chat.md`, `ChatReply.md`, `BarChart.md`, `StatTile.md`, `Form.md`, `ApprovalCard.md` | all |
| `github.com/moeghashim/tensquads-ui/.../openui/TensquadsRenderer.md` | by the helper |

Downloaded but not read: `/start.md`, `/chat.md`, `/templates/chat.md`.

## Files opened in `node_modules`

All under `@tensquads/ui/` (`dist` means `packages/ui/dist`).

| File | Why |
| --- | --- |
| `package.json` | see the export paths |
| `dist/openui/server/*.d.ts` | signatures of `buildSystemPrompt` and the stream helper |
| `dist/openui/server/request.js` | does the server accept `useChat`'s `action` turns? |
| `dist/openui/server/providers/anthropic.js` | default model and request parameters |
| `dist/openui/server/index.js` | what goes into the system prompt, how streaming fails |
| `dist/react/Chat/useChat.js` | how actions are sent, whether history is trimmed |
| `dist/react/{Suggestions,ChatReply,PageHeader}/*.d.ts` | prop names |
| `dist/react/BarChart/BarChart.js` | one search, to confirm where the `match` crash came from |
| `templates/chat/README.md` | how the chat template wires things |

I also listed some folders, and imported `buildSystemPrompt` to print the prompt's component signatures.

## Errors and wrong props I had to fix

No prop or type errors: the first `next build` passed.

1. **BarChart crashed while streaming.** `TypeError: Cannot read properties of null/undefined (reading 'match')`,
   many times per reply. A half-received point has no `label`, and `BarChart.js` calls `label.match`.
2. **Forms submitted junk fields.** After a streamed form, the action values held `"Buns to"`, `"quant"`
   and `"de"` beside the real names: controls register under half-received names. The model would have
   received them, and my reply showed "200, 200, 200, Tomorrow, Tomorrow, Tomorrow".
   - Fix for 1 and 2 (`completeLines` in `app/trim.ts`): while an `openui` block is open, give
     `ChatReply` only complete lines. This is a workaround; the library should handle both.
3. **Empty grey pill on cards** (my mistake). I passed `""` for Card's `count`; `null` hides it.

Avoided after reading the code (each would have failed later):

- `useChat` sends the whole history, but `readOpenUIRequest` rejects more than **12 turns** or **16 KB**.
  With the documented wiring a chat breaks after a few exchanges. The app trims in a custom transport.
- `ApprovalCard` `amount` and `limit` are always **US dollars**. Passing 142 would be wrong twice
  (unit and scale), so the SAR amount is in the card text and the prompt forbids both fields.
- `createAnthropicProvider` always sends `thinking: {type: "disabled"}`. Current Opus and Sonnet
  models reject that, so only a Haiku-class model is safe. The app uses `claude-haiku-5-5`.

## Unclear or missing in the docs

- The 12-turn and 16 KB limits are not in the pages I read, and `useChat` does not mention them.
- Nothing I read says how to stream `BarChart` or `Form` safely.
- The Next.js example is one-shot server code plus a layout. I found no complete Next.js chat page
  joining the route, `useChat`, `ChatReply` and a language switch.
- How an action turn reads to the model (server turns it into a sentence plus JSON) is not in the
  pages I read. It matters for prompts and for any mock.
- The Anthropic provider's model restriction and its lack of prompt caching are not mentioned.
- `buildSystemPrompt({ mode: "chat" })` builds a prompt of about **122,000 characters** (every
  component with its JSON schema), sent uncached on each turn. It also contradicts itself: it says
  chat replies are Markdown with fenced blocks, then "Your ENTIRE response must be valid openui-lang
  code — no markdown". I added a line in `extra` to settle it. No way to pick a component subset is
  documented.
- Positional OpenUI arguments: how to skip an optional one (`null`, `""` or omit) is not explained.
- `ApprovalCard`: no other currency. The `$` behaviour is stated on its page but not in the quick start.
- The action pill shows only the button label ("Approve"), with no subject.
- `BarChart` has no `formatValue` in OpenUI, so a stream cannot set currency or number format.
  English ticks read `10000`, Arabic ones `١٠٬٠٠٠`.
- `llms.txt` says a chart draws only when in view; a full-page screenshot needs a scroll first.
- The docs say the release tarball builds nothing on install; npm 11 still warns that the package
  has a `prepare` script.

## Choices in this app

- Switching language changes the interface and new replies. Earlier replies stay as written.
- `typescript` is pinned to 5 (npm installed 7 by default; I did not try it with Next). I set
  `strict: true` in the generated `tsconfig.json`.
- Approve, decline and submit only record a choice. No money moves and nothing is ordered.
