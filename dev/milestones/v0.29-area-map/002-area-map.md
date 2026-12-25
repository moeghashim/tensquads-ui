---
id: 002
title: AreaMap component
milestone: v0.29-area-map
category: component
priority: high
files: ["packages/ui/src/react/AreaMap/**", "packages/ui/src/react/index.ts", "packages/ui/src/styles/**", "packages/ui/src/openui/**", "apps/preview/src/**", "scripts/**", "fixtures/**", "package.json", "pnpm-lock.yaml", "README.md", "DESIGN.md", "llms.txt", "e2e/**"]
---

One map that an agent can fill in. Competitors near a store are its first use.

## Step 1: prove the loading (report before step 2)
- [x] `maplibre-gl` 6.23.1 (BSD-3-Clause) is a regular dependency. It loads with a dynamic import after mount, only when an `AreaMap` is near the viewport. A page without a map downloads none of it. A test on the built output proves that no other entry reaches it in a static way.
- [x] MapLibre 6 runs its worker from a separate module file. The packed package must work with no step from the consumer in Vite (dev and build) and in Next.js (dev and build). Try first the pattern of the squadmate portraits: copy the worker file into `dist` at build time and point to it with a static `new URL("./…", import.meta.url)`. If Next.js needs a file in `public/`, extend the existing `tensquads-ui` copy command and the provider pattern instead of a new way.
- [x] The two consumer fixtures build a page with an `AreaMap`. In a browser, the worker file answers 200 and the streets draw.
- [x] If neither way works, stop and report `BLOCKED` with what you measured.

## Props
- [x] `spot: { lat, lng, label }` and `places: readonly AreaMapPlace[]`. A place has `id`, `number`, `name`, `lat`, `lng`, and the same optional `details` and `dimmed` as `CompetitorMapPlace`.
- [x] `radiusKm?: number | null`. The ring is a true distance on the ground.
- [x] `highlightIds?: readonly string[] | null`. The other pins dim. `null` or no value dims nothing. An empty list dims all.
- [x] `gap?: AreaMapGap | null`, from the helper below.
- [x] `selectedId`, `defaultSelectedId`, `onSelectedChange` and `renderDetails` as in `CompetitorMap`. With no value, nothing is selected at first.
- [x] `status?: ReactNode` for the pill at the block-start inline-start corner, `label`, `locale`, and forwarded `<div>` props.
- [x] `source?: AreaMapSource` (`tiles`, `glyphs`, `attribution`), and `AreaMapSourceProvider` to set it one time for an app. The default is OpenFreeMap with its credit. The docs say that the default service has no uptime promise, that the browser of the reader asks it for tiles, and how to use an own copy.
- [x] Coordinates outside the valid range, and `NaN`, never break the map. Say in the docs what happens.

## The gap
- [x] `findAreaGap({ spot, places, radiusKm })` is a pure, server-safe function. It returns the largest sector around the spot with no place in it, as a compass direction (eight values) and the shape to draw, or `null` when no sector is at least 90 degrees wide. The same input always gives the same result. Export it from `@tensquads/ui/react` and from `@tensquads/ui/openui/server`.
- [x] Unit tests: no places, one place, places on all sides, two equal gaps, places outside the radius, places on the spot.
- [x] The docs say that a gap is only as good as the list of places.

## Drawing
- [x] The component owns the projection (Web Mercator, no rotation, no pitch). It computes the camera that fits the ring or the places, on the server too. Pins, spot, ring, gap and labels are React output, and they show in the server HTML.
- [x] MapLibre draws the streets below. While the map moves, the overlay stays on the streets in the same frame, with no React render for each frame.
- [x] The street style is our own: ground, parks, water, buildings, small roads, main roads, motorways, road names and area names, in Agent-UI tokens for light and dark. Names use `name:ar` or `name:en`, then `name`. Change of theme or language keeps the camera, the selection and the overlay.
- [x] The spot is a dot on the exact point with its label below. The label of the spot never hides a pin at 400 m and a 2 km ring. An area name does not show under the spot or a pin (a transparent symbol at each point keeps the space free).
- [x] Without WebGL, on an error, or offline: a plain ground, no console error, no empty box. Zoom buttons hide when they have no use.
- [x] Only the CSS rules of MapLibre that are needed. Do not ship its whole stylesheet.
- [x] Unmount removes the map, its listeners and its WebGL context. Ten mounts and unmounts leave no context behind.

## Use
- [x] Pins are buttons in one roving tab stop in number order, as in `CompetitorMap`. Selected and dimmed pins say so. Zoom in, zoom out and "Back to the start" are library buttons with names and focus rings. The canvas is not a tab stop.
- [x] Wheel, one finger and two fingers as the README says. A short hint shows when a person tries one finger, in both languages, in our look.
- [x] A 390 px phone and a 320 px card work. The credit stays readable and on screen.

## Motion
- [x] The camera flies in one time when the map first shows. The ring grows. A new place lands with one pulse; places that are there at first land one after the other. The gap fades in.
- [x] Reduced motion shows the end state at once. Use the motion tokens and recipes of the library.

## OpenUI
- [x] `AreaMapDataProvider` (`spot`, `places`) is the only way for an agent map to get coordinates. The host puts it around the chat.
- [x] `AreaMap(placeIds?, radiusKm?, highlightIds?, gap?, selectedId?, label?)`. No argument is a coordinate. No `placeIds` shows all places. `gap` is a boolean; the component calls `findAreaGap`.
- [x] An id that the host does not know is left out. If no id is known, or there is no provider, show a short plain message in place of the map and draw no pin. Never throw for it.
- [x] The prompt text tells the model to use known ids only and never to state a coordinate. The docs show how the host lists the ids in the prompt.
- [x] Streaming keeps the last valid map and the selection of the reader, as `CompetitorMap` does.

## Docs and gallery
- [x] The §12 checklist. `AreaMap.md`, fixtures, component page, card, task index and llms.txt. `CompetitorMap.md` says: a schematic drawing for places without coordinates; use `AreaMap` for real places.
- [x] The gallery page plays the example of the comp: Machu finds six places, then "Only the ones open after midnight" and "Where is the gap?" change the same map.

## Proof
- [x] One interaction spec in `en` and light: select, highlight, gap, zoom, back to the start, keyboard, and the state without WebGL. One RTL test: the map does not mirror.
- [x] `pnpm run check`, `pnpm run check:next`, the matching specs and smoke routes. Report each command and its exit code, and the size of what a page with a map downloads.
