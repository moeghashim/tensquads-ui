# v0.30-chat-ui

PLAN.md D83. Moe, 2026-12-27: "make this project extremely easy for ai agents to use and generate ui. If the tech gets complex ask Astra 6.3 medium to review before making a PR", then: "Most importantly is to generate ui elements in the chat."

## What the test found (2026-12-27)

14 questions of a store owner (`evidence/cases.mjs`), 9 in English and 5 in Arabic, one try each, with `buildSystemPrompt({ mode: "chat" })` of v0.29.0. Models: Claude Haiku 5.5 (the default of the library) and Claude Sonnet 5.6, both at low effort, through the Claude command line tool. The replies are in `evidence/replies-before/`.

| # | Finding | Evidence |
|---|---|---|
| P1 | One question costs about 49,000 input tokens before the model writes. The prompt is 121 KB. It lists every component two times: as a signature (27 KB) and as a JSON schema (92 KB) | `buildSystemPrompt` |
| P2 | The prompt never says how to skip an optional argument. A model puts a list where the subtitle goes, and the reader sees nothing | Sonnet `delivery-en` |
| P3 | The prompt does not say which component answers which question. A decision became a banner | Haiku `refund-en` |
| P4 | The signature of `BarChart` says `highlight?: any`. The value is a pair of numbers. A model cannot know it | Our own first draft had the fault 6 times |
| P5 | The examples of the prompt name `Example`, which is not a component | `PROMPT_TEXT` |
| P6 | `createAnthropicProvider` always sends `thinking: disabled`. The API rejects it for Claude Sonnet 5.6 and Opus 5.6 | Claude API reference, 2026-12 |
| P7 | A reply stops at 1,024 tokens. A morning report needs more | Size of the replies |
| R1 | A Markdown table shows as raw text with bars | Haiku `refund-en`, Sonnet `report-en` |
| R2 | A block with a fault disappears. The reader gets no sign of it | Sonnet `delivery-en` |
| R3 | A chart in a `stat-grid` Card shares a row with a tile. The tile grows, the chart is cut | Sonnet `report-ar`, draft Haiku `sales-en` |
| R4 | A Card with tiles looks torn in a chat: a white header over a grey body | every `sales` reply |
| R5 | `CurrencyInput` has no visible label. Labels in a form sit beside some fields and above others | every `delivery` and `product` reply |
| R6 | A highlighted row of `Bars` says "You", also for a dish | `dishes-en` |
| R7 | An empty text as an argument draws an empty grey pill | Sonnet `sales-en`, `report-en` |
| R8 | The axis of `BarChart` says 10000, not 10,000 | every chart |

A fresh agent (Claude Sonnet 5.6, medium) also built a live chat from the public pages alone (`evidence/fresh-agent-before.md`). It had a first correct render after about 4 minutes, opened 10 files of the package in `node_modules`, and found more:

| # | Finding |
|---|---|
| F1 | A chat stops after about six exchanges. `useChat` sends the whole history, and `readOpenUIRequest` rejects more than 12 turns or 16 KB |
| F2 | A form that streams in registers fields under half names, and submits them |
| F3 | `BarChart` throws many times while its points stream in |
| F4 | After an approval the user turn says only "Approve", not what was approved |

A first draft of a short prompt (`evidence/draft-prompt-*.txt`) took the input to about 5,400 tokens, and both models then chose the right component for all 14 questions. The drawing faults stay. They are task 003.

## Targets (same 14 questions, same two models, new replies, `005-accept.md`)

| Measure | Before | Target | Result (2026-12-27) |
|---|---|---|---|
| Input tokens for a question, with the store data | about 49,000 | 7,000 or less | about 5,900 |
| Replies with a block that has a parse or schema fault after the repair of task 003 | 2 of 28 | 0 | 0 |
| Replies in which a part disappears without a sign | 1 of 28 | 0 | 0 |
| Decisions shown as something else than an approval | 1 of 2 | 0 | 0 |
| Fields without a visible label | all price fields | 0 | 0 |
| Code for a server route of a chat | about 35 lines | 10 or less | 10 or less |
| Exchanges before a chat with the documented wiring stops | about 6 | no limit | no limit |
| A fresh agent builds a live chat: faults of the library that it works around | 4 | 0 | 0 |
| The same: files that it opens in `node_modules` | 10 | 0 | **6 of this library, missed** |

The fresh agent (Claude Sonnet 5.6) ran two times after the change. After 004 it needed 177 seconds instead of 312, and opened 7 files. With the final package it needed 162 seconds and had its first correct render after about 1:30 instead of 3:15 minutes. It had no wrong prop, and still opened 6 files of this library to check the default model, the text for the model and the options of the route. Claude Haiku 5.5 needed 298 seconds instead of 530, and opened 5. Their notes are in `evidence/fresh-agent-final-*.md`.

Two weak spots stay. Claude Haiku 5.5 wrote its delivery questions as a text list and not as a form in 1 of 3 runs. One of its Arabic reports had one English sentence. No test called the API through `createAnthropicProvider`, because this machine has no key.

## Shared rules for every task

- Read AGENTS.md, PLAN.md (§7, §8, §11, §12, D8, D15, D20, D22, D23, D39, D47, D49, D61, D63, D74, D76, D81 and D83 in full), DESIGN.md sections 1 to 4.5, this README and the task file.
- The builder is Claude Sonnet 5.6 at medium effort (D74). Work only in the worktree that the orchestrator gives you (D39).
- Do not push and do not run `no-mistakes`. Sign off every commit. Do not amend or rebase.
- Never edit PLAN.md, AGENTS.md, `dev/**`, `design/**`, `.claude/**` or `.agents/skills/ui-sdk/**`.
- No new dependency. The only new public API is what D83 names. Report `BLOCKED` with the question if a criterion needs more.
- A stream that works today works after the change. No signature loses or moves an argument.
- One source for each fact: signatures come from the schemas, never from a second list by hand.
- Tokens only, logical CSS properties, English and Arabic, light and dark. Tests follow D47 and D49. No pixel baselines (D20). No test calls a model.
- GPT-6.3 Astra at medium effort reviews 002 and 003 before their pull requests (Moe).

## Order

002 and 003 change different files and run at the same time. 004 follows both. 006 corrects what two fresh agents stumbled on. 005 (orchestrator) accepts and releases.

## Not in scope

- A component for a whole generated page. A program has one root, and no component stacks other components without a card. A chat does not need it, because a reply can hold many blocks. It is a question for Moe after this milestone.
- The TenSquads app. It needs its own yes from Moe.

## For a later task (from the final fresh agents)

- The answers of a form are keyed by the label for some fields and by the name for others, so an Arabic form has Arabic keys. A server cannot rely on them.
- `amount` of `ApprovalCard` is only in US dollars.
- The docs do not say that the live chat needs no portraits, and do not give the type of `rules`.
- `create-next-app` can leave a Tailwind rule in `next.config.ts` that breaks the CSS of the map. The error does not name the cause.
- The server page of `ChatComposer` draws two rows and then one.
