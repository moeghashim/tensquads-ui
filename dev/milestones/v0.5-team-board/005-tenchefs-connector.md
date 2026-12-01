---
id: 005
title: tenchefs connector
milestone: v0.5-team-board
category: preview
priority: medium
files: ["templates/team-board/**", "apps/preview/**", "package.json", "package-lock.json", "e2e/**"]
---

Starts after task 004. `@ai-hero/cookout/sdk` is a dev dependency of `apps/preview` only (D37). Do not change the tenchefs repository.

## Acceptance criteria
- [ ] `templates/team-board/tenchefs.ts` turns the SDK's live events into the template's data, and the template's actions (post, reply, react, mention) into SDK calls.
- [ ] The site keeps sample data. A live mode turns on only in local development when a board URL and token are set in the environment. No token is committed or shown in the page.
- [ ] Unit tests use recorded events. The template README explains how to connect a local tenchefs board. `npm run verify` passes.
