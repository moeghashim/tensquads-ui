---
id: 004
title: Team board template
milestone: v0.5-team-board
category: preview
priority: high
files: ["templates/**", "apps/preview/**", "e2e/**", "DESIGN.md", "llms.txt"]
---

Moe approved the comps on 2026-12-01 (`apps/preview/.impeccable/mocks/team-board/`). Decisions: on phones the run timeline opens as a bottom sheet when a run is tapped; AvatarStack shows a presence dot on every avatar. Starts after task 003. Built only from the library.

## Acceptance criteria
- [ ] `templates/team-board/`: the thread, the members with presence, AgentRuns in messages, and the live work pane, from sample data. The template takes plain data and emits actions; it knows nothing about a server.
- [ ] `/templates/team-board` with Copy source, Copy styles, a GitHub link and a Markdown twin. DESIGN.md names it under page layouts.
- [ ] Both locales and themes, no overflow at 390 px, axe, keyboard use of the thread and composer. `npm run verify` passes.
