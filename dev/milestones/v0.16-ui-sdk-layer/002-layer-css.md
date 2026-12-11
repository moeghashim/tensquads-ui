---
id: 002
title: Ship @tensquads/ui/layer.css and move every setup to it
milestone: v0.16-ui-sdk-layer
category: library
priority: high
files: ["package.json", "scripts/build.mjs", "scripts/check-pack.mjs", "scripts/check-git-install.mjs", "scripts/check-next.mjs", "packages/ui/**", "apps/preview/src/**", "fixtures/consumer-next/**", "templates/**", "README.md", "DESIGN.md", "llms.txt", ".agents/skills/tensquads-ui/SKILL.md", "e2e/**"]
---

PLAN.md D62. UI SDK 0.1.0-beta.24 added `@ui-sdk/core/layer.css` (read it in `node_modules/@ui-sdk/core/dist/layer.css`). It declares the `ui-sdk` layer and adds rules that server-rendered markup needs before hydration. Our setup declares only `@layer ui-sdk, tensquads;`, so apps do not get those rules.

Gaps this task closes:
- In server-rendered markup (a Next.js app, or the gallery before hydration), an element with `data-slot` and `hidden` shows when one of our classes sets `display`. UI SDK's rule `:where([data-slot][hidden]:not([hidden="until-found"])) { display: none !important; }` fixes that, but no app loads it.
- Each app types the layer order itself. The order belongs in the library.

## Acceptance criteria

### The entry
- [ ] A new public entry `@tensquads/ui/layer.css`. It declares `@layer ui-sdk, tensquads;` and imports `@ui-sdk/core/layer.css`. Add it to the root `package.json` `"exports"`, build it to `packages/ui/dist`, and keep it a plain CSS file with no copied upstream rules.
- [ ] The import resolves where apps install the library: `check:pack` (packed tarball), `check:git-install` (git install) and `check:next` (the Next.js fixture build) each load `@tensquads/ui/layer.css` and fail if the upstream rules are missing from the output CSS. Assert on one upstream selector, for example `[data-slot][hidden]`.
- [ ] If a bundler cannot resolve `@ui-sdk/core/layer.css` from inside our package, stop and report it. Do not copy the file, and do not tell apps to install `@ui-sdk/core`.

### Every setup uses it
- [ ] Replace the `@layer ui-sdk, tensquads;` line with `@import "@tensquads/ui/layer.css";` (always first) in: `README.md` (both setup blocks), `DESIGN.md`, `.agents/skills/tensquads-ui/SKILL.md` (both places), `apps/preview/src/get-started-examples.ts` (`styleExample`), the Get started page text and its Markdown twin, `apps/preview/src/layers.css` (the gallery itself), `fixtures/consumer-next/app/globals.css`, `templates/workflows/README.md` and `templates/workflow-builder/README.md`. Search for any other copy with `git grep -n "@layer ui-sdk, tensquads"` and change it, except `design/**` and `apps/preview/.impeccable/**` (comps and synced files).
- [ ] The README gives the Tailwind order (`layer.css` above `@import "tailwindcss"`) and a short "Moving from the `@layer` line" note: replace the line with the import; nothing else changes.
- [ ] `llms.txt` is rebuilt (`pnpm run docs`).

### Our CSS with the upstream rules loaded
- [ ] **Mirrored icons flip once.** UI SDK now flips `[data-mirror][aria-hidden]` with `scale: -1 1` in RTL. Our CSS also flips some of them: `agent-run.css` (`.ts-agent-run__action-icon[data-mirror] svg`), `menu.css` (`[data-slot="menu-item-icon"][data-mirror] > svg`), `select.css` (`[data-slot="select-item-icon"][data-mirror] > svg`) and the gallery's toolbar rule in `apps/preview/src/styles.css`. Find every `data-mirror` in `packages/ui/src`, `templates/` and `apps/preview/src`, work out which elements the upstream rule matches, and remove our flip where the upstream one now applies, so each icon flips exactly once in RTL and never in LTR. Keep our flip only where the upstream rule does not match, and say why.
- [ ] **Hidden stays hidden.** Find every element we render with `hidden` and a `data-slot`, and every rule of ours that styles `[hidden]` (for example `.ts-date-range-picker__popup[hidden]`, `.home-browse__panel[hidden]`). Check that nothing we show on purpose carries `hidden` (exit animations included). Fix any that does, and list what you checked.
- [ ] **Hidden inputs, sliders and OTP inputs** look and work the same in both directions.

### Proof
- [ ] An e2e test with JavaScript turned off (`test.use({ javaScriptEnabled: false })`) loads server-rendered gallery pages that render closed UI SDK parts (for example the component pages for Accordion, Tabs, Collapsible, Menu, Select and Dialog, and any page where a part uses `keepMounted` or `hiddenUntilFound`). On each page, every element that matches `[data-slot][hidden]:not([hidden="until-found"])` is hidden. Pick the routes by searching the gallery, and list them in your report. Run the test once without the `layer.css` import (do not commit that) and report which elements, if any, were visible then.
- [ ] An e2e test in `ar` checks that each kind of mirrored icon (AgentRun action, Menu item, Select item, gallery toolbar) is flipped exactly once, and that the same icons are not flipped in `en`. This is a direction invariant, so reading the computed transform or scale is allowed (AGENTS.md "Commands").
- [ ] The locale and theme smoke specs pass for the routes that use the changed components.

### General
- [ ] Never edit `.agents/skills/ui-sdk/`.
- [ ] `pnpm run check` passes. `pnpm run verify` passes in CI.
