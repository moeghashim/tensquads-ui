# v0.27-super-admin

PLAN.md D77. Moe, 2026-12-22: "We need to build the superadmin dashboard where it shows each restaurant or business that uses TenSquads. The super admin can access each store and view it as the owner. The superadmin should be able to see cost, servers running, slaes to dates, errors..etc"

The comp in `comp/` is the design. When this text and the comp disagree, this text wins. When both are silent, stop and report `BLOCKED`.

## What the page answers

1. Which store needs me now?
2. Is each store worth what it costs us?
3. What does its owner see?

## Screens

| Screen | Parts |
|---|---|
| Stores | Five totals: sales to date, plan revenue, cost this month, servers running, errors. "Needs you" list, worst first, one action per row. "Cost this month" by category. "All stores": one table with five views (Overview, Sales, Cost, Servers, Errors), search and sort |
| One store | Problem banner with its fix. Five totals. Sales for 14 days. Cost against what the plan pays. Servers with restart. Errors in groups. Who opened this store |
| View as owner | The owner's own workspace under an access bar, with a frame around the page. No cost or plan figure of ours shows here |
| Access log | Every visit: admin, store, time, mode, reason, length |

## Rules of the design

- "Sales" is money that the store earns. "Plan" and "Cost" are ours. A label never leaves this open.
- "View as owner" starts as view only (Moe, 2026-12-22). "Allow changes" needs a reason. Changes go on record under the admin's name.
- Each store has its own servers: Website, Squad, Database (Moe, 2026-12-22). A restart touches only that store.
- Servers of a paused store are off. They do not count in the totals.
- Health has one word per store, worst first: Stopped, Over cost, Trial ends, Healthy, Trial, Paused.
- Every total comes from the list of stores. No total is typed by hand.

## Not in scope

- Data sources, sign-in and permissions. This is a UI library (Moe, 2026-12-22: "This is a UI. Don't worry about it."). The template takes data and callbacks as props.
- The access bar only shows the mode. The host app must refuse writes on its server while the mode is view only. The docs say this.
- Changes in `moeghashim/tensquads` and `tensquads-platform`. In `tensquads`, `tasks/03-super-admin.md` answer 5 gives a super admin full owner rights and no log. That app needs its own task to follow D77.

## Shared rules for every task

- Read AGENTS.md, PLAN.md (§7, §8, §11, §12, D8, D15, D18, D20, D39, D43, D47, D49, D51, D71, D74 and D77 in full), DESIGN.md sections 1 to 4.4, this README and the task file.
- The builder is Claude Sonnet 5.6 at medium effort (D74). Work only in the worktree that the orchestrator gives you (D39).
- Do not push and do not run `no-mistakes`. Sign off every commit. Do not amend or rebase.
- Never edit PLAN.md, AGENTS.md, `dev/**`, `design/**`, `.claude/**` or `.agents/skills/ui-sdk/**`.
- No new dependency. The only new public API is in task 002.
- Tokens only, logical CSS properties, English and Arabic, light and dark. Tests follow D47 and D49. No pixel baselines (D20).
- All stores, people and figures are fictional. Emails use `example.com`.

## Order

Moe asked for a fast build on 2026-12-22, so the tasks start from the last v0.26 task before its release. 002 and 003 run side by side: 003 codes against the props in 002 and takes the branch of 002 when it is ready. 004 follows 003. 006 and 007 are separate and run at the same time. 005 (orchestrator) accepts and deploys, last.
