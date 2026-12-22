---
id: 002
title: One command adds a working screen
milestone: v0.26-agents-and-delight
category: tooling
priority: high
files: ["packages/ui/src/cli/**", "scripts/build.mjs", "scripts/check-pack.mjs", "scripts/check-next.mjs", "scripts/template-guards.test.ts", "templates/**", "packages/ui/src/styles/sidebar.css", "packages/ui/src/react/Sidebar/**", "package.json", "README.md", "e2e/templates.spec.ts"]
---

Fixes B1, B6, B7 and the `engines` part of B8. `templates/onboarding/` is not in scope for content changes: v0.25 owns it. The command must still add it.

## Commands
- [ ] `npx tensquads-ui list` prints each template with one line about it. `--json` prints the same as JSON.
- [ ] `npx tensquads-ui add <template> [dir]` writes the template and each sibling folder it imports, with relative imports that work. The default folder is `src/tensquads`. It writes no tests and no fixture that the page does not need.
- [ ] It ends with the exact lines to add: the style imports in order, the portraits, and a render example of the page. The lines come from the README of the template.
- [ ] It never overwrites a changed file. It stops, names the files, and exits 1. `--force` overwrites. `--dry-run` lists and writes nothing.
- [ ] An unknown name exits 1 and suggests the closest one. `--help` shows each command with one example. All output is plain text.
- [ ] `npx tensquads-ui docs <Component>` prints the component page of the installed version. `docs` alone prints the index. It needs no network.
- [ ] The packed package holds the templates and pages that the commands need. Report the packed size before and after.

## Templates that need no cleaning
- [ ] No template holds the name of a real person. Use neutral names in both languages.
- [ ] `AppShell` shows only destinations that are linked or current. Its mobile bar shows the brand title.
- [ ] The README of `app-shell` shows one full `squad` entry, with the lead.
- [ ] `Sidebar` fills its sheet on a phone, in light and dark, in both directions.
- [ ] `engines` does not contradict the documented consumer versions, and the repository itself still asks for its own version.

## Proof
- [ ] `pnpm run check` adds every template with the command into the Vite and Next.js consumers, then type checks and builds them.
- [ ] Unit tests for each command and each refusal.
