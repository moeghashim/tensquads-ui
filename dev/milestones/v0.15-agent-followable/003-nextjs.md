---
id: 003
title: The package works in a Next.js App Router app
milestone: v0.15-agent-followable
category: library
priority: high
files: ["package.json", "pnpm-lock.yaml", "packages/ui/**", "scripts/**", "fixtures/consumer-next/**", ".github/workflows/**", "templates/**", "README.md", "llms.txt", ".agents/skills/tensquads-ui/SKILL.md"]
---

After task 002. PLAN.md D61, "Next.js".

Gaps this task closes (consumer test, 2026-12-09):
- Only 27 built modules carry `"use client"`. These have none: the `react/index` entry, `Squadmate` (it calls `createContext` when the module loads), `Sidebar`, `ApprovalCard`, `StageTrack`, `WebsiteBuildFrame` and `ChatReply`. The templates have none either, and `templates/products/Products.tsx` uses hooks. A Next.js server layout or page that imports `@tensquads/ui/react` or `@tensquads/ui/squadmates` fails.
- `@tensquads/ui/openui/server` imports the component registry. The registry loads every `*.openui` module and every React component, and `openui/locale.ts` calls `createContext` when it loads. 24 of the 76 OpenUI definitions carry `"use client"`, so in a Next.js route handler their registration does not run, and `buildSystemPrompt` leaves them out.
- No doc mentions Next.js, and no host proves that the package works in one.

## Acceptance criteria

### Client boundaries
- [ ] Every library module that uses React state, effects, refs, context, or browser APIs starts with `"use client"`. Modules that only export types, constants, schemas, CSS strings or pure functions do not. The built files in `dist` keep the directive as the first statement.
- [ ] A new static check (part of `pnpm run check`) fails when a `dist` module uses `useState`, `useEffect`, `useLayoutEffect`, `useRef`, `useContext`, `createContext` or `useSyncExternalStore` and has no `"use client"`.
- [ ] Every template file that uses hooks or event handlers starts with `"use client"`. The template READMEs say which files are client files and that a server page can render them.
- [ ] `themeInitScript` and the other non-React exports still import cleanly in a server component.

### OpenUI on the server
- [ ] `@tensquads/ui/openui/server` does not import React components or create React context. It reads each OpenUI definition's prompt metadata (name, signature, description and schema) from modules that are safe on the server. The client renderer still renders every component.
- [ ] `buildSystemPrompt` in a Next.js route handler lists every registered OpenUI component. A test compares the server prompt's component list with the client registry and fails if they differ.

### Proof
- [ ] `fixtures/consumer-next/` is a small Next.js App Router app. It installs the packed `@tensquads/ui` tarball, as the Vite and webpack proof does. Add `next` as an exact-version dev dependency of the fixture only.
- [ ] The fixture has:
  - a server-rendered page that renders the Dashboard template, copied from `templates/dashboard/` by the check, in Arabic, right to left and dark;
  - `SquadmatePortraits` with portraits copied by `tensquads-ui copy-portraits`;
  - `@tensquads/ui/base.css` and the documented CSS imports;
  - `app/api/chat/route.ts`, which reads the request with `readOpenUIRequest`, builds the prompt and streams a reply from a fake provider (no network, no key).
- [ ] A new script `check:next` runs `next build`, starts the app, fetches the page and asserts the server HTML has `dir="rtl"`, a portrait `img` with a `/squadmates/portraits/` URL, and the Dashboard heading. It posts one chat turn and asserts that the stream contains an OpenUI program.
- [ ] CI runs `check:next` as its own job. Follow the D49 selection rules: it runs when `packages/ui/**`, `templates/**`, `package.json`, the lockfile or the fixture change, and always on `main`.

### General
- [ ] `pnpm run check` and `check:next` pass locally. `pnpm run verify` passes in CI.
