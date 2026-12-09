---
id: 012
title: Agent-ready components (D31)
milestone: v0.15-agent-followable
category: library
priority: high
files: ["packages/ui/src/react/**", "packages/ui/src/openui/**", "e2e/**", "llms.txt", "README.md", ".agents/skills/tensquads-ui/SKILL.md"]
---

PLAN.md D31 and D61. This is `dev/milestones/v0.3-agent/001-agent-ready-components.md`, which was never built, updated to the current rules. Some controls already carry `data-agent-confirm`: ApprovalCard, WorkflowCard, BulkGeneration, SplitButton, AlertDialog and the gallery's step inspector. Finish the coverage and prove it.

Read `node_modules/@ui-sdk/react/docs/agents.md` in full and `.agents/skills/ui-sdk/references/agent-ready.md` before you start.

## Acceptance criteria

### Money and deletes need a person
- [ ] ApprovalCard's approve and reject buttons carry `data-agent-confirm` with a sentence built from the request, in both locales: the action label, the amount when present, and the task id (for example "Approve Issue refund of $42.00 for task T-1042"). Reject works the same way.
- [ ] Every delete, unpublish or other destructive action in the library carries `data-agent-confirm` that names the target. This covers the Inspector delete, WorkflowCard Delete and Unpublish, Canvas `onDelete` (declare the Canvas agent action `remove` with a confirm sentence), RecordTable row and bulk deletes, and any destructive Menu item that a component renders.
- [ ] RecordTable: an edit to a column of type money or price also needs a person. Document the rule in `RecordTable.md`.
- [ ] A test per control shows two things. Without `allow`, `agent.act` fails with the UI SDK "needs a person" result. With `allow`, the step carries the sentence.

### Readable snapshots
- [ ] A test renders each component page fixture with `createAgent()` and asserts that every snapshot entry has a non-empty `label` and that no entry is a bare id. Fix every component that fails.
- [ ] Canvas's `agent` key exposes `select`, `move`, `connect` and `remove`. Node arguments accept a node title or id. Titles match like UI SDK labels, and an ambiguous title is refused. Palette exposes `insert(kind)`. Their snapshot state lists node titles and connections, not only coordinates.
- [ ] The chat composer and the OwnerMessage answers stay ordinary actions with no confirm. A reply is not money.

### Docs
- [ ] A new section "Agent-ready screens" in README.md and the tensquads-ui skill covers:
  - how to add `@ui-sdk/react` as a direct dependency at the exact version `@tensquads/ui` pins (state it, and say how to find it after an upgrade);
  - creating the bridge in a client-only module, and registering WebMCP tools with `allow: (step) => !step.confirm`;
  - which actions need a person and why;
  - the snapshot rule for host components.
  It also explains the difference from the ui-sdk skill's default, which asks the person: the library refuses, and the host shows its own dialog.
- [ ] Each affected `X.md` lists its agent actions and its confirmations.
- [ ] `pnpm run check` passes.
