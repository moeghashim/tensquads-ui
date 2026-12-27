---
id: 004
title: A live chat in one command
milestone: v0.30-chat-ui
category: template
priority: high
files: ["templates/live-chat/**", "apps/preview/**", ".agents/skills/tensquads-ui/SKILL.md", "README.md", "llms.txt", "e2e/**"]
---

- [ ] `npx tensquads-ui add live-chat` writes a chat page and its server route. The page has a header, the log, first questions, the composer, stop, retry and the error state, in both languages and themes. It fits the full height and a phone.
- [ ] The route is `createChatHandler` with sample store data. It works in Next.js and in a Worker without a change to the page. Without a key it streams the sample reply, so an agent sees UI in the chat before it has a key.
- [ ] An approval and a form send the choice as the next turn, and the block locks.
- [ ] `/start.md` has a part "A chat that draws UI" of 15 lines or less: the command, the key, where to put the data. `llms.txt`, the skill and Get started say the same.
- [ ] The gallery page of the template shows it with recorded replies. It asks no model.
- [ ] A person who builds with another model finds how to write a provider in one short example.
