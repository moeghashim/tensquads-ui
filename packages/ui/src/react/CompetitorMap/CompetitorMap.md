# CompetitorMap

A stylised SVG area map with numbered competitor pins, a dashed radius, the owner's spot, and an optional selected place detail card.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `places` | `readonly CompetitorMapPlace[]` | Numbered places on the stylised grid. Each item has `id`, `number`, `name`, `position` (`{ x, y }` from `0` to `100`), optional `dimmed`, and optional `details` (`badge`, `facts`, `notes`). Pins are ordered by `number`. |
| `spot` | `CompetitorMapSpot` | The owner's planned spot with `position` (`{ x, y }`) and `label`. |
| `areaLabel` | `string` | Area caption shown at the bottom inline-start corner of the map, such as `"Olaya District · 2 km"`. |
| `radius` | `number \| string \| null` | A string label (such as `"2 km"`) appends to `areaLabel` when not already present and draws the default dashed radius; a number sets the dashed circle radius as a percentage of the map height (`12` to `48`); `0` or `null` hides the radius ring. |
| `label` | `string` | Accessible name for the map region. Defaults to the resolved area label or `"Competitor map"` / `"خريطة المنافسين"`. |
| `locale` | `"en" \| "ar"` | Locale for pin numerals, accessible pin names, and default region label. Defaults to `"en"`. |
| `selectedId` | `string \| null` | Controlled selected place id. Pass `null` for no selection or details. |
| `defaultSelectedId` | `string \| null` | Initial selected place id when uncontrolled. Defaults to the first place in number order; `null` starts with no selection. Later changes to this prop do not update selection. |
| `onSelectedChange` | `(id: string \| null) => void` | Called when a pin is selected. Pair this with a table or list to keep both in sync. |
| `renderDetails` | `((place: CompetitorMapPlace) => ReactNode) \| null` | Custom renderer for the details card under the map. Pass `null` to hide details. |

```tsx
import { CompetitorMap } from "@tensquads/ui/react";

<CompetitorMap
	areaLabel="Olaya District"
	radius="2 km"
	spot={{ position: { x: 50, y: 50 }, label: "Your spot" }}
	places={[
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
	]}
/>;
```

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
