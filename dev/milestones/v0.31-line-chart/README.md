# v0.31-line-chart

PLAN.md D84 and D85. A store owner asks "How are we doing compared to last month?". Today the library has no chart for it: 31 columns are crowded, and two months in columns are hard to compare.

The look is in `comp/`: `chat-en-light.png` and `chat-ar-dark-390.png`. The figures in the comp are not exact dates; use true weekdays and month lengths in the samples.

## Shared rules

- Read AGENTS.md, PLAN.md (§7, §8, §11, §12, D8, D15, D20, D22, D23, D36, D39, D43, D47, D49, D61, D63, D74, D76, D83, D84 and D85 in full), DESIGN.md sections 1 to 4.5, this README and the task file.
- The builder is Claude Sonnet 5.6 at medium effort (D74). Work only in the worktree that the orchestrator gives you (D39).
- Do not push and do not run `no-mistakes`. Sign off every commit. Do not amend or rebase.
- Never edit PLAN.md, AGENTS.md, `dev/**`, `design/**`, `.claude/**` or `.agents/skills/ui-sdk/**`.
- No new dependency. The only new public API is what D84 names. The logo changes no API. Report `BLOCKED` with the question if a criterion needs more.
- Tokens only, logical CSS properties, English and Arabic, light and dark. Tests follow D47 and D49. No pixel baselines (D20). No test calls a model.

## Order

002, then 005. 003 and 004 are the doorway logo (D85). They do not touch the files of 002. 006 corrects the prompt after the check with two real models, and raises the version.

## Not in scope

- The TenSquads app. Petra has her own list of charts there. It follows after the release, as its own pull request.
- A whole generated page.
