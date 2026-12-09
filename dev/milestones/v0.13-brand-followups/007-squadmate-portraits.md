---
id: 007
title: Squadmate shows the v2 portrait
milestone: v0.13-brand-followups
category: library
priority: high
files: ["packages/ui/src/react/**", "packages/ui/src/squadmates/**", "packages/ui/src/styles/**", "scripts/build.mjs", "scripts/check-git-install.mjs", "scripts/**", "templates/**", "DESIGN.md", "README.md", "llms.txt", "e2e/**"]
---

After task 006. Build PLAN.md D56 in the library. The approved comp from task 005 is the visual and motion spec.

## Public API
- The `Squadmate` props do not change: `agent`, `state`, `size`, `locale` and `animated`.
- `squadmateMarkup`, `SQUADMATE_PARTS` and `SQUADMATE_CSS` stay exported. Mark them `@deprecated` in their declarations and docs. The library no longer uses them.

## Acceptance criteria
- [ ] `Squadmate` renders the agent's portrait as an `<img>` with a 1× and 2× `srcSet` from the synced crops: below 64 px the bust crop, clipped to a round tile in `--ts-surface-secondary`; at 64 px and up the whole mascot as a cut-out with no tile (D56). `width` and `height` are set. The accessible name does not change (`Petra, Planning`; `بترا، تخطيط`).
- [ ] The state badge sits on the portrait as in the comp, for every state and at every size.
- [ ] `animated` plays the comp's motion for the state, with motion tokens. Done plays once on entry. A new `state` restarts the motion. Under `prefers-reduced-motion` nothing moves. At 24 px and below only the badge moves.
- [ ] The package ships the WebP crops in `dist/` and loads them with `new URL(…, import.meta.url)`. A Vite build and a webpack 5 build of a small consumer both resolve every image, and `pnpm run check` runs that proof. `check:git-install` still passes.
- [ ] Every component that shows a squadmate shows the portrait with no layout change at its sizes: Avatar, AvatarStack, Sidebar, TaskQueue, GoalCard, OwnerMessage, ApprovalCard, BulkGeneration, LiveRuns, AgentRun, RunWaterfall, ChatLauncher and RecordTable.
- [ ] `Squadmate.md`, DESIGN.md, README and `llms.txt` describe the portraits and the new motion, and they mark the deprecated exports.
- [ ] `pnpm run check` passes. Unit tests cover the crop choice by size, the badge for each state, the accessible names and the motion attributes. The smoke checks pass for the component page of every component above.
