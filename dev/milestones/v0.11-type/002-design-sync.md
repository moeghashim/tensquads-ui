---
id: 002
title: Sync the new Petra and IBM Plex Sans from the design system
milestone: v0.11-type
category: design-system
priority: high
files: ["design/**", "packages/ui/src/squadmates/**", "packages/ui/src/fonts/**", "packages/ui/src/fonts.css", "packages/ui/src/tokens/**", "scripts/build-tokens.mjs", "apps/preview/src/**", "apps/preview/.impeccable/mocks/petra/**", "apps/preview/.impeccable/mocks/type/**", "apps/preview/.impeccable/mocks/README.md", "README.md", "llms.txt", "e2e/**"]
---

Bring PLAN.md D53 (Petra) and the font part of D52 into the library. Both changes are merged in tensquads-design-system first: PR #12 (Petra, `ffc8204`) and the IBM Plex Sans token PR. Use the merge commit of the later one.

## Acceptance criteria
- [ ] `pnpm run design:sync -- <full SHA>` syncs `design/` at that commit, in its own commit, and `pnpm run design:check` passes. `design/` is not edited by hand.
- [ ] `packages/ui/src/squadmates/mascots.ts` (and any other changed file in `scripts/squadmates/`) matches the design-system copy, formatted by Biome. The squadmate markup golden is regenerated. Only Petra's markup changes; the other twelve squadmates are byte-identical.
- [ ] `fonts.css` self-hosts IBM Plex Sans 400, 500 and 600 (woff2 from the official IBM Plex release, with its SIL OFL 1.1 licence file in `packages/ui/src/fonts/ibm-plex-sans/`). `packages/ui/src/fonts/README.md` names the release. Inter is no longer loaded by `fonts.css`. Remove the Inter files unless a build step, test or comp generator still reads them; list what still reads them in the PR.
- [ ] `scripts/build-tokens.mjs` maps `sans` to `"IBM Plex Sans", "IBM Plex Sans Arabic", <system fallbacks>`. `pnpm run tokens` regenerates the token CSS and TypeScript. JetBrains Mono stays.
- [ ] `font-variant-numeric: tabular-nums` gives equal-width digits in IBM Plex Sans (check "111111" against "000000" in a test or in the PR evidence).
- [ ] The site text that describes Petra or the UI font (the foundations pages, README, `llms.txt`) says the same as D52 and D53. The logo files and the logo foundation page do not change.
- [ ] The approved comps are committed: `apps/preview/.impeccable/mocks/petra/` and `apps/preview/.impeccable/mocks/type/`, each with a row in the mocks README that names D53 or D52 and the chosen option.
- [ ] `pnpm run check` passes. The smoke checks pass for `/`, `/foundations/typography`, `/foundations/mascots`, `/dashboards/home`, `/chat` and `/components/Sidebar` (check the route names in the catalog first). CI passes in full, because shared code changes.
