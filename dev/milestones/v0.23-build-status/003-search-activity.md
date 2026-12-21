---
id: 003
title: SearchActivity component
milestone: v0.23-build-status
category: component
priority: high
files: ["packages/ui/src/react/SearchActivity/**", "packages/ui/src/styles/**", "packages/ui/src/react/index.ts", "packages/ui/src/openui/**", "apps/preview/src/**", "e2e/**", "llms.txt"]
---

D70 "Scenes", Market. The search scene from `comp/` (`market-panel.mp4`, `market-panel-steps.jpg`, `comp/README.md` "Market scene"). It shows a web search that the host reports: what is searched, which sources are read, and what was found.

## Public API (fixed by D70)

```ts
type SearchActivitySource = {
	id: string;
	label: string;                              // "Reviews"
	state: "queued" | "reading" | "done";
};

type SearchActivityFinding = { id: string; label: string };   // "657 reviews"

type SearchActivityProps = Omit<ComponentProps<"div">, "children"> & {
	state: "searching" | "done";
	query?: string;                             // the search that runs now
	sources: readonly SearchActivitySource[];   // the first eight are drawn
	sourceCount?: number;                       // sources read so far
	status?: string;                            // "Reading · Reviews"
	findings?: readonly SearchActivityFinding[];
	locale?: Locale;
	labels?: Partial<SearchActivityLabels>;     // source count text, findings label, state words
};
```

Export `SearchActivity` and its types from `@tensquads/ui/react`.

## Acceptance criteria
- [ ] The component renders the search line (search icon, `query`, the source count), the field (a centre hub, the source pills in the eight fixed places of the comp, small dots between them), the status line with its live dot, and the findings row. The field keeps the proportions of the comp from an inline size of 280 px to 360 px (container query, no viewport breakpoint).
- [ ] A source pill shows its state with colour and with an icon: a quiet dot when queued, a pulsing dot in info colours when reading, a drawn tick in success colours when done. The line from the hub to a source is drawn when the source leaves `queued` and turns quiet when it is done.
- [ ] When `query` changes, the new text types in and a ring grows from the hub once. While a source is `reading`, dots travel from it to the hub. The hub beats when a dot arrives. Times and easing follow the table in `comp/README.md`.
- [ ] `sourceCount` uses `RollingNumber`. The count label is correct for 0, 1 and many in English and uses the Arabic plural forms and Arabic-Indic digits in Arabic.
- [ ] A new finding pops in once. Findings that are present on mount do not animate.
- [ ] Nothing loops when `state` is `done`: no pulsing dot, no travelling dots, and the live dot is steady in the success colour.
- [ ] Every transition is a result of a prop change. The component starts no timer that changes a source, the count or a finding.
- [ ] The field is decorative for assistive technology. The sources are also a list in which each item names its label and its state in words. One polite live region announces a new finding and the change to `done`; it is silent on mount.
- [ ] Reduced motion: no typing, ring, travelling dots or pulse. State changes fade and text shows at once.
- [ ] The source places mirror in RTL. Only tokens, logical properties and icons from the icon set are used.
- [ ] With more than eight sources the component draws the first eight, and `SearchActivity.md` states the limit.
- [ ] OpenUI: `SearchActivity(state, sources, query?, sourceCount?, status?, findings?)` with a server-safe schema, English and Arabic fixtures and both registry lines. Arguments that arrive late in a stream do not replay the animations of sources that are already done.
- [ ] `SearchActivity.md` documents props, states, the event-driven rule, accessibility, RTL, motion and reduced motion. The preview page shows the waiting, searching and done states, Arabic, and a "Play" control that steps through one demo search by changing props.
- [ ] Unit tests cover the states, the live-region rules, the plural forms, the eight-source limit and reduced motion. The PLAN.md §12 checklist is complete, and `pnpm run check`, the component docs spec and the smoke routes for the new page pass.
