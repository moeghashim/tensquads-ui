---
id: 001
title: The ask bar on every screen that has the dark button
milestone: v0.33-ask-bar-everywhere
category: component
priority: high
files: ["templates/**", "apps/preview/**", "packages/ui/src/react/AskBar/**", "packages/ui/src/react/ChatLauncher/**", "packages/ui/src/openui/**", "packages/ui/src/react/RecordTable/**", "packages/ui/src/styles/**", "README.md", "DESIGN.md", "llms.txt", ".agents/skills/tensquads-ui/**", "e2e/**", "package.json"]
---

PLAN.md D87. Moe, 2027-01-02: "Yes" to the ask bar in place of the dark "Ask Petra" button on the other screens. The owner types the question where they are, and the chat opens with it. No new public API in the package. One branch and one pull request on `main`.

## App shell
- [ ] `AppShell` draws `AskBar` last in its panel in place of `ChatLauncher`. New template prop `onAsk?: (question: string) => void`. Without `onAsk`, or when `current` is `"chat"`, there is no bar. Remove `showLauncher` and each use of it.
- [ ] The bar is centred in the content panel, not in the window: the side navigation takes its width from the start edge at 960 px and wider. Below that, it is centred in the window. Do this in `app-shell.css`, not with a new prop or a new library token.
- [ ] `links.chat` still shows **Chat** in the side navigation.
- [ ] `Products` takes `onAsk` and gives it to the shell. An open drawer, dialog or menu is above the bar. The last row and the end of the page scroll clear of the bar.
- [ ] Team board, list-detail and super admin had no dark button. They get no bar.

## The question arrives
- [ ] `ChatPage` takes `question?: string`. It sends it one time as the first new turn, also in React strict mode.
- [ ] In the gallery, a question from `app-shell`, `dashboard`, `list`, `settings` and `products` opens the chat template with the question. A question from `/dashboards/home` opens `/chat` with it, in place of the scripted opening. A replay or a second visit does not send it again.
- [ ] The question does not go in the URL. Use `sessionStorage` in the gallery and remove it after one read. If storage is blocked, the chat still opens. The template READMEs tell a host the same rule in one line.
- [ ] The chat does not pretend to know: an unknown question gets the sample answer of that page.

## Owner screens
- [ ] `/dashboards/home`: `AskBar` in place of the button, centred in the content panel. The number of waiting approvals stays in the title of its card. Remove the padding that was for the button.
- [ ] `owner-home`: `AskBar` in place of the header button and its dialog. A question still becomes a task for Petra at the end of the queue. The owner sees it: the new row scrolls into view above the bar, with reduced motion respected, and a screen reader hears one short status. Remove the data fields that are not used.

## Petra's Arabic name
- [ ] The name is بترا everywhere (Moe, 2027-01-02: "Yes"). Change the default label, the docs, the Arabic fixture and the tests of `ChatLauncher`, and each other place that says بيترا. Kept as they are: the recorded model replies in `ChatReply/replies/before/**` and in `dev/**`, because they are evidence.

## Found in review
- [ ] The selection bar of `RecordTable` fits a phone: at 390 px the count and **Clear** share the first row, the actions wrap below them from the start edge, and no button is wider than the bar or cuts its text. The long "Ask Alexandria to write descriptions" button spilled out before this change too.

## Docs
- [ ] DESIGN.md: one rule. `AskBar` is how an owner asks Petra on a page. A page with its own chat has no bar. `ChatLauncher` stays in the package for apps that use it; our screens do not use it. Correct the section "Chat launcher" and the squadmate size table.
- [ ] `AskBar.md` and `ChatLauncher.md` say the same. `AskBar.md` shows how to centre the bar beside a side navigation.
- [ ] Template READMEs, `template-catalog.ts` in both languages, `start.md`, `site-markdown.ts`, `check-page-links.ts`, `SKILL.md`, `llms.txt`.
- [ ] Version 0.33.0 in each place that names it.

## Proof
- [ ] Unit tests: the shell with and without `onAsk` and on `current="chat"`; `ChatPage` sends the question one time; owner home adds the task and says so.
- [ ] Change the existing specs to the new behaviour. One interaction test in `en` and light: a question from a template opens the chat and is in the conversation. At 390 px the last content of `/dashboards/home` is above the bar at the end of the page.
- [ ] One RTL check: at 1440 px the bar is inside the content panel and does not touch the side navigation. The layout of the bar is an overlap invariant, so a bounding box is right here.
- [ ] `pnpm run check`, `pnpm run check:next`, the matching specs and the smoke routes. Report each command and its exit code.

## Not in scope
- The TenSquads app. It needs its own approval.
- The look of `AskBar` and of `ChatLauncher`.
