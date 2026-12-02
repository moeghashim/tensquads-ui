---
id: 005
title: tenchefs connector
milestone: v0.5-team-board
category: preview
priority: medium
files: ["templates/team-board/**", "apps/preview/**", "package.json", "package-lock.json", "e2e/**"]
---

**Deferred** by Moe on 2026-12-01 ("Tenchef for later"). Tasks 001 to 004, 006 and 007 are merged; this milestone stays active until this task is done or Moe drops it.

Moe approved the comps on 2026-12-01 (`apps/preview/.impeccable/mocks/team-board/`). Decisions: on phones the run timeline opens as a bottom sheet when a run is tapped; AvatarStack shows a presence dot on every avatar. Starts after task 004. `@ai-hero/cookout/sdk` is a dev dependency of `apps/preview` only (D37). Do not change the tenchefs repository.

## Acceptance criteria
- [ ] `templates/team-board/tenchefs.ts` turns the SDK's live events into the template's data, and the template's actions (post, reply, react, mention) into SDK calls.
- [ ] The site keeps sample data. A live mode turns on only in local development when a board URL and token are set in the environment. No token is committed or shown in the page.
- [ ] Unit tests use recorded events. The template README explains how to connect a local tenchefs board. `npm run verify` passes.
