# AreaMap

A map of real places around a spot: numbered pins, a distance ring, the gap and the streets under them. Competitors near a store are its first use. Use [CompetitorMap](../CompetitorMap/CompetitorMap.md) for places without coordinates.

```tsx
import { AreaMap, type AreaMapPlace, findAreaGap } from "@tensquads/ui/react";

const spot = { lat: 24.6935, lng: 46.685, label: "Your spot" };

const places: AreaMapPlace[] = [
	{
		id: "griddle",
		number: 1,
		name: "Griddle & Co.",
		lat: 24.6953,
		lng: 46.6816,
		details: {
			badge: "Mid",
			facts: [
				{ label: "Distance", value: "0.4 km away" },
				{ label: "Reviews", value: "4.6 (412)" },
				{ label: "Hours", value: "12:00 – 01:00" },
			],
			notes: [{ label: "Customers praise", value: "Crispy lacy edges.", tone: "success" }],
		},
	},
];

export function NearbyCompetitors() {
	return (
		<AreaMap
			spot={spot}
			places={places}
			radiusKm={2}
			gap={findAreaGap({ spot, places, radiusKm: 2 })}
			status="1 competitor within 2 km"
			label="Map of competitors near your spot"
		/>
	);
}
```

The coordinates above are samples. Give the places that your research found.

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `spot` | `AreaMapSpot` | Yes | — | The owner's spot: `lat`, `lng` and `label`. |
| `places` | `readonly AreaMapPlace[]` | Yes | — | Numbered places, ordered by `number`. |
| `radiusKm` | `number \| null` | No | — | A ring at this true distance on the ground. The camera fits the ring. Without it, the camera fits the spot, the places and any visible gap. |
| `highlightIds` | `readonly string[] \| null` | No | — | Pins outside the list dim. Omit the prop or pass `null` to use each place's `dimmed` flag alone. `[]` dims all. |
| `gap` | `AreaMapGap \| null` | No | — | The shape from `findAreaGap`, with a "Gap" label. |
| `selectedId` | `string \| null` | No | — | Selected place (controlled). |
| `defaultSelectedId` | `string \| null` | No | `null` | Selected place at first render. |
| `onSelectedChange` | `(id: string \| null) => void` | No | — | Called when a pin is selected. |
| `renderDetails` | `((place: AreaMapPlace) => ReactNode) \| null` | No | — | Custom details card. `null` hides details. |
| `status` | `ReactNode` | No | — | The pill at the block-start inline-start corner. It is a live region. |
| `label` | `string` | No | Localized "Map of places near your spot" | Name of the map region. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Numerals, names on the streets and the text of the map. |
| `source` | `AreaMapSource \| null` | No | OpenFreeMap | The streets. `null` draws the plain ground and asks no service. |

Other `<div>` props, except `children`, are forwarded.

### AreaMapDataProvider

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `spot` | `AreaMapSpot` | Yes | — | The spot of the maps from an OpenUI stream. |
| `places` | `readonly AreaMapPlace[]` | Yes | — | The places that the stream can name by id. |
| `children` | `ReactNode` | No | — | The chat or the renderer. |

### AreaMapSourceProvider

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `source` | `AreaMapSource \| null` | Yes | — | The streets of every map inside. `null` for the plain ground. |
| `children` | `ReactNode` | No | — | The app or the part of it with maps. |

### AreaMapPlace

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Place ID. |
| `number` | `number` | Yes | Pin number. |
| `name` | `string` | Yes | Place name. |
| `lat`, `lng` | `number` | Yes | Degrees. |
| `dimmed` | `boolean` | No | Dims the pin even if its id is in `highlightIds`. |
| `details` | `CompetitorMapPlaceDetails` | No | Details card, as in CompetitorMap. |

### Coordinates that are not possible

A latitude must be from -85.0511 to 85.0511, the limit of Web Mercator. A longitude must be from -180 to 180. A place outside these limits, or with `NaN`, has no pin. With such a spot, the map has no spot, ring or gap, and fits the places. With nothing to show, the map is a plain ground. A `radiusKm` that is not a number above 0 draws no ring. The component does not throw.

## The gap

```ts
import { findAreaGap } from "@tensquads/ui/react";

const spot = { lat: 24.6935, lng: 46.685 };
const places = [{ lat: 24.6953, lng: 46.6816 }];

const gap = findAreaGap({ spot, places, radiusKm: 2 });
gap?.direction; // "southeast"
```

`findAreaGap` returns the largest sector around the spot with no place in it: `direction` is one of eight compass directions, and `shape` is the closed outline on the ground. With `radiusKm`, only the places inside the ring count. A place on the spot has no direction and does not count. It returns `null` when no place counts, or when no sector is at least 90 degrees wide. Of two equal sectors, it takes the first clockwise from north. The same input always gives the same result. It is server-safe, and `@tensquads/ui/openui/server` also exports it.

A gap is only as good as the list of places. A place that the research did not find leaves a false gap. Tell the owner where the list comes from.

## In a chat

The host gives the spot and the places to `AreaMapDataProvider`. The model writes only ids and options. These are the three usual lines:

- All places: `root = AreaMap(null, 2)`
- A highlight: `root = AreaMap(null, 2, ["stack"])`
- The gap: `root = AreaMap(null, 2, null, true)`

This example is a complete chat. Its `transport` answers in place of your server. Remove it and set `endpoint` to your server.

```tsx
import {
	AreaMapDataProvider,
	type AreaMapPlace,
	Chat,
	ChatAssistantMessage,
	ChatComposer,
	ChatError,
	ChatLog,
	ChatReply,
	type ChatTransport,
	ChatUserMessage,
	ChatWorking,
	Suggestions,
	useChat,
} from "@tensquads/ui/react";

const spot = { lat: 24.6935, lng: 46.685, label: "Your spot" };
const places: AreaMapPlace[] = [
	{ id: "griddle", number: 1, name: "Griddle & Co.", lat: 24.6953, lng: 46.6816 },
	{ id: "stack", number: 2, name: "Stack & Bun", lat: 24.6968, lng: 46.6874 },
];

const transport: ChatTransport = async function* ({ turns }) {
	const last = turns.at(-1);
	const question = last?.role === "user" ? last.content : "";
	const line = question.includes("gap")
		? "root = AreaMap(null, 2, null, true)"
		: question.includes("midnight")
			? 'root = AreaMap(null, 2, ["stack"])'
			: "root = AreaMap(null, 2)";
	yield `Here is the map.\n\n\`\`\`openui\n${line}\n\`\`\``;
};

export function CompetitorChat() {
	const chat = useChat({ endpoint: "/api/chat", locale: "en", transport });

	return (
		<div style={{ blockSize: "100dvh" }}>
			<AreaMapDataProvider spot={spot} places={places}>
				<Chat aria-label="Competitor chat">
					<ChatLog>
						{chat.turns.map((turn, index) =>
							turn.role === "assistant" ? (
								<ChatAssistantMessage key={index} author="Petra">
									<ChatReply reply={turn.content} isStreaming={chat.busy && index === chat.turns.length - 1} />
								</ChatAssistantMessage>
							) : (
								<ChatUserMessage key={index}>{turn.role === "action" ? turn.action.summary : turn.content}</ChatUserMessage>
							),
						)}
						{chat.busy && chat.turns.at(-1)?.role !== "assistant" && <ChatWorking />}
						{chat.error && <ChatError onRetry={chat.retry}>{chat.error.message}</ChatError>}
					</ChatLog>
					<Suggestions
						items={["Show my competitors", "Which are open after midnight?", "Where is the gap?"]}
						disabled={chat.busy}
						onSelect={chat.send}
					/>
					<ChatComposer busy={chat.busy} onSend={chat.send} onStop={chat.stop} />
				</Chat>
			</AreaMapDataProvider>
		</div>
	);
}
```

### The prompt

The model can name only the ids in the prompt, and it knows only the facts in the prompt. Give it the id, the name and the opening hours of each place, and the direction from `findAreaGap`. Tell it to repeat the direction. A model cannot work it out from a list of names. `mode: "chat"` lets the reply hold text and maps.

```ts
import { buildSystemPrompt, findAreaGap } from "@tensquads/ui/openui/server";

const spot = { lat: 24.6935, lng: 46.685 };
const places = [
	{ id: "griddle", name: "Griddle & Co.", hours: "12:00 – 23:00", lat: 24.6953, lng: 46.6816 },
	{ id: "stack", name: "Stack & Bun", hours: "13:00 – 03:00", lat: 24.6968, lng: 46.6874 },
];
const gap = findAreaGap({ spot, places, radiusKm: 2 });

export const system = buildSystemPrompt({
	locale: "en",
	mode: "chat",
	extra: `Places on the map (use these ids in AreaMap, radius 2):
${places.map((place) => `- ${place.id}: ${place.name}, open ${place.hours}`).join("\n")}
Gap: ${gap ? `${gap.direction} of the spot` : "none"}.
When you speak about the gap, repeat this direction. Do not work it out.`,
});
```

### The language of the reader

The library does not translate your data. Give the names, the spot label and the facts in the language of the reader. This map has one Arabic pin name:

```tsx
import { AreaMap } from "@tensquads/ui/react";

export function ArabicMap() {
	return (
		<AreaMap
			locale="ar"
			spot={{ lat: 24.6935, lng: 46.685, label: "موقعك" }}
			places={[{ id: "griddle", number: 1, name: "مطعم جريدل", lat: 24.6953, lng: 46.6816 }]}
		/>
	);
}
```

## Streets and their source

`AreaMap` uses [MapLibre GL JS](https://maplibre.org/) for the streets only. It loads when a map comes near the viewport, so a page without a map downloads none of it. The download is about 270 KB for the library and 145 KB for its worker (gzip). Vite 8 and Next.js need no step: the worker is a file of the package. The dev server of Vite 7 and older does not serve it, as with the squadmate portraits.

The default source is [OpenFreeMap](https://openfreemap.org/), with data from [OpenStreetMap](https://www.openstreetmap.org/copyright). The credit always shows on the map. The service is free and has **no uptime promise**, and the browser of the reader asks it for the tiles, so it sees the address of the reader and the area of the map. For an app with real users, run your own copy of the data (OpenFreeMap publishes how to host it) and set it once:

```tsx
import { AreaMapSourceProvider, type AreaMapSource } from "@tensquads/ui/react";

const source: AreaMapSource = {
	tiles: "https://maps.example.com/planet", // TileJSON, or a template with {z}/{x}/{y}
	glyphs: "https://maps.example.com/fonts/{fontstack}/{range}.pbf",
	attribution: "© OpenStreetMap",
};

export function App({ children }: { children: React.ReactNode }) {
	return <AreaMapSourceProvider source={source}>{children}</AreaMapSourceProvider>;
}
```

The tiles must be vector tiles in the OpenMapTiles schema, and the glyphs must hold "Noto Sans Regular".

### No outside request

An app that must not contact an outside service sets `source={null}` on a map, or one time with `<AreaMapSourceProvider source={null}>`. The map is then the plain ground: it downloads no MapLibre, sends no request, shows no credit and has no zoom buttons. The source prop of one map still wins over the provider.

Without WebGL 2 or if no street tile loads during the first load, the pins, ring and gap appear on plain ground without zoom buttons. If some tiles load, a missing tile or a later network outage leaves the drawn streets, gestures and zoom buttons in place. If the browser loses the WebGL context, the map returns to plain ground without zoom buttons. The server HTML shows this ground too.

## Moving the map

Mouse and touch gestures, the hint and the zoom controls become available when the streets load. On plain ground, you can still select pins and move between them with the keyboard.

- A wheel scrolls the page.
- One finger scrolls the page. If it starts sideways, a short hint above the credit says to use two. A vertical scroll shows no hint.
- Two fingers move and zoom the map.
- A mouse drags the map.
- "Zoom in", "Zoom out" and "Back to the start" are buttons at the block-start inline-end corner. The canvas is not a tab stop.

When the places or the radius change what the map must show, the view eases to the new start view in 400 ms. A reader who has moved the map keeps the same ground in view.

## Print

A printed map has no buttons, hint, status or selected pin. In a flush `Card` the map runs to the edges of the card. When the streets are loaded, the map takes its size on paper (640 px wide, or the width that `CompetitorReport` sets) and draws itself before the browser prints. A map that never came into view, or that has no streets, prints on the plain ground. The credit of the map data prints.

## Keyboard and accessibility

- The map is a named `region`.
- Each pin is a `button` with its number, name and, when it is dimmed, the word "dimmed" (`"3, Stack & Bun, dimmed"`). `aria-pressed` says which pin is selected.
- Pins form one roving tab stop in number order. `ArrowRight` and `ArrowDown` move to the next pin (`ArrowLeft` in RTL), `ArrowLeft` and `ArrowUp` to the previous one (`ArrowRight` in RTL), and `Home` and `End` to the first and last.
- `Enter` or `Space` selects the focused pin. Focus on a pin outside the view moves the map to it.
- A map does not mirror: east stays on the right in Arabic. Only the controls and the text follow the direction.

## Motion

When the map first shows, the camera flies in unless a pin already has focus. A focused pin appears immediately, even while the streets load. The ring grows, and the pins that are there at that moment land one after the other with one pulse. A later new pin lands at once with one pulse. The gap fades in. With `prefers-reduced-motion: reduce`, and in the server HTML, every part shows its end state at once.

## OpenUI

Use `AreaMap(placeIds?, radiusKm?, highlightIds?, gap?, selectedId?, label?)`. No argument is a coordinate. The host gives the coordinates with `AreaMapDataProvider` around the chat. The section [In a chat](#in-a-chat) shows it.

Omit `placeIds` or pass `null` to show all places with valid coordinates. The map skips unknown ids. Set `gap` to `true` to call `findAreaGap` with the displayed places and `radiusKm`. Dimming a pin does not exclude it from the calculation.

While a list is incomplete and has no valid place yet, the renderer keeps the last valid map if one exists. A finished, valid program shows a short message for an empty list, no matching places or a missing provider. The adapter hides this message while streaming or when the renderer detects a damaged program.

A new `selectedId` replaces the reader's selection only when it names a displayed pin. Omitting it preserves the selection. A change to `null` clears the selection when the stream ends.
