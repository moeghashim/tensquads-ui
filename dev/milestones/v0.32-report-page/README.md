# v0.32-report-page

PLAN.md D86. Machu studies the places near a store. Today the owner gets the answer as text in the chat. This milestone gives it a page and a PDF.

The look is in `comp/`:
- `report-en-light-1280.png` and `report-ar-dark-390.png`: the page. The ask bar floats at the bottom of the screen; a full-page picture shows it in the middle.
- `ask-bar-en-light.png` and `ask-bar-ar-dark-390.png`: the ask bar. Moe chose this design.
- `pdf-draft-en.png`: a first PDF. It has faults, and task 003 lists them.

## The one idea

The host fills the facts. The model writes the words. The page draws a part only when the facts for it exist. In the app, Machu already has the location, hours, rating, number of reviews and price of a place as data, and findings with the quotes that support them.

## Shared rules

- Read AGENTS.md, PLAN.md (§7, §8, §11, §12, D8, D15, D20, D22, D23, D36, D39, D43, D47, D49, D61, D63, D71, D74, D76, D81, D83, D84 and D86 in full), DESIGN.md sections 1 to 4.5, this README and the task file.
- The builder is Claude Sonnet 5.6 at medium effort (D74). Work only in the worktree that the orchestrator gives you (D39).
- Do not push and do not run `no-mistakes`. Sign off every commit. Do not amend or rebase.
- Never edit PLAN.md, AGENTS.md, `dev/**`, `design/**`, `.claude/**` or `.agents/skills/ui-sdk/**`.
- No new dependency. The only new public API is what D86 names. Report `BLOCKED` with the question if a criterion needs more.
- Tokens only, logical CSS properties, English and Arabic, light and dark. Tests follow D47 and D49. No pixel baselines (D20). No test calls a model.
- Sample data is invented and says so. Every figure in a sentence agrees with the data.

## Order

002 and 005 first; they do not touch the same files. Then 003, then 004, then 006.

## Not in scope

- The TenSquads app. It needs its own approval.
- A public link, an e-mail, or a PDF made on a server.
- A new look for `ChatLauncher`.
- A page that a model lays out.
