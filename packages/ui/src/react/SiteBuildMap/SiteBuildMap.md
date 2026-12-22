# SiteBuildMap

`SiteBuildMap` shows a whole website in small and fills it section by section as the host reports progress. It has a browser bar with the site address, a page map (a navigation row and one slot for each section), a status line with a live dot, and one state chip for each section. It is the Website work scene of the onboarding Build status panel (PLAN.md D70). The host owns every state change; the component starts no timer.

```tsx
import { SiteBuildMap } from "@tensquads/ui/react";

export function CafeSiteBuild() {
	return (
		<SiteBuildMap
			address="corner-cafe.tensquads.site"
			status="Adding 14 menu items"
			sections={[
				{ id: "hero", label: "Hero", state: "done" },
				{ id: "menu", label: "Menu", state: "building", kind: "grid" },
				{ id: "orders", label: "Order & checkout", shortLabel: "Order", state: "queued" },
				{ id: "hours", label: "Hours & location", shortLabel: "Hours", state: "queued", kind: "map" },
			]}
		/>
	);
}
```

Keep each section `id` unique and stable. The map uses it to find a section that changes to done. Other `div` props, such as `className`, go to the root.

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `sections` | `readonly SiteBuildMapSection[]` | Yes | — | Ordered page sections; only the first six are drawn. |
| `address` | `string` | No | — | Site address in the browser bar; always left to right. |
| `status` | `string` | No | — | Status line. Default is `All sections ready`, `Building · <section>`, `Next · <section>` or `Waiting to start`. In Arabic, the separator is `، ` in place of `·`. |
| `locale` | `"en" \| "ar"` | No | `"en"` | State words, list name, default status lines and announcement. |
| `labels` | `Partial<SiteBuildMapLabels>` | No | — | Overrides for the built-in words. |

Keep each section `id` unique and stable. Native `div` props (except `children`) go to the root.

### SiteBuildMapSection

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Unique id. |
| `label` | `string` | Yes | Section name. |
| `shortLabel` | `string` | No | Chip text; default is `label`. |
| `state` | `"queued" \| "building" \| "done"` | Yes | `"queued" \| "building" \| "done"`. |
| `kind` | `"hero" \| "grid" \| "row" \| "map"` | No | `"hero" \| "grid" \| "row" \| "map"`. The first section defaults to `"hero"`, the others to `"row"`. |

### SiteBuildMapLabels

Pass any subset.

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `queued` | `string` | Yes | Queued state word. |
| `building` | `string` | Yes | Building state word. |
| `done` | `string` | Yes | Done state word. |
| `sections` | `string` | Yes | Name of the chip list. |
| `next` | `string` | Yes | Status prefix for the next section. |
| `waiting` | `string` | Yes | Status before work starts. |
| `allDone` | `string` | Yes | Status when all are done. |

## When to use

- Use `SiteBuildMap` in a narrow panel to show how far a website build is and which section is in work.
- Use `WebsiteBuildFrame` for the real, readable preview of the site.
- Use `ActivityFeed` for a list of work steps with counts.

## States

| Section state | Slot | Chip |
| --- | --- | --- |
| `queued` | Dashed outline with the section label in it. | Empty ring and the word "Queued" for assistive technology. |
| `building` | Info outline. The label fades out. The parts drop in as placeholders one after the other while a light moves across the slot, then each part takes its final colour. | Info colours with a pulsing dot. |
| `done` | Quiet solid outline. The parts show their final colours. | Success colours with a drawn tick. |

The navigation row builds with the first section. The part layouts are fixed drawings: `hero` has two headline bars, a button and an image block; `grid` has a title bar and four tiles; `row` has an icon block, two lines and a button; `map` has a map block, two lines and a pill. The page map is 300 px wide at most and follows its container below that, so nothing is cut in a narrow chat message. Slot heights stay the same (hero 54 px, grid 42 px, row and map 28 px); the part boxes scale with the width.

## Section limit

The map takes one to six sections. Above six it draws the first six only: their slots, their chips and their announcements. The OpenUI schema refuses more than six.

## Event-driven rule

Every transition starts from a prop change. The component starts no timer that changes a section. The times in the motion table run from the moment the host sets a section to `building` or `done`. When no section is `building`, nothing loops.

## Accessibility and live-region rules

- The browser bar dots and the page map are decorative (`aria-hidden`).
- The chips are a list named "Site sections" (`أقسام الموقع` in Arabic). Each item names the section and its state in words, for example "Order & checkout: Building". State never relies on colour alone.
- One polite live region (`role="status"`) announces a section that changes to done, for example "Menu: Done". It is silent on mount, and sections that are done the first time the map sees them are silent. Several completions in one update share one announcement.
- The status line is plain text, not a live region.

## Right to left

`SiteBuildMap` uses logical properties only. In RTL the part layouts mirror (the headline bars move to the right and the image block to the left), the light moves from right to left, and the chips run from the right. The address stays left to right in its own isolated run.

## Motion

| When | What happens | Duration and easing |
| --- | --- | --- |
| Section to `building` | The outline takes the info colour. The label fades out. | Outline 0.2 s, label 0.18 s, both `--ts-ease-basic` |
| From 0.3 s | Parts drop in as placeholders, one after the other (move 7 px, scale from 0.88). A light moves across the slot until the parts take their final colour. | 0.34 s each, `--ts-ease-enter`; step at most 0.2 s; light period 1.15 s, from 0.3 s to 2.05 s |
| From 2.05 s | Each part takes its final colour. | 0.3 s, `--ts-ease-move`, 45 ms apart |
| Section to `done` | The outline becomes a quiet solid line. The chip turns to success colours and draws its tick. | 0.28 s; tick 0.34 s `--ts-ease-enter` |
| Status text changes | The new text rises 6 px and fades in. | 0.26 s, `--ts-ease-enter` |

Only loading states loop: the pulsing chip dot and the live dot, and only while a section is `building`. If the host keeps a section in `building` after its parts take their final colour, the slot keeps its info outline and the chip dot keeps its pulse until the host sets `done`. Sections that are done on mount show their final state with no animation.

The light moves with `translate`, so a building section does no layout.

## Reduced motion

Under `prefers-reduced-motion: reduce` or `[data-ts-motion-reduced]` there is no drop, no moving light and no pulse. Parts fade in with their final colour, and the tick and the status text fade in. Every state stays readable from the words and icons.

## OpenUI

Use `SiteBuildMap(sections, address?, status?)` where each section is `{ id, label, shortLabel?, state, kind? }`. OpenUI needs one to six sections with nonempty `id` and `label`. Section IDs must be unique. Labels may repeat. Optional fields take `null` as absent. The adapter reads `OpenUILocaleContext` (defaults to `"en"`).

During streaming, invalid partial props keep the last valid snapshot. Before the first valid snapshot, the component renders nothing. Invalid props after streaming ends raise a validation error.
