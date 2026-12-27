# SearchActivity

`SearchActivity` shows a web search that the host reports: what is searched, which sources are read, and what was found. It draws the search line (search icon, query, source count), a field with a centre hub and up to eight source pills, a status line with a live dot, and a findings row. The host sends every change as a prop. The component starts no timer. It is built on a `@ui-sdk/core` primitive. It is the Market scene of the build status panel (PLAN.md D70).

```tsx
import { SearchActivity } from "@tensquads/ui/react";

export function ReviewSearch() {
	return (
		<SearchActivity
			state="searching"
			query="café reviews, weekday peaks"
			sources={[
				{ id: "maps", label: "Maps", state: "done" },
				{ id: "menus", label: "Menus", state: "done" },
				{ id: "reviews", label: "Reviews", state: "reading" },
				{ id: "social", label: "Social", state: "queued" },
			]}
			sourceCount={9}
			status="Reading · Reviews"
			findings={[{ id: "cafes", label: "9 cafés" }]}
		/>
	);
}
```

Standard `div` props, such as `className`, `id` and `aria-label`, go to the root. Keep each `id` stable. IDs must be unique within the source list and within the findings list.

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `state` | `"searching" \| "done"` | Yes | — | `"searching"` while the search runs; `"done"` stops every loop. |
| `sources` | `readonly SearchActivitySource[]` | Yes | — | Sources. The first eight are drawn; all are listed for assistive technology. |
| `query` | `string` | No | — | Current search. A new value types in and sends one ring from the hub. |
| `sourceCount` | `number` | No | — | Sources read so far. Default is the number of `done` sources. |
| `status` | `string` | No | — | Status sentence. Default is the state word. |
| `findings` | `readonly SearchActivityFinding[]` | No | `[]` | Findings, one chip each. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Built-in words, plurals and digits. |
| `labels` | `Partial<SearchActivityLabels>` | No | — | Replaces built-in words. See [Labels](#labels). |

Native `div` props (except `children`) go to the root. Keep each `id` stable and unique within its list.

### SearchActivitySource

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Unique id. |
| `label` | `string` | Yes | Source name. |
| `state` | `"queued" \| "reading" \| "done"` | Yes | `"queued" \| "reading" \| "done"`. |

### SearchActivityFinding

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Unique id. |
| `label` | `string` | Yes | Finding text. |

### SearchActivityLabels

Pass any subset. The default texts are under [Labels](#labels).

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `sourceCount` | `(count: string, n: number) => string` | Yes | Source count phrase. |
| `query` | `string` | Yes | Prefix of the query. |
| `sourceList` | `string` | Yes | Name of the source list. |
| `findings` | `string` | Yes | Findings heading. |
| `queued` | `string` | Yes | Queued state word. |
| `reading` | `string` | Yes | Reading state word. |
| `sourceDone` | `string` | Yes | Done state word. |
| `searching` | `string` | Yes | Searching status. |
| `done` | `string` | Yes | Done status. |
| `found` | `(label: string) => string` | Yes | Announcement of a new finding. |

## When to use

- Use `SearchActivity` to show that a squadmate searches the web, in a narrow rail or card from 280 to 360 px wide.
- Use `ActivityFeed` for a list of research steps with counts.
- Use `RunWaterfall` for long background work with timed steps.

## States

| State | What shows |
| --- | --- |
| Waiting | `state="searching"`, no `query`, every source `queued`. The pills are quiet and no line is drawn. |
| Searching | A `reading` source has info colours, a pulsing dot, a line from the hub, and dots that travel to the hub. The hub beats as each dot from a drawn source arrives. A `done` source has success colours, a drawn tick and a quiet grey line. |
| Done | `state="done"`. Nothing loops: no pulsing dot, no travelling dots, no beat. The live dot is steady in the success colour. |

## Event-driven rule

Every transition comes from a prop change. The component starts no timer that changes a source, the count or a finding. The host decides when a source starts or ends, when the count changes and when a finding lands. Only the demo control on the preview page uses a timer.

An animation plays only for a change that the component sees after mount:

- A source that goes from `queued` draws its line. A source that goes to `done` draws its tick and pops once.
- A new `query` types in (0.75 s, linear by letter) and the ring grows once (1.1 s, `--ts-ease-enter`, after the typing).
- A finding that is new after mount pops in once (0.32 s, `--ts-ease-pop`). Findings present on mount do not animate.
- A new status sentence rises 6 px and fades in (0.26 s, `--ts-ease-enter`).

Only the first eight sources track transitions. A source that is already `done` when it enters or returns to the first eight shows its final state immediately, without a pop or tick animation.

## Accessibility

- The field is decorative and has `aria-hidden="true"`.
- The sources are also a visually hidden list named "Sources". Each item names the label and the state in words, for example `Reviews: Reading`.
- The query has a visually hidden "Search" prefix. The count is read once, as one visually hidden phrase (`9 sources`). The visible count and its rolling digits are `aria-hidden`, and the digits roll without a live region of their own.
- The component has exactly one live region in its DOM: one polite live region (`role="status"`, `aria-live="polite"`, `aria-atomic="true"`) announces a new finding (`Found: 657 reviews`) and the change to `done` (`Search done`). Changes in one update share one announcement. It is silent on mount and for count-only or source-only changes.
- Every colour has a word or an icon beside it: the dot, the pulse and the tick, the status sentence, and the source list.

## Labels

| Key | English | Arabic |
| --- | --- | --- |
| `sourceCount(count, n)` | `0 sources`, `1 source`, `41 sources` | `٠ مصدر`, `مصدر واحد`, `مصدران`, `٥ مصادر`, `٤١ مصدرًا`, `١٠٠ مصدر` |
| `query` | Search | البحث |
| `sourceList` | Sources | المصادر |
| `findings` | Found so far | ما وجدناه حتى الآن |
| `queued`, `reading`, `sourceDone` | Waiting, Reading, Done | في الانتظار، قيد القراءة، تم |
| `searching`, `done` | Searching, Search done | جارٍ البحث، اكتمل البحث |
| `found(label)` | `Found: <label>` | `تم العثور على: <label>` |

`sourceCount` gets the formatted number and the raw value. The Arabic default uses `Intl.PluralRules("ar")`. When the returned text holds the formatted number, the number rolls in place.

## Layout and the eight-source limit

The supported range is an inline size of 280 px to 360 px. In this range the field keeps the proportions of the comp (320 by 148, hub at the centre). Its height follows the container (`46.25cqi`, from 129.5 px to 166.5 px), not the viewport. At 340 px and below, the pills use less padding and a smaller mark, so the comp's labels in English and Arabic do not touch at 280 px.

Below 280 px, for example an OpenUI stream in a chat message on a phone, the field keeps its 280 px composition and scales down as one piece (the scale is `sin(θ) / cos(θ)` with `θ = atan2(100cqi, 280px)`, which is the container width divided by 280 px, capped at 1). Its block size scales with it. The search line, the status line and the findings row keep their normal text sizes. Only the decorative field scales, so its pill text goes below the 12 px minimum of DESIGN.md. This exception applies only below 280 px: the field is `aria-hidden`, and the source list carries the content. Very long source labels can still touch, because the places are fixed and a pill is as wide as its label (at most 42% of the field, then an ellipsis).

The eight places are fixed. With more than eight sources the component draws the first eight. The accessible list includes every source. The default count includes every completed source, even those outside the field.

## Right to left

Pills use `inset-inline-start`, so their places mirror in RTL. The lines, rings and travelling dots mirror with them. Text, digits and the search icon do not mirror. Only Agent-UI tokens, logical properties and icons from `@tensquads/ui/icons` are used.

## Motion

| What | Duration and easing |
| --- | --- |
| Query types in | 0.75 s, linear by letter |
| Ring from the hub, small dots flash as it passes | 1.1 s, `--ts-ease-enter`, after 0.75 s |
| Line from the hub to a source | 0.35 s, `--ts-ease-enter` |
| Source to reading or done | 0.18 s and 0.22 s fades |
| Travelling dots (two for each reading source) | 0.45 s each in a 1 s loop, `--ts-ease-move` |
| Hub beat for each travelling dot | Same 1 s loop and delay as the dot (0.1 s or 0.6 s), `--ts-ease-move`. The hub reaches 1.1 times its size at 45% of the loop. |
| Tick on done | 0.32 s, `--ts-ease-enter` |
| Count | `RollingNumber` digits, `--ts-ease-move` |
| Finding chip | 0.32 s, `--ts-ease-pop` |

Only the reading state and the live dot loop, and only while `state` is `searching`.

A changing `clip-path` reveals the query. The caret and travelling dots use `translate`, and the ring uses `scale`. These animations need no per-frame layout.

### Reduced motion

Under `prefers-reduced-motion: reduce` or `[data-ts-motion-reduced]` there is no typing, ring, travelling dot, pulse, beat or flash. The line, the tick, the status text and a new finding fade in. The query and the count show their final value at once.

## OpenUI

Use `SearchActivity(state, sources, query?, sourceCount?, status?, findings?)`. Supply at least one source. Every source and finding needs a nonempty `id` and `label`. Optional arguments accept `null` as absent. `sourceCount` is a whole number of zero or more. The adapter reads `OpenUILocaleContext`.

During streaming, invalid partial props keep the last valid snapshot. The renderer gives the component whole findings only, so each finding shows when it is complete. This keeps partial labels out of the chips and live region. Arguments that arrive late do not replay the animations of sources that are already done.
