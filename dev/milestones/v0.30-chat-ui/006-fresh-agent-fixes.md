---
id: 006
title: What two fresh agents stumbled on
milestone: v0.30-chat-ui
category: template
priority: high
files: ["templates/live-chat/**", "packages/ui/src/openui/server/chat*", "packages/ui/src/cli/**", "packages/ui/src/react/StatTile/StatTile.md", "README.md", "apps/preview/**", "e2e/live-chat.spec.ts", "llms.txt"]
---

Runs before 005. Two fresh agents (Claude Sonnet 5.6 and Claude Haiku 5.5) built a live chat from the public pages alone, on 2026-12-27, with the package of task 004. Both had a correct page, with no build error and no library fault to work around. These points cost them time (`evidence/fresh-agent-after-*.md`).

- [x] **A click before hydration is lost.** The first questions and the composer are in the server HTML, so a fast person or a browser test clicks a dead button. The buttons are disabled until React has hydrated the page, with no layout shift. Use one small hook in the template with no extra render in an app without a server. A browser test clicks a first question directly after the page opens, with no wait of its own.
- [x] **The sample reply arrives in pieces.** `createChatHandler` streams the sample in small pieces in about one second, so a person sees the UI draw. It stops when the request ends. No timer at module scope. The first piece comes at once. Unit tests do not wait for real time.
- [x] **The log line about the sample comes one time** for each handler, not for each request.
- [x] **The same four first questions in both languages**: sales, orders, refund, product. The English product reply is recorded from Claude Sonnet 5.6 (`evidence/product-en.txt`). Delivery leaves the template. The types get simpler.
- [x] A suggestion inside a reply that equals a first question also takes it out of the row (Codex on #380).
- [x] **The template README answers what the agents looked for in `node_modules`**, short: the default model and how to choose another one and its `effort`; what the model is told about the UI, with the link; how an approval or a form reaches the model, with one example sentence; that the sample replies and `data.ts` hold an invented store and must be replaced together; that the server checks an approval against its own record.
- [x] **A short check with Playwright** in the template README, 12 lines or less: ask a first question, wait for the chart, read a figure of a `StatTile` by its accessible name, take a picture. The same code runs in our browser test, so it stays true. `StatTile.md` says in one line how a test reads the figure.
- [x] **One place for the styles in Next.js.** The command prints the same way as Get started and the README. Get started and README stay the source.
- [x] The README example of a custom route passes `mode: "chat"`.
- [x] `start.md` stays at 5 KB or less. `pnpm run check` passes.
