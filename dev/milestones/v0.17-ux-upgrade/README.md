# v0.17-ux-upgrade

PLAN.md D63. Goal: people and coding agents reach the right part of the UI by task, try it in a small guided step, and copy exactly what they need. Moe approved the proposal and comps in `apps/preview/.impeccable/mocks/ux-upgrade/` (option A) on 2026-12-12.

## Shared rules for every task

- Read AGENTS.md, PLAN.md (§11, D8, D18, D20, D32, D36, D40, D45, D47, D49, D50, D51, D52, D61 and D63 in full), this README, the task file, and `apps/preview/.impeccable/mocks/ux-upgrade/proposal.md` before you start.
- The builder is GPT-6.3 Astra (D63). Work only in the worktree that Opus gives you (D39), on the branch Opus names. Run `pnpm install --frozen-lockfile` there and use the `PREVIEW_PORT` in your brief.
- Do not push and do not run `no-mistakes`. Opus runs the gate. Sign off every commit. Do not amend or rebase.
- Never edit PLAN.md, AGENTS.md, `dev/**`, `design/**`, `.claude/**` or `.agents/skills/ui-sdk/**`. You may edit `.agents/skills/tensquads-ui/SKILL.md`.
- Fixed (D63): the palette, page backgrounds, token values, fonts, type scale, logo, portraits and the public React API. Use tokens only and logical properties only. A new optional prop needs an open question first: stop and report it.
- English and Arabic are equal. Every new string has an Arabic version that reads naturally, with gender-neutral wording (D18). Never put "·" next to Arabic-Indic digits.
- Motion follows D36: CSS first, calm, and a fade under reduced motion. Movement that travels mirrors in RTL.
- Keyboard: every new control works with the keyboard. A popup or hint closes with Escape and returns focus to the control that opened it.
- Docs: update the Markdown twin and `llms.txt` (`pnpm run docs`) when a page gains content, so agents can follow it (D61). Use Simplified Technical English.
- Tests: assert state through roles, names, ARIA and `data-*` attributes. Interaction specs run once in `en` light (D47). Run the matching specs and the smoke routes you change (AGENTS.md "Commands"). No `toHaveScreenshot`, no retries, no raised timeouts, no fixed sleeps (D20, D49).
- Evidence: attach before and after screenshots at 1440 and 390 px, in `en` light and `ar` dark, for every page you change. Put them in the scratchpad folder your brief names, not in the repository.

## URL and ID contract (shared by 002–005)

- An example ID is a stable lowercase kebab-case slug, unique on its page, for example `edit-price`.
- A guided component example opens at `/components/<Name>?example=<id>`.
- A template stage opens at `/templates/<name>?stage=<id>`, for example `/templates/onboarding?stage=market`.
- The same ID is the heading anchor of that example or stage in the page's Markdown twin.
- Task 002 creates the gallery index of IDs and task phrases. Tasks 003 and 004 add their examples and stages to that index; they do not make a second index.

## Order

1. 002 (find by task, jump to a task) and 006 (demo guides) run in parallel.
2. 003 (guided examples) and 004 (template stages and stage guides) run in parallel after 002 merges.
3. 005 (Get started and the interactive home card) runs after 002.
4. 007 (Opus) closes the milestone: Moe reviews the screenshots, one fresh-agent check (D61), then the milestone PR to `main`.
