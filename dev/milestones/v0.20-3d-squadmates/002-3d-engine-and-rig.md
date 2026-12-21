---
id: 002
title: Shared 3D Squadmate engine, .glb loader, and procedural clay rig
milestone: v0.20-3d-squadmates
category: squadmate-3d
priority: high
files: ["package.json", "pnpm-lock.yaml", "packages/ui/src/react/Squadmate/scene/**"]
---

Add `three` (and `@types/three` in devDependencies) and build the lazy-loaded, client-only 3D Squadmate engine under `packages/ui/src/react/Squadmate/scene/`.

## Scope
- `rendererPool.ts`: single shared offscreen `THREE.WebGLRenderer` (gracefully returning `null` if WebGL is unavailable) that renders active 3D Squadmate scenes and blits them to each component's 2D `<canvas>`, so 13+ live mascots never exhaust browser WebGL contexts. Pauses the rAF loop when no scenes are active or the tab is hidden.
- `proceduralSquadmate.ts`: builds a sculpted matte-clay 3D character rig with hierarchical joints (root, pelvis, torso, crown/finial, eyes/eyelids/brows/mouth, left/right shoulders/elbows/hands, left/right hips/boots) customized for all 13 mascots using their exact palette and silhouette cues from `design/mascots/mascots.json` / `packages/ui/src/squadmates/mascots.ts`.
- `modelLoader.ts`: loads `<baseUrl>/<slug>.glb` via `three/examples/jsm/loaders/GLTFLoader.js` when a `baseUrl` is configured (caching parsed scenes per URL and cloning cleanly for multiple instances); falls back seamlessly to `proceduralSquadmate` when no `baseUrl` is set or the `.glb` fails to load.
- `stateMachine.ts`: shared `THREE.AnimationMixer` + `crossFadeTo()` (default 0.24s) covering all 10 `SquadmateState` values (`idle`, `waiting`, `planning`, `running`, `checking`, `done`, `sentback`, `blocked`, `escalated`, `dropped`) plus locomotion/actions (`walk`, `run`, `jump`, `wave`), cursor look-at, click-to-walk target navigation, dynamic ground shadow, skeleton helper toggle, and Light/Dark studio lighting.

## Acceptance criteria
- [x] All modules carry `"use client"` and are dynamically imported so SSR and Next.js App Router builds pass (`pnpm run check` exit 0, including `check:pack`, `check:use-client`, and `check:next`).
- [x] Unit tests cover state transitions, `.glb` fallback behavior, renderer pool lifecycle/cleanup, and all 13 mascot profiles.

## Verified (Fable, 2026-12-21)
- Every module in `Squadmate/scene/` starts with `"use client"`. Only `scene/` imports `three`. `Squadmate.tsx` loads `./scene/SquadmateCanvas3D.js` with a dynamic `import()`.
- `scene/scene.test.ts` covers every state and action with interrupted fades, the `.glb` fallback, the renderer pool (13 scenes from one context, pause when hidden, release on context loss) and the rig and palette of each of the 13 mascots.
- CI run 49621376356 on the merged head e27e54f1 passed `check` (with `check:pack`, `check:use-client` and `check:next`), the unit jobs and the full e2e plan.
