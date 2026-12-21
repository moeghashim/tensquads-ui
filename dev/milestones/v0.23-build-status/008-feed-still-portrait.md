---
id: 008
title: ActivityFeed — a still squadmate, the portrait back in the research feed, and the brief summary from the owner's answers
milestone: v0.23-build-status
category: component
priority: medium
files: ["packages/ui/src/react/ActivityFeed/**", "packages/ui/src/styles/**", "templates/onboarding/**", "apps/preview/src/**", "e2e/onboarding.spec.ts", "llms.txt"]
---

D70, follow-up of task 006. Runs after task 006 merges and before task 007.

The approved comp (`comp/market-05s.jpg`) shows Machu's portrait in the header of the research feed, and `comp/README.md` says "Only the working squadmate moves. All other portraits are still (D33)." `ActivityFeed` moves its squadmate whenever a step runs and has no way to keep it still. Task 006 therefore rendered the feed with no portrait. This task adds the missing control and puts the portrait back, still. It also fixes one review finding on the task 006 pull request (#330).

## Public API (decided by the orchestrator, 2026-12-21)

```ts
type ActivityFeedProps = /* as today */ & {
	animated?: boolean;   // mascot motion on the feed's squadmate. Defaults to true (today's behaviour).
};
```

The name and the meaning follow `Squadmate` and `AgentRun` (`animated`). The default keeps every existing use unchanged.

## Acceptance criteria

### ActivityFeed
- [ ] `animated` defaults to `true`. With `true` the component behaves as it does today in every state.
- [ ] With `animated={false}` the squadmate still shows the matching state (`running`, `done`, `waiting`) and its accessible name, but no animation runs on it in any state. The step markers, the rolling counts and the live region are unchanged.
- [ ] Without `squadmate`, `animated` has no effect and no error.
- [ ] OpenUI: the schema takes an optional `animated` as the last argument, `ActivityFeed(heading, steps, squadmate?, subtitle?, animated?)`. `null` and a missing value mean the default. The English and Arabic fixtures still round-trip. Existing streams without the argument render as before.
- [ ] `ActivityFeed.md` documents the prop, says when to use it (another squadmate on the screen is the performer, D33) and shows one example. `llms.txt` is rebuilt with `pnpm run docs`.
- [ ] The component page in the preview shows one specimen with the still portrait beside a running feed.
- [ ] Unit tests: the default, `animated={false}` in the three overall states, and the OpenUI argument (present, `null`, missing).

### Onboarding template
- [ ] The research feed at the Market stage shows Machu's portrait (`squadmate="machu"`) with `animated={false}`. It is still while the search runs and when it is done.
- [ ] `e2e/onboarding.spec.ts`: in the live Market run the portrait in the feed is visible, and every running infinite animation whose name starts with `ts-sm-` is inside `[data-slot="build-status-now"]` (the check from task 006 stays).
- [ ] `templates/onboarding/README.md` says the feed has a still portrait and why (D33). Remove the sentence that says the feed is rendered without a squadmate.
- [ ] The "Done" line of the Idea stage in the rail comes from the owner's interview answers (`interviewAnswers`), typed or chosen. Example: the owner types "Downtown until midnight" and "SAR 40"; from Market on, the Done line shows those values, as the brief sheet and the conversation do. The sample defaults (district and price level of the path) are used only when the interview has no answers, which is the case for a stage opened by URL. Unit tests cover typed answers, chosen chips and a stage opened by URL, in English and Arabic. In Arabic the separator rule of D63 holds.

### Checks
- [ ] `pnpm run check`, `pnpm run check:preview`, the component docs spec and the smoke routes for `/components/ActivityFeed`, `e2e/onboarding.spec.ts` and the smoke routes for `/templates/onboarding` pass.

## Out of scope
- `WebsiteBuildFrame`: the template hides its side list in the split layout (task 006). It needs no new prop in this task.
- Any other change to the feed's look.
