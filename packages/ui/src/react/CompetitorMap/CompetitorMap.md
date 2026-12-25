# CompetitorMap

A stylised SVG area map with numbered competitor pins, a dashed radius, the owner's spot, and an optional selected place detail card.

It is a schematic drawing for places without coordinates. Use [AreaMap](../AreaMap/AreaMap.md) for real places.

```tsx
import { CompetitorMap, type CompetitorMapPlace } from "@tensquads/ui/react";

const places: CompetitorMapPlace[] = [
	{
		id: "griddle",
		number: 1,
		name: "Griddle & Co.",
		position: { x: 35, y: 32 },
		details: {
			badge: "Mid",
			facts: [
				{ label: "Signature item", value: "Classic Double Smash · SAR 41" },
				{ label: "Reviews", value: "4.6 (412)" },
				{ label: "Hours", value: "12:00 – 01:00" },
			],
			notes: [
				{ label: "Customers praise", value: "Crispy lacy edges and consistent brioche toast.", tone: "success" },
				{ label: "Common complaint", value: "45-minute delivery waits on Thursday nights.", tone: "danger" },
			],
		},
	},
];

export function NearbyCompetitors() {
	return (
		<CompetitorMap
			areaLabel="Olaya District"
			radius="2 km"
			spot={{ position: { x: 50, y: 50 }, label: "Your spot" }}
			places={places}
		/>
	);
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `places` | `readonly CompetitorMapPlace[]` | Yes | — | Numbered places, ordered by `number`. |
| `spot` | `CompetitorMapSpot` | Yes | — | The owner's planned spot. |
| `areaLabel` | `string` | No | — | Caption at the bottom inline start. |
| `radius` | `number \| string \| null` | No | — | A string such as `"2 km"` is added to the caption and draws the default ring. A number is the ring radius as a percentage of the map height (12 to 48). `0` or `null` hides the ring. |
| `label` | `string` | No | — | Name of the map region. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Pin numerals, pin names and default region name. |
| `selectedId` | `string \| null` | No | — | Selected place (controlled). `null` shows no details. |
| `defaultSelectedId` | `string \| null` | No | — | Selected place at first render. Defaults to the first by number. Later changes have no effect. |
| `onSelectedChange` | `(id: string \| null) => void` | No | — | Called when a pin is selected. |
| `renderDetails` | `((place: CompetitorMapPlace) => ReactNode) \| null` | No | — | Custom details card. `null` hides details. |

Other `<div>` props, except `children`, are forwarded.

### CompetitorMapPlace

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Place ID. |
| `number` | `number` | Yes | Pin number. |
| `name` | `string` | Yes | Place name. |
| `position` | `CompetitorMapPosition` | Yes | Position on the grid. |
| `dimmed` | `boolean` | No | Dims the pin. |
| `details` | `CompetitorMapPlaceDetails` | No | Details card. |

### CompetitorMapSpot

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `position` | `CompetitorMapPosition` | Yes | Position on the grid. |
| `label` | `string` | Yes | Name of the spot. |

### CompetitorMapPosition

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `x` | `number` | Yes | 0 to 100. |
| `y` | `number` | Yes | 0 to 100. |

### CompetitorMapPlaceDetails

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `badge` | `string` | No | Badge text. |
| `facts` | `readonly CompetitorMapDetailFact[]` | No | Fact rows. |
| `notes` | `readonly CompetitorMapDetailNote[]` | No | Note rows. |

### CompetitorMapDetailFact

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | Yes | Fact name. |
| `value` | `string` | Yes | Fact value. |

### CompetitorMapDetailNote

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | Yes | Note name. |
| `value` | `string` | Yes | Note text. |
| `tone` | `"default" \| "success" \| "danger"` | No | Note colour. |

## Keyboard and accessibility

- The map renders as a named `region`.
- When `places` is empty (`[]`), the React component still renders the map `region` (with its accessible name from `label`, the resolved `areaLabel`/`radius`, or the locale default `"Competitor map"` / `"خريطة المنافسين"`), the stylised SVG grid, the optional radius ring, the optional area caption, and the owner's `spot` marker, with no pin buttons and no details card. OpenUI rejects an empty `places` array (`min(1)`).
- Each pin is a `button` with an accessible name combining its number and place name (for example `"1, Griddle & Co."` in English or `"١، غريدل آند كو"` in Arabic) and `aria-pressed`.
- Pins form one roving tab stop (`createRovingFocus` from `@ui-sdk/core`). `ArrowRight` and `ArrowDown` move to the next pin in number order (`ArrowLeft` in RTL); `ArrowLeft` and `ArrowUp` move to the previous pin (`ArrowRight` in RTL); `Home` and `End` jump to the first and last pins.
- `Enter` or `Space` selects the focused pin. Moving focus with arrow keys does not change selection.
- In RTL (`dir="rtl"`), the stylised SVG, pin positions, area label, and details layout mirror automatically using logical CSS properties.

## OpenUI

Use `CompetitorMap(places, spot, radius?, selectedId?, areaLabel?, label?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`). The places array must contain at least one place. The radius and selection follow the prop rules above: omitting them draws the default ring and selects the first place in number order; explicit `null` hides the ring or clears selection, respectively.

While streaming, the adapter renders nothing until the props first pass validation. If a later chunk is incomplete or invalid, it keeps the last valid map visible, including the reader's selection. Each valid chunk updates the map. If the props are still invalid when streaming ends, the adapter throws the validation error.

The adapter applies `selectedId` even when it arrives after the map first renders during streaming. Changing the streamed id resets selection to that id. Pins remain interactive, and updates to other arguments preserve the reader's selection while the streamed id stays unchanged.

## Motion

Pins use a subtle hover scale (`--ts-duration-basic`, `--ts-ease-pop`) and press scale (`0.97`). Under `prefers-reduced-motion: reduce`, scale transitions are removed and only colour transitions remain.
