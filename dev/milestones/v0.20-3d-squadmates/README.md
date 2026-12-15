# v0.20 — True 3D Squadmates (D66)

Upgrade featured/hero `<Squadmate />` components (`size >= 64`, `animated`) to a lazy-loaded Three.js 3D clay rig with seamless `AnimationMixer.crossFadeTo()` state blending, `.glb` model loading via `<SquadmateModels baseUrl="..." />`, a faithful procedural matte-clay fallback for all 13 mascots, and a single shared WebGL renderer pool.

## Tasks
1. `001-prototype-and-plan.md` — Approved Petra 3D & 2.5D prototype (`apps/preview/.impeccable/mocks/mascot-rig/`) and D66 plan.
2. `002-3d-engine-and-rig.md` — Add `three` dependency + shared WebGL renderer pool, `.glb` loader, procedural matte-clay rig for all 13 mascots, and seamless `AnimationMixer` state machine with unit tests.
3. `003-squadmate-two-tier.md` — Wire lazy-loaded 3D rendering into `<Squadmate />` (`size >= 64` + `animated`) with `<SquadmateModels>` provider, WebP fallback (SSR, `<64px`, reduced motion, no WebGL), and tests.
4. `004-mascot-stage-and-docs.md` — Interactive 3D Mascot Stage on `/foundations/mascots/motion` (all 13 mascots, walk/jump/wave + 9 states, click-to-walk, skeleton toggle, Light/Dark, RTL, Reduced Motion) + `Squadmate.md` & `llms.txt`.
5. `005-accept.md` — Full CI verification and merge to `main`.
