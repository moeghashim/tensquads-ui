---
id: 005
title: A chat with maps works at the first try
milestone: v0.29-area-map
category: component
priority: high
files: ["packages/ui/src/react/Chat/**", "packages/ui/src/styles/chat.css", "packages/ui/src/react/AreaMap/AreaMap.md", "packages/ui/src/react/Suggestions/Suggestions.md", "apps/preview/scripts/**", "README.md", "llms.txt", "e2e/**"]
---

A fresh agent built a chat with maps from the public pages alone on 2026-12-25. It worked in 7 minutes. It found two faults in `ChatLog` and some gaps in the docs.

## ChatLog
- [x] The log follows the end until the reader scrolls up. Content that grows between a scroll of the log itself and its scroll event does not stop it. A map in a reply does this today. Scroll up pauses, and a return to the end resumes, as now.
- [x] A `ref` from the host reaches the log element. It is dropped today, with no type error. Check the other parts of `Chat` for the same fault.
- [x] Tests for both. The test for growth fails on the old code.
- [x] Suggestions directly above the composer inside `Chat` have the space of the comp. They do not touch the composer.

## Docs
- [x] The start page names `AreaMap` for places on a map.
- [x] `AreaMap.md` has one complete chat example: provider, `useChat`, `ChatReply`, and the literal `root = AreaMap(...)` lines for all places, a highlight and the gap.
- [x] The prompt example in `AreaMap.md` gives the model the facts that it needs to answer: id, name, opening hours, and the direction from `findAreaGap`. It says that the model repeats the direction and does not work it out.
- [x] `AreaMap.md` says that the host gives places and facts in the language of the reader, and shows one Arabic pin name.
- [x] `Chat.md` shows a full-height page with a header and a chat.
- [x] No new public API and no new dependency.
