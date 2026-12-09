---
id: 011
title: The Nodes builder and the Workflows page become templates
milestone: v0.15-agent-followable
category: site
priority: high
files: ["templates/workflow-builder/**", "templates/workflows/**", "apps/preview/src/**", "packages/ui/src/react/Palette/**", "packages/ui/src/react/Inspector/**", "packages/ui/src/react/WorkflowCard/**", "scripts/site-markdown.ts", "e2e/**", "README.md", "DESIGN.md", "llms.txt"]
---

After tasks 002 and 004. PLAN.md D61, "Gallery pages become templates", and the §12 per-template checklist. DESIGN.md already calls the Nodes builder a template, but `templates/` has no builder. All of its host logic lives in `apps/preview/src/components/nodes/*`, and it imports library internals.

Gaps this task closes (Nodes and Workflows test, 2026-12-09):
- The builder imports `@tensquads/ui/icons/Icon` and helpers from `react/workflow/*`. Task 002 makes these public.
- The demo data exists only in `demo-workflows.ts`: edges, positions, step instructions, squadmates, `edgeActivity` rates, `nodeStates`, the first selection, and card status and stats.
- The Inspector on the page differs from `Inspector.md`. The page replaces `footer` with hand-built From and To rows and a "+ Connect to a step · branch" control per output port. That control uses `@ui-sdk/react/select` directly. The footer also holds Duplicate ⌘D and Delete step, and a kind-icon tile sits over the head. The Squadmate options are hard-coded.
- The palette order is custom: Core, Logic (Classify first), Tools, Data, then "Other" with Note and End. `DEFAULT_PALETTE_SECTIONS` gives a different list.
- These behaviours exist only in source:
  - The phone breakpoint is 40rem. The overflow menu starts at 63.9375rem. The guide uses 2 columns at 34rem and is at most 38.75rem wide, on `--ts-surface-elevated`.
  - The MiniMap is `min(180px, 36vw)` wide and shortens the Palette by 110px. Nodes are at most 16rem wide.
  - The guide is open by default. The view stays at zoom 1 only on a stage of at least 1380 × 620; otherwise it fits the steps.
  - A new node gets default branches and is placed at the active node's x + width + 40. A duplicate is offset by +40/+80 and named "X copy".
  - The V, S, ⌘D and ⌘⇧L shortcuts.
  - The tidy transition and the Pause/Resume icon pop.
- In the builder, Draft uses caution colours. On `WorkflowCard`, Draft is grey.
- Arabic agent labels collide: "تكرار" is both the While palette item and Duplicate. "End" and "Add a step" (×3) also repeat. The phone step list uses plain `<button>`s that the agent snapshot reads poorly.
- `nodes-builder.css` uses the raw scale `--ts-red-300`.
- In `/workflows?locale=ar`, metrics show Latin digits ("0", "24", "96%") beside Arabic labels.
- The `/nodes.md` twin omits Undo, the edges and the card stats (`scripts/site-markdown.ts`).

## Acceptance criteria
- [ ] `templates/workflow-builder/` holds the builder: its components, CSS, copy, demo data and README. `templates/workflows/` holds the Workflows page body (the card grid and its data). The gallery routes render them from there, as they render the other templates. The gallery-only shell (DocsLayout, site header) stays in the gallery, and the README says what the host must give.
- [ ] Both templates pass the task 004 import guard and README test. Each README documents every item in the gap list above as a fact: layout values, defaults, placement rules, shortcuts, palette order, the Inspector footer pattern, motion and reduced motion, RTL, names, and the agent rules.
- [ ] Choose one Draft tone and use it in both places: the `WorkflowCard` tone, because the library is the source. Replace `--ts-red-300` with a semantic token.
- [ ] Every agent-visible control on the page has a unique, descriptive name in both locales (for example "Duplicate step" and "While loop"). The phone step list uses controls that the agent snapshot labels. A unit test runs `createAgent()` over the builder in `en` and `ar` and fails on duplicate or empty labels.
- [ ] Arabic metrics use `Intl` with Arabic digits, like the rest of the Arabic site.
- [ ] The Markdown twins of `/nodes` and `/workflows` include every action (Undo too), the edges and the card stats.
- [ ] If the Inspector's From and To rows and its connect control are reusable, document them in `Inspector.md` as a pattern with the code. Do not change the Inspector API in this task.
- [ ] Fix the DESIGN.md builder lines the test found stale: "BranchNode" (no such export); the builder header type (the page uses `text-sm` with the panel-title weight, not `--ts-page-title-*`); "auto-fit" (the grid is `auto-fill` with a 20rem minimum); and the panel gutter (`--builder-panel-gutter`, 24/16 px; `Palette.md` and `Inspector.md` say `page-gutter`).
- [ ] `e2e/nodes*.spec.ts` and the workflows specs pass, with the smoke routes for `/nodes` and `/workflows` in both locales and themes.
