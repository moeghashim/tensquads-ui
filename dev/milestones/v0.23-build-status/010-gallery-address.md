---
id: 010
title: Change the gallery address to the 10claws account
milestone: v0.23-build-status
category: docs
priority: high
files: ["scripts/documentation-index.mjs", "apps/preview/scripts/**", "apps/preview/src/**", "apps/preview/PRODUCT.md", "packages/ui/src/react/**/*.md", "e2e/**", "README.md", "DESIGN.md", ".agents/skills/tensquads-ui/**", "llms.txt"]
---

PLAN.md D72. The gallery moved on 2026-12-21.

- Old address: `https://tensquads-ui-preview.mohanadgh.workers.dev`
- New address: `https://tensquads-ui-preview.moe-678.workers.dev`

The new address is live. The repository still names the old address in scripts, docs, tests and `llms.txt`. An agent that reads `llms.txt` or `DESIGN.md` today follows links to the old gallery, which no longer gets updates (D61).

## Acceptance criteria

- [ ] Every use of the old gallery address changes to the new address in: `scripts/documentation-index.mjs` (`site`), `apps/preview/scripts/site-markdown.ts` (`origin`), `apps/preview/src/**` (for example `routes/foundations.guide.tsx` and `template-markdown.test.tsx`), `apps/preview/PRODUCT.md`, the component docs under `packages/ui/src/react/`, `README.md`, `DESIGN.md`, `.agents/skills/tensquads-ui/SKILL.md` and the specs under `e2e/`.
- [ ] The generated files are rebuilt with their commands, not edited by hand: `pnpm run docs` for `llms.txt` and the README table. If another file is generated from these sources, rebuild it with its own command. The generated-file checks in `pnpm run check` and `pnpm run check:preview` pass.
- [ ] These keep the old address, as history: everything under `dev/**`, `PLAN.md`, and the comps under `apps/preview/.impeccable/mocks/**`. Do not edit them.
- [ ] `apps/preview/src/reference.ts` keeps `liveHomepages` (`tensquads-website.mohanadgh.workers.dev` and `tensquads-website-ar.mohanadgh.workers.dev`). Those are the website's own Workers, and they still answer.
- [ ] After the change, `git grep "tensquads-ui-preview.mohanadgh.workers.dev"` finds the old address only under `dev/`, in `PLAN.md` and under `apps/preview/.impeccable/mocks/`. Report the output.
- [ ] The address is still defined once for each generator, as today. Do not add a new shared module or an environment variable for it.
- [ ] `pnpm run check`, `pnpm run check:preview`, `e2e/agent-docs.spec.ts`, `e2e/design-guide.spec.ts`, `e2e/design-reference.spec.ts` and `e2e/page-width.spec.ts` pass.

## Not in scope
- Deploying. The orchestrator deploys (D72).
- The old gallery. Nobody on this project can sign in to that account now.
- The focus style of chat boxes (task 009).
