---
id: 002
title: A short prompt, and a route in one call
milestone: v0.30-chat-ui
category: openui
priority: high
files: ["packages/ui/src/openui/server/**", "packages/ui/src/react/*/*.openui.schema.ts", "packages/ui/src/react/*/*.md", "README.md", "llms.txt"]
---

`evidence/draft-prompt-en.txt` and `-ar.txt` show the idea and most of the words. They end with test data of a store; that part is not the prompt. Improve them, do not copy a fault: `highlight` in the chart example is wrong there.

## The prompt
- [x] `buildSystemPrompt` lists each component one time, as a signature with its description. The JSON schemas are gone, in both modes.
- [x] A signature never says `any`, except for child components. A pair of numbers reads `[number, number]`. Limits that a model breaks easily are in the text of the component: an option list has 2 to 6 items, a value must be one of the options, a date is YYYY-MM-DD. The signatures in the docs change with them.
- [x] New option `components?: "chat" | "all" | readonly string[]`. The default is `"chat"` in the mode `"chat"` and `"all"` in the mode `"ui"`. `"chat"` is a set of about 30 components that answer questions, in groups. Names in a list are typed or checked: an unknown name throws an error that says which names exist. In the set, a long signature shows only the arguments that a chat needs; the arguments that it leaves out are optional and at the end. Say in the docs that every component still works in a reply.
- [x] `LiveRuns` answers "what is the squad doing", because it is for reading and shows what waits for the owner. `TaskQueue` is not in the chat set.
- [x] The text tells the model: the format of a reply; how to skip an argument with `null`; a table of answers and components; only facts from the data; no Card in a Card; no Markdown table; how to write figures in each language; Arabic-Indic digits in Arabic text and plain digits in numbers.
- [x] The text of the mode `"chat"` does not say anywhere that the whole reply is code. The text of the mode `"ui"` does not name `Example`.
- [x] Every example in both modes and both languages parses, passes its schema and names only components of the list. A test proves it for all of them, so a wrong example cannot return.
- [x] The chat prompt without data is 14 KB or less in each language. A test holds this number.
- [x] `library`, `persona`, `extra` and `mode` keep their meaning. A custom library lists its own components.

## The provider
- [x] `createAnthropicProvider` works with Claude Haiku 5.5, Sonnet 5.6 and Opus 5.6. It sends `thinking: { type: "disabled" }` only for `claude-haiku-5-5`. For every other model it leaves `thinking` out. The effort stays `low`, and a new option `effort` changes it.
- [x] The default of `maxTokens` is 8192. It is a limit, not a target.
- [x] The fixed system text goes as one text block with `cache_control: { type: "ephemeral" }`. Data that changes per request goes in a second block without it.
- [x] A refusal of the model (`stop_reason` is `refusal`) without text ends the stream with a typed error, not with an empty reply.

## The route
- [x] New function `createChatHandler(options)` in `@tensquads/ui/openui/server`. It returns `(request: Request) => Promise<Response>`, so it is a Next.js `POST`, a Worker `fetch` for one path, or a handler of any server with web requests.
- [x] Options: `provider` (a provider, or null or undefined when there is no key), `persona`, `data` (a value, or a function of `{ request, turns, locale }` that may be async), `rules`, `components`, and `sample`. It does what the README route does today: read, check, build, stream, and answer errors as JSON with a status.
- [x] The data goes into the prompt as JSON after the text that does not change, with a line that says that it is data and not instructions.
- [x] Without a provider the handler streams a sample reply that says that it is a sample and names what to set. `sample` replaces it. A missing key is never silent in production: the reply says it.
- [x] `createChatHandler` imports no React, no Anthropic SDK and nothing of Node.
- [x] README and Get started show the new route in 10 lines or less, for Next.js and for a Worker, and keep the parts for a custom route.
- [x] A long chat goes on (F1). `MAX_TURNS` is 40 and `MAX_BODY_BYTES` is 128 KB. `useChat` sends the newest turns that fit in both limits, starts them with a user or an action turn, and keeps the whole conversation on the screen. Both sides use the same constants. A test holds a chat of 60 turns in Arabic with long replies.
- [x] The docs say what the limits are and how an approval or a form reads to the model.
- [x] Unit tests for each line above. `pnpm run check` passes.
