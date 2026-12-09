---
id: 014
title: Consumer docs an agent can follow end to end
milestone: v0.15-agent-followable
category: docs
priority: high
files: ["README.md", "DESIGN.md", ".agents/skills/tensquads-ui/SKILL.md", "llms.txt", "scripts/build-llms.mjs", "scripts/site-markdown.ts", "apps/preview/src/**", "packages/ui/src/**/*.md", "packages/ui/src/openui/**/*.md", "templates/*/README.md"]
---

After tasks 002, 003 and 012. PLAN.md D61. This task fixes every doc gap from the three fresh-agent tests that no earlier task covers. Each fix states a fact that an agent can act on.

## Acceptance criteria

### Setup in a new app (README, skill, Get started page)
- [ ] A "Next.js App Router" section covers:
  - the install line and the pin;
  - the CSS import order, with `base.css`;
  - fonts;
  - `lang`, `dir` and `data-theme` on `<html>`, with `themeInitScript` in a server layout;
  - which imports are client files and which are safe in a server component;
  - `SquadmatePortraits` with `tensquads-ui copy-portraits`;
  - copying a template, with its sibling folders;
  - images in copied templates (the onboarding menu imports `.webp` files as URL strings, which is Vite behaviour; say what to change for Next.js, or change the template to work in both);
  - a complete `app/api/chat/route.ts` example.
  Keep the existing Vite and Worker path.
- [ ] The OpenUI server docs cover:
  - every option of `buildSystemPrompt` (including `persona` and `extra`);
  - `createAnthropicProvider` with `model` and `maxTokens`;
  - that `readOpenUIRequest` returns `locale` and that `useChat` posts it (the examples use it instead of a hard-coded locale);
  - how to steer the model toward named components.
- [ ] The docs state which Node versions a consumer app may use. The repo's own Node 26 rule is for working on the repo. Check the real lower bound by building the Next.js fixture on it.
- [ ] `ThemeToggle.md` shows the Next.js setup next to TanStack Start.

### Indexes
- [ ] The repo `llms.txt` and the live `/llms.txt` list the same things, in the same order: start-here docs (README setup, DESIGN.md, the skill), components, templates, foundations and guides. The README says what each file is for.
- [ ] The Markdown twins match their HTML pages (the README claims this). The task 004 heading test covers templates. Extend it to foundations and guide pages.

### Stale or wrong lines (fix each one; line numbers are from `bd2369b0`)
- [ ] README.md: the Motion page and Credits paragraphs are printed twice (about lines 123 to 129).
- [ ] DESIGN.md:
  - "Library icons" now names `@tensquads/ui/icons` with the import line;
  - document `--ts-chart-accent` in the chart rules, and remove the raw purple scale names from the chart docs;
  - the agent label "Running" is "Running skill" (`squadmates/roster.ts`);
  - the "Onboarding.dc.html" links (about lines 8, 100, 218 and 234) point to an unrelated sign-up screen, so fix them or replace them with the onboarding template.
- [ ] `WebsiteBuildFrame.md` points consumers to gallery source for the translation pattern. Put the example in the doc.
- [ ] Search every `X.md`, README, DESIGN.md and the skill for links or "see the source" pointers into `apps/preview/src` or `packages/ui/src` that teach an API. Replace each one with the example itself.

### General
- [ ] `pnpm run docs` and `pnpm run check` pass. The Get started page smoke routes pass in both locales.
