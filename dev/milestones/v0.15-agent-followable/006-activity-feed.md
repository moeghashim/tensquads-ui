---
id: 006
title: ActivityFeed
milestone: v0.15-agent-followable
category: library
priority: high
files: ["packages/ui/src/react/ActivityFeed/**", "packages/ui/src/styles/activity-feed.css", "packages/ui/src/styles/styles.css", "packages/ui/src/react/index.ts", "packages/ui/src/openui/**", "apps/preview/src/**", "README.md", "llms.txt", "e2e/**"]
---

PLAN.md D61, "Promoted parts". The onboarding Research stage builds its live research feed by hand (`templates/onboarding/ResearchStage.tsx`, about lines 210 to 311). The template drives it with a timer: each step goes from queued to running to done, and the counts grow as it goes. Build it as a library component that the host drives. Follow PLAN.md §12 and AGENTS.md "Component completion". The approved comp `apps/preview/.impeccable/mocks/onboarding-demo/` is the visual spec. Task 008 moves the template onto it.

## Acceptance criteria
- [ ] Props: `steps` (id, label, state `queued` | `running` | `done`, an optional count with its label, and an optional detail line), an optional `squadmate` (the agent slug, shown with `Squadmate` in its matching state), and a `heading`. The host owns the state and the counts. The component has no timers.
- [ ] Each state has a visible marker and text, not colour alone. The running step uses the D33 busy motion. Under `prefers-reduced-motion` nothing moves, and the states stay readable.
- [ ] Counts use `RollingNumber` (with the Arabic fix from task 009 when it lands) and `Intl` formatting.
- [ ] The list is one polite live region that announces a step when it becomes done. It does not announce every count change. Document this rule in `ActivityFeed.md`, and note that headline tiles beside a feed must not each be live regions.
- [ ] Right to left and 390 px: no overflow; long labels wrap.
- [ ] The OpenUI definition takes the steps, the squadmate and the heading, so a stream can update step states as it goes. Handle partial streamed props like `WebsiteBuildFrame.openui.ts` (keep the last parsed props while streaming).
- [ ] `pnpm run check` passes. Unit tests cover each state, the live-region rule, reduced motion and RTL. The smoke checks pass for `/components/ActivityFeed`.
