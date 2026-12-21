---
id: 003
title: Two-tier <Squadmate /> integration and <SquadmateModels> provider
milestone: v0.20-3d-squadmates
category: components
priority: high
files: ["packages/ui/src/react/Squadmate/**", "packages/ui/src/react/index.ts", "packages/ui/src/styles/squadmate-motion.css"]
---

Wire the lazy-loaded 3D engine into `<Squadmate />` and export `<SquadmateModels>` per PLAN.md D66.

## Scope
- Export `SquadmateModels` (matching `SquadmatePortraits`: `{ baseUrl?: string; children: ReactNode }`) from `@tensquads/ui/react`.
- Two-tier rendering inside `<Squadmate />`:
  - `size < 64`, `!animated`, SSR, `prefers-reduced-motion: reduce`, `[data-ts-motion-reduced]`, or WebGL unavailable → renders the existing WebP portrait (zero `three` loaded).
  - `size >= 64` and `animated` (and motion not reduced, client-side, WebGL available) → keeps the WebP portrait visible as an instant poster while dynamically importing `./scene/SquadmateCanvas3D`, then crossfades cleanly to the live 3D canvas!
- Support optional `action` (`"walk" | "run" | "jump" | "wave"`) and `interactive` (`boolean`, enables click-to-walk + cursor look-at) and `showSkeleton` (`boolean`) props on `Squadmate` without breaking any existing props or OpenUI schema.
- Preserve all ARIA labels, state badges (`done`, `blocked`, `escalated`, `planning` dots, `dropped` Zs), RTL direction mirroring, and existing tests.

## Acceptance criteria
- [x] `pnpm run check` (including `check:next`, `check:pack`, `check:use-client`) and `Squadmate.test.tsx` pass.
- [x] Playwright `e2e/mascot-portrait-layout.spec.ts` and `/components/Squadmate` smoke checks pass with zero console errors.

## Verified (Fable, 2026-12-21)
- CI run 49621376356 on the merged head e27e54f1 passed `check` (with `check:pack`, `check:use-client` and `check:next`), the unit jobs and the full e2e plan. The plan includes `e2e/mascot-portrait-layout.spec.ts`, `e2e/squadmate.spec.ts` and the `/components/Squadmate` smoke route.
- Console errors: the specs do not assert the console. A one-off Chromium check of the live site on 2026-12-21 (`/components/Squadmate` in English and Arabic, `/foundations/mascots/motion`, WebGL2 on) found no console error and no page error.
- The v0.20 merge changed no Squadmate OpenUI file.
