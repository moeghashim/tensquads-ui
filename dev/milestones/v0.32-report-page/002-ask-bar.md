---
id: 002
title: AskBar
milestone: v0.32-report-page
category: component
priority: high
files: ["packages/ui/src/react/AskBar/**", "packages/ui/src/react/Chat/**", "packages/ui/src/react/index.ts", "packages/ui/src/styles/**", "apps/preview/**", "scripts/**", "README.md", "DESIGN.md", "llms.txt", ".agents/skills/tensquads-ui/**", "e2e/**"]
---

A chat box that floats at the bottom of a page, with the face of Petra in it. The owner types a question without leaving the page. The look is `comp/ask-bar-*.png`.

## Props
- [ ] `onSend(question: string)`, required. The bar clears after a send. The host opens the chat with the question.
- [ ] `placeholder?` and `label?`. Defaults: "Ask Petra" / "اسأل بترا". `label` is the accessible name of the field.
- [ ] `squadmate?`, default `petra`. `locale?`, `busy?`, `disabled?`, `value?`, `defaultValue?`, `onValueChange?` as in `ChatComposer`.
- [ ] `floating?: boolean`, default true. `false` puts the bar in the flow of the page.
- [ ] Forward the props and the `ref` of the root element.

## Behaviour
- [ ] Built on `ChatComposer`, not a copy of it. One row at first; it grows with the text up to the limit of the composer.
- [ ] The server HTML has the final height. Today `ChatComposer` draws two rows and then one. Correct it in `ChatComposer`, and remove the `rows` workaround of the live chat template.
- [ ] Floating: centred, at most 32rem wide, and it respects the safe area. The page can scroll to its end without the bar on top of the last content: the bar gives the page that space itself, or the document says in one line how the host does it.
- [ ] A keyboard user who tabs through the page never has the focused control under the bar.
- [ ] Focus shows a dark edge (D71), no blue ring. The face is decoration for a screen reader.
- [ ] The bar does not print.
- [ ] Motion: "Enter and exit". Reduced motion fades.
- [ ] No OpenUI definition: it is part of a page, not of a reply. Say so in `AskBar.md`.

## Docs and gallery
- [ ] The §12 checklist, component page, home card, task index ("let the owner ask from a page"), `llms.txt`, DESIGN.md: when to use `AskBar` and when `ChatLauncher`.

## Proof
- [ ] Unit tests: send, empty text, busy, disabled, controlled value, server HTML with one row.
- [ ] One interaction spec in `en` and light: type, Enter, Shift+Enter, focus not hidden. axe through `axeBuilder`.
- [ ] `pnpm run check`, `pnpm run check:next`, the matching specs and smoke routes. Report each command and its exit code.
