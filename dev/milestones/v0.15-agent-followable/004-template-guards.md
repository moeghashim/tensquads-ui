---
id: 004
title: Templates import only public entries, and each README names every file
milestone: v0.15-agent-followable
category: site
priority: high
files: ["templates/**", "apps/preview/src/**", "scripts/**", "e2e/**", "README.md", "llms.txt"]
---

After task 002. PLAN.md D61, "Public exports only" and "Templates are complete", and the §12 per-template checklist.

Gaps this task closes:
- Templates copy icon paths from the library's internal icon file (`templates/onboarding/onboarding-icons.tsx`, `templates/app-shell/AppShell.tsx`).
- The onboarding README does not name `ResearchStage.tsx`, `onboarding-logic.ts` or `onboarding-icons.tsx`. The site's Code tab, Markdown twin and GitHub link show only `OnboardingDemo.tsx` and `onboarding.css`. The site says "Copy OnboardingDemo.tsx and onboarding.css into your app, then pass your live data" (`apps/preview/src/template-catalog.ts`, `codeLead`), but the README says to copy the folder, and `OnboardingDemo` takes no data props.
- The onboarding Markdown twin leaves out the page's "When to use", "Components used", "Layout" and "Motion" sections.
- The Products README imports `../app-shell/app-shell.css`, but the Dashboard README gives no path. `Products.tsx` needs `app-shell/` as a sibling folder, and no doc says so.

## Acceptance criteria

### Import guard
- [ ] A unit test (part of `pnpm run check`) reads every `.ts` and `.tsx` file under `templates/` and fails on any import that is not one of these: a public `@tensquads/ui` entry listed in the root `package.json` `exports`; `react` or `react-dom`; `@ui-sdk/react/<component>` public entries; a relative path inside the same template folder; or a relative path into a sibling template folder that the template README names as a dependency. Test files may also import test tools.
- [ ] Every template passes. Replace the copied icon paths with `Icon` from `@tensquads/ui/icons`. Delete `onboarding-icons.tsx` if nothing else needs it.

### README covers every file
- [ ] A unit test fails when a file in `templates/<name>/` (recursive, except tests) is not named in that template's `README.md`.
- [ ] Each template README has the same sections in this order: What it shows; Files (every file, one line each, saying what it holds and whether it is a client file); Copy it (the exact folders to copy, including sibling folders such as `app-shell/`, and the import lines for each CSS file with its relative path); Data (the shape the template expects, with the path of the demo data file); Components used; Layout (widths and breakpoints in px or rem); Motion and reduced motion; Right to left; Accessibility (names, live regions, keyboard). Fix the Dashboard and Products path gaps above.

### The site follows the README
- [ ] The gallery template page takes its "Copy it" text and its file list from the README. Delete the `codeLead` sentence. The Code tab shows every file in the README's file list.
- [ ] The Markdown twin of each template page includes every section of the HTML page. Add a test that compares the twin's headings with the page's headings for every template.

### General
- [ ] `pnpm run check` passes. The template specs and the smoke routes for `/templates/*` pass.
