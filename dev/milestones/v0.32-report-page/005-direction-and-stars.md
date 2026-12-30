---
id: 005
title: Charts keep their direction in every build, and ten stars fit a phone
milestone: v0.32-report-page
category: fix
priority: high
files: ["packages/ui/src/styles/**", "packages/ui/src/react/**", "packages/ui/src/tokens/**", "scripts/**", "README.md", "DESIGN.md", "llms.txt", ".agents/skills/tensquads-ui/**", "apps/preview/**", "e2e/**"]
---

Both faults came from the TenSquads app.

## Direction
A default Vite build changes `:dir(rtl)` into a list of languages (`:lang(ar, he, …)`), because its browser target is older than the selector. An English chart on an Arabic page then shows each value above the wrong day. The gallery does not show the fault, because `apps/preview/vite.config.ts` turns that change off.

- [ ] First reproduce it: build a small page with the default Vite settings, an English `LineChart` in an Arabic page and the reverse. Keep it as an automatic check, in the pack check or next to it. It fails on the old code.
- [ ] List every `:dir()` rule in `packages/ui/src/styles`. A rule that moves or mirrors a value (charts, maps, axes, rating stars, sliders, time) must not depend on `:dir()`. Find one way that works for a nested `dir`, with and without the rewrite, for example an inherited custom property that follows the nearest `dir`. Do not add a JavaScript measurement.
- [ ] Use the same way for the other rules when it is as simple. Report the rules that stay and what a reader sees when they are rewritten.
- [ ] A new `:dir()` rule for a value fails `check`.
- [ ] README.md, for apps: one line for the rules that stay, with the Vite setting.
- [ ] `dir="auto"` keeps its behaviour where a component uses it.

## Stars
- [ ] `Rating` with `max` 10 in a padded card in a chat fits 390 and 320 px. The stars wrap or get smaller; the touch target rules of DESIGN.md hold. Read-only stars can be smaller than stars that the owner sets. Five stars do not change.
- [ ] Unit or browser check at 320 px: no sideways overflow.

## Proof
- [ ] `e2e/nested-direction.spec.ts` stays green, and covers `LineChart` and `ScatterPlot`.
- [ ] `pnpm run check`, `pnpm run check:next`, the matching specs and smoke routes. Report each command and its exit code.
