# BuildStatus

`BuildStatus` is a read-only panel that shows what the squad builds now and how far the build is. From the top it shows the heading with "Step n of m", a stage meter, a "Now" card with the working squadmate, a title, a status line, a progress bar and an optional work scene, then a "Done" list and a "Next" list. It has no text input and no button (PLAN.md D70).

| Prop | Type | Behaviour |
| --- | --- | --- |
| `heading` | `string` | Panel heading, for example `"Build status"`. It is also the accessible name of the section, unless you give `aria-label`. |
| `stages` | `readonly BuildStatusStage[]` | Ordered stages. Give each stage a unique `id` that stays the same across updates. Each stage also has `label`, `state` (`"queued"`, `"running"` or `"done"`), an optional `agent` (`AgentSlug`) and an optional one-line `detail` for its Done or Next row. At most one stage is `"running"`. |
| `title` | `string` | What the working squadmate does now, for example `"Machu is searching the web"`. |
| `status` | `string` | Optional status line under the title, for example `"Search 2 of 4 · Reviews"`. |
| `progress` | `number` | Progress of the running stage from 0 to 1. `1` means the running stage is **complete**: its work is finished, it is still the current stage, and nothing loops. Omit it for an indeterminate bar while a stage runs. Before any stage runs, the bar shows `progress` or 0 and never loops. When every stage is done, the bar is full. |
| `children` | `ReactNode` | The work scene, for example `SearchActivity` or `SiteBuildMap`. It shows under the progress bar. |
| `footer` | `ReactNode` | Optional row under the scene, for example finding chips. |
| `locale` | `"en" \| "ar"` | Locale for the default labels, digits and squadmate names. Defaults to `"en"`. |
| `labels` | `Partial<BuildStatusLabels>` | Overrides for `step` (`"Step {n} of {m}"`), `now`, `done`, `next`, `stageDone` (`"{label} is done"`) and `stageRunning` (`"Now: {label}"`). |

Other `<section>` props go to the root.

```tsx
import { BuildStatus } from "@tensquads/ui/react";

<BuildStatus
	heading="Build status"
	stages={[
		{ id: "idea", label: "Business brief", state: "done", agent: "petra", detail: "Specialty café · Midtown" },
		{ id: "market", label: "Market", state: "running", agent: "machu" },
		{ id: "website", label: "Website", state: "queued", agent: "angkor", detail: "Angkor builds your site" },
	]}
	title="Machu is searching the web"
	status="Search 2 of 4 · Reviews"
	progress={0.4}
>
	{/* one work scene */}
</BuildStatus>;
```

## States

| State | What shows |
| --- | --- |
| A stage is running | "Step n of m" names the place of the running stage. Its meter segment fills to `progress` from the inline start. Its squadmate shows at 44 px in the `running` state and moves. |
| The running stage is complete (`progress` is 1) | The step and the "Now" card still show that stage. Its squadmate shows `done` and is still. The bar and its meter segment are full. No light travels and nothing loops. The root keeps `data-state="running"` and has `data-complete`. When `progress` goes below 1 again, the stage is working again. |
| No stage is running yet | The step and the "Now" card use the first queued stage. Its squadmate is still, in the `idle` state. The bar is determinate: it shows `progress`, or 0 when `progress` is omitted. Nothing loops. |
| Every stage is done | The step is "Step m of m". The squadmate of the last stage shows `done` and is still. The bar is full. Nothing loops. |
| No stage has an agent | The "Now" card and the rows show no portrait. |
| `progress` is omitted while a stage runs | The bar and the running segment are indeterminate. |

Done stages show in the "Done" list with their squadmate at 30 px in the `done` state. Queued stages show in the "Next" list with a dimmed, still portrait. A list with no rows does not render, and neither does its label.

## Accessibility

- The root is a `<section>` named by `heading` (or `aria-label`). The heading is an `<h2>`.
- The stage meter is one image with one name that states the step and the stage label, for example `"Step 2 of 5, Market"` and `"الخطوة ٢ من ٥، السوق"`. Its segments are hidden from assistive technology.
- The "Now" card is a group named "Now". The bar is the library `Progress` (a `progressbar`) named by `title`.
- "Done" and "Next" are ordered lists named by their visible labels.
- One polite live region (`role="status"`) stays silent on mount. It announces when existing stages start or finish, for example `"Market is done. Now: Website"`. A stage that returns to the queue is announced again when it starts.
- The live region announces completion once per run, when `progress` reaches 1 or the stage changes to `"done"`, whichever comes first. If the stage resumes work, the live region announces its next completion.
- Every squadmate has its name and state as its accessible name.

## RTL and numbers

Layout uses logical properties, so the meter fills from the inline start and the panel mirrors in RTL. The step text and the meter name format numbers with `Intl.NumberFormat`: `ar-EG-u-nu-arab` gives Arabic-Indic digits in Arabic and `en-US` gives Latin digits in English (DESIGN.md §7). The panel stays correct from 310 px to 410 px wide and at a 390 px phone viewport.

## Motion

- Only the squadmate in the "Now" card acts out its state (D33). Row portraits can travel during a handoff without playing a state animation.
- The title and the status line rise 6 px and fade in when their text changes (`--ts-duration-enter`, `--ts-ease-enter`). They do not animate on the first render.
- The progress bar and the running meter segment move with `--ts-ease-move` (`--ts-duration-spring-smooth`) when the host sends a new `progress`. No timer in the component moves progress. A full-width fill slides into view inside its clipped track, so a new value needs no layout and the round end does not distort. Only the bar of this panel works this way; `Progress` elsewhere is unchanged.
- While progress is determinate and the stage is running below 100%, a light sweeps across the fill every 1.6 s. The light uses `scale` to match the fill and `translateX()` to move. The fills and indeterminate segments use `translate`. All mirror in RTL and animate without per-frame layout.
- **Stage handoff** (D73, D75). A handoff plays when the running stage’s `id` changes between consecutive renders. It works in either direction, including jumps over multiple stages. It ends within 700 ms.
  1. The old contents of the "Now" card stay as a picture that fades where it was (`--ts-duration-exit`). The picture is hidden from assistive technology, is inert, has no duplicate IDs, is clipped to the visible edge of the card and is removed when it has faded or the handoff is cancelled.
  2. The new title, status, bar, scene and footer start to rise after half of `--ts-duration-exit`, so the card is never empty. The title and status enter even if their text is unchanged. Later text updates during the handoff rise immediately.
  3. The edge of the card moves to its new height with the same duration and spring as the rows under it (`--ts-duration-spring-smooth`). The card has its new size at once; the background, border and contents are clipped to the moving edge. No gap or overlap can open.
  4. The portrait of the stage that was running travels from the "Now" card to its new row ("Done" when the build moved forward, "Next" when the owner went back) and shrinks from 44 px to 30 px. The portrait of the new running stage travels from its old row into the "Now" card and grows. Both bend toward the inline end, so they pass beside each other.
  5. Rows and list labels that stay glide to their new places. A portrait inside a row that stays moves with its row.
  6. A new row has no visible box until its portrait arrives (60% of the travel duration). Then its box and text appear, and a row that is new in "Done" shows a success tint (`--ts-success-surface`) that fades once. A list label that is new appears at the same time, so that nothing passes over it.
  7. The new stage gets its own bar. With determinate progress, the bar and its meter segment start empty and fill to the new value. The finished stage’s segment fills to its end.

  The travel uses the internal layout helper (D36) and follows the real positions of the elements, so it mirrors in RTL. A portrait with no old place fades in. A second change during a travel starts from where the elements are. During the handoff, the root has `data-handoff`. The incoming title and status and any row, label or portrait with no old place have `data-handoff-enter`. With full motion, the new bar and running meter segment also have `data-fresh`. These attributes disappear when the handoff ends or is cancelled. The scene and footer of the host are never mounted again.
- Nothing travels on the first render, for a change of `title`, `status`, `progress`, `children` or `footer` only, or when either render has no running stage (including when every stage becomes done). A stage without an `agent` has no portrait. The rest of the handoff still plays.

## Reduced motion

With `prefers-reduced-motion: reduce` or `[data-ts-motion-reduced]` on the panel or an ancestor there is no light and no rise. Changed text fades in (`--ts-duration-basic`). The bar and the segment jump to their new value. The squadmate is still and shows its state with its badge.

In a stage handoff nothing travels, nothing scales and the card edge does not move. The picture of the old card fades. The portraits, rows, labels, row text, scene and footer appear at their final places with one fade (`--ts-duration-basic`, `--ts-ease-basic`), and a new "Done" row shows no tint. The new bar shows its value at once. The preference is read when the handoff starts, after hydration. If the owner turns on reduced motion during a travel, the travel ends at the final state.

## OpenUI

Use `BuildStatus(heading, stages, title, status?, progress?, children?)`. OpenUI requires at least one stage and rejects duplicate IDs or more than one running stage. `children` is an optional list of components for the work scene, the same way `Card` takes its body, for example `[SearchActivity(...)]`. The adapter reads `OpenUILocaleContext`. `footer` and `labels` are React only.
