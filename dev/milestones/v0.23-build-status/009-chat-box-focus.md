---
id: 009
title: Chat boxes show focus with a dark edge, not the blue ring
milestone: v0.23-build-status
category: component
priority: high
files: ["packages/ui/src/styles/chat.css", "packages/ui/src/react/Chat/**", "templates/onboarding/**", "apps/preview/src/**", "e2e/focus-regressions.spec.ts", "DESIGN.md", ".agents/skills/tensquads-ui/**", "llms.txt"]
---

PLAN.md D71. Moe reviewed the v0.23 preview on 2026-12-21 and asked: "Can we remove the blue borders?" He meant the focus ring round the "Ask Petra" box. He chose the dark edge for all chat boxes.

Today a chat box draws the 2 px `--ts-ring` outline round the whole box when its text field has focus. A text field always matches `:focus-visible`, so the owner sees the blue ring each time they click in the box to type.

## The rule (D71)

A chat box is a box where a person types a message to an agent.

- While the text field of a chat box has focus (mouse, touch or keyboard), the box draws no outline. Its edge takes `--ts-text`. The edge keeps the width it has at rest, so the box does not change size.
- The text field inside draws no outline of its own.
- When the text field loses focus, the edge returns to its rest colour.
- A button inside the box that has keyboard focus (`:focus-visible`) shows the standard focus ring on the button: 2 px `--ts-ring`, 2 px offset. The box draws no ring round itself. A mouse click on a button shows no ring.
- Every other control, form field and link keeps its focus ring. Do not change `Input`, `Textarea` in a `Field`, search boxes, the RecordTable bar or any other field.

## Acceptance criteria

### Library `Chat`
- [ ] `ChatComposer` follows the rule in light and dark, in LTR and RTL.
- [ ] Send and the `attach` node show the standard ring on themselves for keyboard focus. The composer draws no ring round itself in any state.
- [ ] A browser without `:has()` still shows the dark edge while the text field has focus. In that fallback the edge may also be dark while a button inside has focus.
- [ ] No new animation and no new token. The edge colour comes from `--ts-text`.

### Onboarding template
- [ ] The "Message Petra" box (Idea stage) and the "Ask Petra" box (Petra bar) follow the rule. Both use `.ob-composer` in `templates/onboarding/onboarding.css`.
- [ ] Send and the Conversation control show the standard ring on themselves for keyboard focus.

### Other chat boxes
- [ ] Search the repository for every other box where a person types a message to an agent (the other templates and the gallery pages). A box that uses `Chat` gets the change from the library. A box with its own ring round a message field follows the rule. List what you found in the report. Do not change form fields.

### Tests and docs
- [ ] `e2e/focus-regressions.spec.ts`: change the test "Chat ancestor ring follows focus visibility" to the new rule, in light and dark. With focus in the text field, the composer has no outline and its border colour is the colour of `--ts-text`. With keyboard focus on a button inside, the button has the 2 px ring and the composer has no outline. Add the same check for the "Ask Petra" box at `/templates/onboarding?stage=market`. This spec is the place for computed-CSS focus checks (AGENTS.md). Do not add such checks to another spec.
- [ ] `Chat.md` states the focus behaviour of `ChatComposer`. `DESIGN.md` states the chat box exception next to the focus ring rule. `templates/onboarding/README.md` states it for the two Petra boxes. Update `.agents/skills/tensquads-ui/SKILL.md` only if it states the focus rule. Run `pnpm run docs`.
- [ ] axe reports no violations on `/components/Chat`, `/chat` and `/templates/onboarding` (the existing specs).
- [ ] `pnpm run check`, `pnpm run check:preview`, `e2e/focus-regressions.spec.ts`, `e2e/onboarding.spec.ts`, `e2e/chat-demo.spec.ts` and the smoke routes for `/components/Chat`, `/chat`, `/templates/onboarding`, `/templates/chat` and `/templates/team-board` pass.

## Not in scope
- The focus ring of any other control, and the `ring` token.
- The gallery address (task 010).
