---
id: 004
title: SiteBuildMap component
milestone: v0.23-build-status
category: component
priority: high
files: ["packages/ui/src/react/SiteBuildMap/**", "packages/ui/src/styles/**", "packages/ui/src/react/index.ts", "packages/ui/src/openui/**", "apps/preview/src/**", "e2e/**", "llms.txt"]
---

D70 "Scenes", Website. The page map from `comp/` (`website-panel.mp4`, `website-panel-steps.jpg`, `comp/README.md` "Website scene"). It shows the whole page in small and fills it section by section as the host reports progress.

## Public API (fixed by D70)

```ts
type SiteBuildMapSection = {
	id: string;
	label: string;                               // "Order & checkout"
	shortLabel?: string;                         // chip text, "Order"; defaults to label
	state: "queued" | "building" | "done";
	kind?: "hero" | "grid" | "row" | "map";      // part layout; the first section defaults to "hero", the others to "row"
};

type SiteBuildMapProps = Omit<ComponentProps<"div">, "children"> & {
	sections: readonly SiteBuildMapSection[];
	address?: string;                            // "sara-cafe.tensquads.site"
	status?: string;                             // "Placing the headline"
	locale?: Locale;
	labels?: Partial<SiteBuildMapLabels>;        // state words, list names
};
```

Export `SiteBuildMap` and its types from `@tensquads/ui/react`.

## Acceptance criteria
- [ ] The component renders the browser bar with `address` (left-to-right text in both directions), the page map (a navigation row and one slot for each section), the status line with its live dot, and one chip for each section.
- [ ] A queued slot is a dashed outline with the section label in it. A building slot has the info outline, its parts drop in as placeholders one after the other while a light moves across the slot, and then each part takes its final colour. A done slot has a quiet solid outline and its parts in their final colours. The navigation row builds with the first section.
- [ ] The four `kind` layouts match the comp: hero (two headline bars, a button, an image block), grid (a title bar and four tiles), row (an icon block, two lines, a button), map (a map block, two lines, a pill). Slot heights and part boxes follow the `P` list in `comp/mock.mjs` at an inner inline size of 300 px and scale down to 260 px.
- [ ] A section chip shows its state with colour and with an icon: an empty ring when queued, a pulsing dot in info colours when building, a drawn tick in success colours when done.
- [ ] Times and easing follow the table in `comp/README.md`. Sections that are done on mount show their final state with no animation.
- [ ] Every transition is a result of a prop change. The component starts no timer that changes a section. When no section is `building`, nothing loops.
- [ ] The map is decorative for assistive technology. The chips are a list in which each item names the section and its state in words. One polite live region announces a section that changes to done; it is silent on mount.
- [ ] Reduced motion: no drop, no moving light and no pulse. Parts fade in with their final colour.
- [ ] The part layouts mirror in RTL. Only tokens and logical properties are used. The tiles and blocks use neutral placeholder tokens, not a brand colour.
- [ ] The map takes one to six sections. `SiteBuildMap.md` states the limit and what happens above it (the first six are drawn).
- [ ] OpenUI: `SiteBuildMap(sections, address?, status?)` with a server-safe schema, English and Arabic fixtures and both registry lines.
- [ ] `SiteBuildMap.md` documents props, states, the event-driven rule, accessibility, RTL, motion and reduced motion. The preview page shows the waiting, building and done states, Arabic, and a "Play" control that steps through the sections by changing props.
- [ ] Unit tests cover the states, the default `kind`, the live-region rules, the section limit and reduced motion. The PLAN.md §12 checklist is complete, and `pnpm run check`, the component docs spec and the smoke routes for the new page pass.
