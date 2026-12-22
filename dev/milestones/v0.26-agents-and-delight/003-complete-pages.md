---
id: 003
title: Every component page is complete, and the site has a short start for agents
milestone: v0.26-agents-and-delight
category: docs
priority: high
files: ["packages/ui/src/react/*/*.md", "packages/ui/src/openui/**/*.md", "scripts/{build-llms,documentation-index}.*", "scripts/docs-examples.tsx", "scripts/build-llms.test.ts", "apps/preview/src/server.ts", "apps/preview/scripts/**", "apps/preview/public/**", "apps/preview/src/get-started-examples.ts", "apps/preview/src/routes/get-started.tsx", "apps/preview/src/routes/-get-started.test.ts", "llms.txt", ".agents/skills/tensquads-ui/SKILL.md", "e2e/**"]
---

Fixes B2, B3, B4, B5 and the recipe part of B8. The page of `Sidebar` belongs to task 002 except its example.

## Pages
- [x] Each component page has one complete `tsx` example: imports, realistic neutral data and each required prop. It compiles in the check that already compiles documentation examples.
- [x] Each prop has its full type. No `...` in a type. An object prop lists its fields, with type, required or optional, and one line of meaning.
- [x] A check fails when a page has no example, or when a public prop of the component is missing from its page.

## Short start
- [x] `/start.md`, 5 KB or less: what this is, install, styles, one full small screen, how to choose a component, the `add` and `docs` commands, the five rules that matter most, and links for more. `/AGENTS.md`, `/agents.md` and `/skill.md` serve it too.
- [x] `llms.txt` opens with that start and gives each component one line. 20 KB or less. The long text stays on the pages and in `llms-full.txt`.
- [x] `/components.json`: each component with its summary, import, page, props (name, type, required, default, meaning) and OpenUI signature. It is made from the same source as the pages.
- [x] `/sitemap.xml` lists every page.
- [x] A request for an unknown path that asks for Markdown or plain text, or that ends in `.md`, gets a short text answer with status 404 and the closest pages.
- [x] A Vite recipe on Get started: language, direction and theme that change while the app runs.
- [x] The skill opens with the same start and is shorter than today.
