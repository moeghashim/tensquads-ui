---
id: 011
title: Squadmate portraits take a base URL for server-rendered hosts
milestone: v0.13-brand-followups
category: library
priority: high
files: ["packages/ui/src/squadmates/**", "packages/ui/src/react/Squadmate/**", "packages/ui/src/react/index.ts", "packages/ui/package.json", "scripts/check-pack.mjs", "apps/preview/**", "README.md", "llms.txt", "e2e/**"]
---

After task 007. Build PLAN.md D59. Keep everything else from D56: the crops, the sizes, the tile, the badges, the motion and the accessible names do not change.

## Public API
- `SquadmatePortraits`, a React provider with one prop, `baseUrl: string`, and `children`. Export it from `@tensquads/ui/squadmates` and `@tensquads/ui/react`.
- The package exports the crops folder as `@tensquads/ui/squadmates/portraits/*` (the files in `dist/squadmates/portraits/`).

## Acceptance criteria
- [ ] Inside `SquadmatePortraits`, every `Squadmate` uses `<baseUrl>/<agent>-<crop>-<size>.webp` for `src` and `srcSet`, with one slash between the base and the file name whether or not `baseUrl` ends in `/`. This includes a `Squadmate` that another component (Avatar, Sidebar, TaskQueue and the others) or an OpenUI stream renders.
- [ ] Without the provider, `Squadmate` keeps the D56 default, `new URL(…, import.meta.url)`, so client-only Vite and webpack 5 hosts need no setup.
- [ ] The server and the browser render the same `src` and `srcSet` inside the provider. A unit test renders with `renderToString` and then hydrates with no mismatch warning.
- [ ] The preview serves the crops from its own path, wraps the app in `SquadmatePortraits`, and removes the private `squadmatePortraitsUrl` Vite plugin. The Squadmate, Avatar, Sidebar and Mascots pages show every portrait with no broken image and no hydration warning in the console.
- [ ] `check:pack` proves the export path: a consumer resolves `@tensquads/ui/squadmates/portraits/petra-bust-64.webp` to a real, non-empty file in the packed tarball. The Vite and webpack 5 proofs from task 007 still pass.
- [ ] README and `Squadmate.md` have a short "Server rendering" section: copy or serve the crops folder, then wrap the app in `SquadmatePortraits`. `llms.txt` is rebuilt.
- [ ] `pnpm run check` passes. `e2e/squadmate.spec.ts`, `e2e/mascot-motion.spec.ts` and the smoke checks for `/components/Squadmate`, `/components/Avatar` and `/components/Sidebar` pass. `check:git-install` passes.
