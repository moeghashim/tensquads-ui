# v0.26-agents-and-delight

PLAN.md D76. Moe, 2026-12-22: "Go above and beyond to make it easy for any ai agent to use this UI and make it delightful for people to see and use."

v0.15 (D61) proved that an agent can rebuild any part. This milestone makes it easy and fast, and gives the gallery the same care as the product.

## What the fresh agent found (2026-12-22)

A Claude Sonnet 5.6 agent got only the gallery link and built a coffee shop dashboard. It worked on the first build. Its log shows the cost. Its context held some notes about this repository, so a real first visit is a little harder.

| # | Finding | Evidence |
|---|---|---|
| B1 | A template cannot be taken from the site as files | The agent wrote a script to cut the files out of Markdown. `/templates/onboarding.md` is 361 KB |
| B2 | 31 component pages have no `tsx` example, `ApprovalCard` and `AgentRun` among them | Count of `packages/ui/src/react/*/*.md` |
| B3 | `ApprovalCard.md` cuts a type short with `...`; the squad entry of `Sidebar` has no list on the shell page | The agent read three `.d.ts` files |
| B4 | No short start. `llms.txt` is 66 KB, the guide 66 KB, `llms-full.txt` 1.3 MB | Sizes on the live site |
| B5 | Common entry points return 404 with an HTML page: `/AGENTS.md`, `/skill.md`, `/sitemap.xml` | Probe of the live site |
| B6 | Templates carry sample content that reaches the app: a real person's name, links that go nowhere | The agent's first render |
| B7 | The mobile menu of `Sidebar` shows a strip in a second tone; the mobile bar shows "Workspace navigation" and not the shop name | The agent overrode an internal class |
| B8 | No Vite recipe for a language and theme that change while the app runs. `engines` says Node 26, the docs say 20.20 | The agent's log |
| B9 | The gallery home is still and says little about the squad. On a phone the install box is wider than the page margins | Live screenshots at 1440 and 390 px |

## Targets (same test, same model, `006-accept.md`)

"Claude" is Sonnet 5.6, the model of the first test. "GPT" is Astra 6.3. Both started outside this repository, with only the link of a review build. Final round: 2026-12-22, a28eb125.

| Measure | Before | Target | Claude | GPT | Met |
|---|---|---|---|---|---|
| Text the agent read | about 105 KB | 40 KB or less | about 29 KB | about 22 KB | yes |
| Pages opened | 19 | 8 or fewer | 2 | 2 | yes |
| Files opened in `node_modules` to learn an API | 5 | 0 | 0 | 0 | yes |
| Faults to fix by hand in what it copied | 5 | 0 | 0 | 0 | yes |
| Component pages without a complete example | 31 | 0 | 0 | 0 | yes |

"Text the agent read" counts pages, command output and the template files that `add` wrote. It does not count the parts of the home page (183 KB) that an agent downloaded and did not open, and not the build warnings.

## Shared rules for every task

- Read AGENTS.md, PLAN.md (§7, §8, §11, §12, D15, D20, D31, D32, D36, D39, D47, D49, D61, D63, D74 and D76 in full), DESIGN.md, this README and the task file.
- The builder is Claude Sonnet 5.6 at medium effort (D74). Work only in the worktree that the orchestrator gives you (D39).
- Do not push and do not run `no-mistakes`. Sign off every commit. Do not amend or rebase.
- Never edit PLAN.md, AGENTS.md, `dev/**`, `design/**`, `.claude/**` or `.agents/skills/ui-sdk/**`.
- No new dependency, secret, token or service. The only new public API is the commands in task 002. Report `BLOCKED` with the question if a criterion needs more.
- One source for each fact. The site, the package, the index and the commands read the same files; nothing is written twice by hand.
- Tests follow D47 and D49. No pixel baselines (D20).
- Not in scope: the logo. Moe chooses it separately.

## Order

002 and 003 change different files and run at the same time. 004 follows 003. 005 starts after v0.25 is merged. 006 (orchestrator) accepts and deploys.

Added after the plan: 007 to 010 from reviews and the first agent rounds, 011 to 013 from later rounds, 014 from the acceptance check.
