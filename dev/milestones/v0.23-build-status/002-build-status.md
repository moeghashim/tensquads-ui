---
id: 002
title: BuildStatus component
milestone: v0.23-build-status
category: component
priority: high
files: ["packages/ui/src/react/BuildStatus/**", "packages/ui/src/styles/**", "packages/ui/src/react/index.ts", "packages/ui/src/openui/**", "apps/preview/src/**", "e2e/**", "llms.txt"]
---

D70 "Panel". The read-only status rail from `comp/` (`market-panel.mp4`, `website-panel.mp4`, the two `*-panel-steps.jpg` sheets). This task builds the panel without a scene; tasks 003 and 004 build the scenes that go in its slot.

## Public API (fixed by D70)

```ts
type BuildStatusStage = {
	id: string;
	label: string;                         // "Market"
	state: "queued" | "running" | "done";
	agent?: AgentSlug;                     // owner of the stage
	detail?: string;                       // one line for the Done or Next row
};

type BuildStatusProps = Omit<ComponentProps<"section">, "title" | "children"> & {
	heading: string;                       // "Build status"
	stages: readonly BuildStatusStage[];   // in order; at most one is "running"
	title: string;                         // "Machu is searching the web"
	status?: string;                       // "Search 2 of 4 · Reviews"
	progress?: number;                     // 0 to 1 for the running stage; omit for an indeterminate bar
	children?: ReactNode;                  // the work scene
	footer?: ReactNode;                    // a row under the scene, for example finding chips
	locale?: Locale;                       // "en" (default) or "ar"
	labels?: Partial<BuildStatusLabels>;   // step text, "Now", "Done", "Next"
};
```

Export `BuildStatus` and its types from `@tensquads/ui/react`.

## Acceptance criteria
- [ ] The component renders, from the top: the heading with "Step n of m", the stage meter, the "Now" card, the "Done" list and the "Next" list, as in the comp. `n` is the place of the running stage; when every stage is done, `n` equals `m`. Arabic uses Arabic-Indic digits and the rules in DESIGN.md §7 "Numbers and dates".
- [ ] Stage meter: one segment for each stage. Done segments are full, the running segment fills to `progress` from the inline start, queued segments are empty. The meter has one accessible name that states the step and the stage label. Its segments are hidden from assistive technology.
- [ ] "Now" card: `Squadmate` of the running stage at 44 px in the `running` state with `animated`, the `title`, the `status` line, the library `Progress` bar, then `children`, then `footer`. When every stage is done the squadmate of the last stage shows `done` and nothing loops. When no stage has an `agent`, the card shows no portrait.
- [ ] "Done" list: the done stages in order, each with its squadmate at 30 px in `done`, the label and the detail. "Next" list: the queued stages, with a dimmed portrait. A list with no rows is not rendered, and neither is its label. Both lists are ordered lists with accessible names.
- [ ] The component has no text input and no button. It stays correct at an inline size from 310 px to 410 px and at a 390 px phone viewport with no horizontal scroll.
- [ ] Motion as in `comp/README.md` "Panel motion": the title and the status rise in when their text changes; the bar and the running segment move with `--ts-ease-move`; a light travels along the bar only while a stage is running. With reduced motion there is no light and no rise; changes fade.
- [ ] One polite live region announces a stage that changes to done and the new running stage. It is silent on mount and on a first render that already has done stages (the `ActivityFeed` rule).
- [ ] Only the squadmate in the "Now" card can move (D33). Layout uses logical properties and mirrors in RTL.
- [ ] OpenUI: `BuildStatus(heading, stages, title, status?, progress?)` with a server-safe schema, English and Arabic fixtures and both registry lines. The scene slot: follow the way `Card` takes child components in OpenUI. If the bridge cannot nest a child here, report it as an open question and ship the data arguments only.
- [ ] `BuildStatus.md` documents props, states, accessibility, RTL, motion and reduced motion. The preview page shows: first stage running, a middle stage running with a placeholder scene, every stage done, and Arabic.
- [ ] Unit tests cover every state above, the step text in both locales, the live-region rules and reduced motion. The PLAN.md §12 checklist is complete, and `pnpm run check`, the component docs spec and the smoke routes for the new page pass.
