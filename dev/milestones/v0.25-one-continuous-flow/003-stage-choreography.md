---
id: 003
title: Onboarding — one continuous surface from the first answer to the launch
milestone: v0.25-one-continuous-flow
category: template
priority: high
files: ["templates/onboarding/**", "e2e/onboarding.spec.ts"]
---

Fixes A2, A3, A4 and A8. Template code only.

Use the browser's View Transitions with `flushSync`, in one small module of the template. The library already uses them inside `internal/motion/layout.ts`; read it, but do not import it. Without the API, or on error, the change applies at once and the new view rises in with CSS. The panel on the inline end is not part of the picture: it has its own live handoff, so give it its own name and show only its live state. The travelling finding (D73) must still work.

## Stage changes
- [ ] The dark pill in the top bar slides from the old stage to the new one, forward and back, and mirrors in RTL.
- [ ] The old work view leaves in `--ts-duration-exit`. The new one arrives from the direction of travel: from the inline end when the owner goes forward, from the inline start when they go back. The distance is small (at most `--ts-space-6`).
- [ ] The parts of the new view arrive in order (heading, then tiles, then cards) with `--ts-stagger`. The last part starts within 200 ms.
- [ ] Things that are the same stay on screen and move to their new place. They never fade out and in: the box where the owner writes to Petra goes from the centre of the Idea stage to the bar under the work view; the page surface with the address goes from Website to Menu.
- [ ] Menu to receipt, receipt to "published", and "Start over" have the same quality of change.

## The report
- [ ] The live view becomes the report; it is not replaced. The four stat tiles stay in place and their text changes inside them. The loading map card opens into the real map. The activity card becomes the competitor table card. Pins appear in order.
- [ ] "View completed research" and the automatic change use the same motion.

## Full page
- [ ] "Full page" grows the preview from its place to the whole area, and "Back to split" returns it. Focus goes where it goes today.

## Never in the way
- [ ] A click or a key during a transition reaches its control at once, and a second stage change during the first ends in the correct state. The transition layer takes no pointer events.
- [ ] Scroll position, focus, live regions, `aria-current` and the URL behaviour are the same as today.
- [ ] Reduced motion (the media query and `[data-ts-motion-reduced]`): one short fade, or no transition. Nothing travels.
- [ ] At 390 px the same rules hold, with no horizontal overflow during a transition.
- [ ] A transition name is unique on the page at every moment. No transition name or attribute stays after the end.

## Performance
- [ ] A research or build tick does not render the parts that did not change (top bar, Petra bar, squad popover, conversation). Prove it with a render count in a test or a profile in the report.
- [ ] No long task over 60 ms at a stage change with 4x CPU throttle on the production build.

## Records
- [ ] `templates/onboarding/README.md` documents the transitions, the names, the fallback and reduced motion.
- [ ] Unit tests cover the module: with the API, without it, with reduced motion, and a second change during the first. `e2e/onboarding.spec.ts` gets one test: forward, back and forward again quickly ends at the correct stage with no transition name left.
