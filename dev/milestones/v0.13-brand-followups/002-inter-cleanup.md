---
id: 002
title: Remove Inter from the library
milestone: v0.13-brand-followups
category: library
priority: medium
files: ["packages/ui/src/squadmates/draw.ts", "packages/ui/src/squadmates/markup.golden.json", "packages/ui/src/react/Squadmate/**", "packages/ui/src/fonts/**", "apps/preview/.impeccable/mocks/**/*.mjs"]
---

After task 001. D52 moved UI text to IBM Plex Sans. D56 removes the last uses of Inter.

## Acceptance criteria
- [ ] The sleep badge in `packages/ui/src/squadmates/draw.ts` uses the same `font-family` as the synced `design/mascots/states/*-dropped.svg`: `'IBM Plex Sans',ui-sans-serif,system-ui,sans-serif`. `markup.golden.json` changes only in those `font-family` values.
- [ ] `packages/ui/src/fonts/inter/` is deleted. `packages/ui/src/fonts/README.md` no longer mentions Inter files. After the package build, `packages/ui/dist/fonts/` has no Inter files.
- [ ] The archived comp generators that read Inter files (`rg -l 'fonts/inter' apps/preview/.impeccable`) read the IBM Plex Sans files in `packages/ui/src/fonts/ibm-plex-sans/` instead and name the face `IBM Plex Sans`. Do not regenerate or edit their committed HTML output. It is the record of the approved comps.
- [ ] `rg -n '\bInter\b' packages apps/preview/src templates scripts` finds no font use. History text in PLAN.md and `dev/` stays.
- [ ] `pnpm run check` passes. The package build and `pnpm run check:git-install` pass.
