# Onboarding demo

Guided five-stage onboarding demo showing how Petra and the squad research a local market, assemble a website and launch a tap-only menu in English and Arabic.

## What it shows

Stage guides: [Idea](#idea), [Market](#market), [Website](#website), [Menu](#menu), [Launch](#launch).

A five-stage multi-agent onboarding journey with a sticky top bar (brand mark at inline start, Petra squad panel `Popover` centred, **Demo data** badge at inline end) and a `StageTrack` for the full journey. The gallery hides this track in its native-width stage view. Visual reference: the approved comp folder [onboarding-demo](../../apps/preview/.impeccable/mocks/onboarding-demo/).

1. **Idea (Petra)**: Calm interview with quick-reply chips and a composer. Burger words open **Burgers**, café or coffee words open **Café**, and Mexican or taco words open **Cantina**. Any other answer replies honestly with the three sample menus and asks which is closest.
2. **Market (Machu)**: Finishing the Idea interview starts live research unless reduced motion is active, in which case the report opens immediately. Opening `/templates/onboarding?stage=market` shows Machu’s completed sample report.
   - **Live phase**: Renders a **View completed research** (`عرض نتائج البحث المكتملة`) button to skip straight to the report, four ticking `StatTile`s (`aria-live="off"` so ticking counts do not interrupt screen readers while `ActivityFeed` announces progress), the host-driven `ActivityFeed` with deterministic ticking counts, a map placeholder `Card` ("District map and competitor profiles" / "خريطة الحي وملفات المنافسين" with a loading `Badge`) containing a `10rem` rect map `Skeleton` and three text `Skeleton` lines (`65%`, `90%`, `76%`), and three gap placeholder `Card`s in `.ob-grid-3`, each containing two text `Skeleton` lines (`45%`, `85%`) and a `3.25rem` rect `Skeleton`.
   - **Completed report**: Explorable market report with `StatTile` metrics, price-level and open-now filters, `CompetitorMap` synced with a `DataTable` and detail card, comparable SAR prices in `Bars` with a highlighted owner row and target price marker, price-against-rating `ScatterPlot`, `HoursGrid` gap window, review themes in `Bars` and `InsightCard` gap cards with **Use this**.
3. **Website (Angkor)**: `WebsiteBuildFrame` assembles a one-page site section by section with research "why" notes, applied gap callouts and Desktop/Mobile and English/Arabic switches.
4. **Menu (Alexandria)** and **Launch (Rio)**: Mounts the tap-only `MenuKiosk` (`burgers`, `cafe` or `cantina`) with category tabs, item customisation `Drawer`, 15% VAT order summary, checkout confirmation and launch completion.

On both the **Market** and **Website** stages (`stage === "market" || stage === "website"`), `OnboardingDemo` docks Petra's composer (`.ob-petra-dock`, rendering `InterviewStage` with `working`) at the bottom of the stage.

### Idea

- Files: `InterviewStage.tsx`, `OnboardingDemo.tsx` and `onboarding-logic.ts` in `templates/onboarding/`. Copy the folder for the full flow.
- Data: Use `INTERVIEW_COPY` and `COMMON_COPY` from `data/onboarding-data.ts`. Keep the three menu keys from `data/menus.ts`.
- Styles: Load `onboarding.css` and `menu/menu-kiosk.css` after the library styles.
- Public imports: Use `Button`, `Input`, `Squadmate` and `StageTrack` from `@tensquads/ui/react`, `Icon` from `@tensquads/ui/icons` and `Locale` from `@tensquads/ui/schemas`.
- State: Start `OnboardingDemo` with `initialStage="idea"` and `INITIAL_INTERVIEW_STATE`. Keep the selected menu, fallback query, answers and extra notes together. Pass the chosen path to research.
- Checks: Enter an unknown idea and choose Café from the fallback. Answer the remaining questions by keyboard. Start research and check that the café report opens.

### Market

- Files: `ResearchStage.tsx`, `OnboardingDemo.tsx`, `InterviewStage.tsx` and `onboarding-logic.ts` in `templates/onboarding/`. Copy the folder to keep the website handoff.
- Data: Read the Burgers dataset from `data/onboarding-data.ts` with `getPathDataset`. Keep competitor IDs identical across the pins, table, hours and prices. Use `getDefaultAppliedGapIds` for the starting selection.
- Styles: Load `onboarding.css` and `menu/menu-kiosk.css` after the library styles. Keep the report scroll area above Petra’s composer. At 48rem and wider, show all four metrics in one row. Let their footnotes wrap.
- Public imports: Use `ActivityFeed`, `Badge`, `Bars`, `Button`, `Card`, `CompetitorMap`, `DataTable`, `EmptyState`, `HoursGrid`, `InsightCard`, `ScatterPlot`, `SegmentedControl`, `Skeleton`, `StatTile`, `Switch`, `SwitchThumb` and `squadmateCharacterName` from `@tensquads/ui/react`. Import `Locale` from `@tensquads/ui/schemas`.
- State: Render `<OnboardingDemo initialStage="market" initialPath="burgers" initialResearchPhase="result" />` for Machu’s completed report. Use `live` for the feed. Share the selected competitor across views. Pass `appliedGapIds` to the website.
- Checks: Open a pin and check the matching row and detail. Filter by price and clear the filter. Toggle a gap with Use this and verify its explanation on the website. Check the Arabic report at phone width.

### Website

- Files: `WebsiteStage.tsx`, `OnboardingDemo.tsx`, `InterviewStage.tsx`, `onboarding-logic.ts` and `menu/menu-logic.ts` in `templates/onboarding/`. Copy the folder with its photos.
- Data: Resolve the research gaps and sections from `data/onboarding-data.ts` with `resolveWebsiteSections`. Read menu photos and prices from `data/menus.ts`.
- Styles: Load `onboarding.css` and `menu/menu-kiosk.css` after the library styles.
- Public imports: Use `WebsiteBuildFrame`, `WebsiteBuildDevice`, `WebsiteBuildSection`, `WebsiteBuildSectionState` and `Button` from `@tensquads/ui/react`, `Icon` from `@tensquads/ui/icons` and `Locale` from `@tensquads/ui/schemas`.
- State: Start `OnboardingDemo` with `initialStage="website"`. Keep the menu path and applied gap IDs from research. Track the build step, device, site language and selected explanation separately.
- Checks: Switch to Mobile and Arabic. Open a section’s explanation and check its finding. Return to research and verify the selected gaps remain.

### Menu

- Files: `menu/MenuKiosk.tsx`, `menu/menu-logic.ts` and `OnboardingDemo.tsx` in `templates/onboarding/`. Keep the folder structure and photo assets.
- Data: Load items, modifiers and allergen IDs from `data/menus.ts`. Use the imported WebP photos and the menu’s own categories.
- Styles: Load `onboarding.css` and `menu/menu-kiosk.css` after the library styles.
- Public imports: Use `Badge`, `Button`, `Card`, `Drawer`, `SegmentedControl`, `Squadmate` and `Switch` with their parts from `@tensquads/ui/react`. Use `Icon` from `@tensquads/ui/icons` and `Locale` from `@tensquads/ui/schemas`.
- State: Start `OnboardingDemo` with `initialStage="menu"`. Keep category, item options, quantities and cart lines local to the kiosk. Preserve the receipt through checkout.
- Checks: Customise an item, add it twice and change the quantity. Check the subtotal, 15% VAT, total and checkout receipt. Try the Cantina filters with `initialPath="cantina"`.

### Launch

- Files: `OnboardingDemo.tsx`, `menu/MenuKiosk.tsx` and `menu/menu-logic.ts` in `templates/onboarding/`. Copy the folder to support Start over.
- Data: Use the launch copy and Rio’s stage from `data/onboarding-data.ts`. A checkout uses the selected menu from `data/menus.ts`.
- Styles: Load `onboarding.css` and `menu/menu-kiosk.css` after the library styles.
- Public imports: Use `Badge`, `Button`, `Card`, `Squadmate` and `StageTrack` from `@tensquads/ui/react` and `Icon` from `@tensquads/ui/icons`.
- State: Start `OnboardingDemo` with `initialStage="launch"` to open the sample receipt with its Publish action. During checkout, keep the kiosk mounted until Publish sets `published`. Start over resets the path, answers, selected gaps and publication state.
- Checks: Check the receipt, select Publish and confirm that Rio and the launch message appear. Activate Start over and check that Petra asks the first question. No action publishes a real store.

## Files

- `OnboardingDemo.tsx` — Root component coordinating the top bar, Petra squad panel, `StageTrack` and stage transitions; client file (`"use client"`, can be rendered directly from a Next.js App Router server page).
- `InterviewStage.tsx` — Idea interview conversation, quick-reply chips and composer; client file (`"use client"`).
- `ResearchStage.tsx` — Host-driven `ActivityFeed`, filters, `CompetitorMap`, `DataTable`, `Bars` price and theme charts, `ScatterPlot`, `HoursGrid` and `InsightCard` gap cards; client file (`"use client"`).
- `WebsiteStage.tsx` — `WebsiteBuildFrame` section assembly, research "why" notes and applied gap callouts; client file (`"use client"`).
- `onboarding-logic.ts` — Pure idea classification, competitor filtering, website section resolution and number/SAR formatting helpers; shared module, not a client file.
- `onboarding.css` — Top bar, stage layouts, responsive breakpoints and reduced-motion rules; stylesheet, not a client file.
- `data/onboarding-data.ts` — Invented English and Arabic demo datasets for Burgers, Café and Cantina; data module, not a client file.
- `data/menus.ts` — Menu items, dietary/allergen metadata, pricing and WebP photo imports for Burgers (`Night Griddle`), Café (`Dunes Roastery`) and Cantina (`Sol & Comal Cantina`); data module, not a client file.
- `menu/MenuKiosk.tsx` — Tap-only interactive menu kiosk with category tabs, customisation `Drawer`, cart summary and checkout receipt; client file (`"use client"`, can be rendered directly from a Next.js App Router server page).
- `menu/menu-logic.ts` — Pure cart pricing, 15% VAT totals, dietary exclusion and formatting helpers; shared module, not a client file.
- `menu/menu-kiosk.css` — Menu grid, sticky order summary, customisation drawer and responsive breakpoints; stylesheet, not a client file.

### Assets

Menu photos work with Vite URL strings and Next.js static image objects. `data/menus.ts` normalizes both sizes to URL strings.

All 52 food photos in `assets/` are 320 px and 640 px WebP image assets adapted from [`github.com/moeghashim/interactive-menu`](https://github.com/moeghashim/interactive-menu) (not client files):

- `assets/burgers-classic-smash-320.webp` — Classic Smash burger thumbnail (320 px WebP).
- `assets/burgers-classic-smash-640.webp` — Classic Smash burger photo (640 px WebP).
- `assets/burgers-classic-smash-no-cheese-320.webp` — Classic Smash no-cheese variant thumbnail (320 px WebP).
- `assets/burgers-classic-smash-no-cheese-640.webp` — Classic Smash no-cheese variant photo (640 px WebP).
- `assets/burgers-classic-smash-triple-bacon-320.webp` — Classic Smash triple-bacon variant thumbnail (320 px WebP).
- `assets/burgers-classic-smash-triple-bacon-640.webp` — Classic Smash triple-bacon variant photo (640 px WebP).
- `assets/burgers-nashville-chicken-320.webp` — Nashville Chicken burger thumbnail (320 px WebP).
- `assets/burgers-nashville-chicken-640.webp` — Nashville Chicken burger photo (640 px WebP).
- `assets/burgers-nashville-lettuce-wrap-320.webp` — Nashville Chicken lettuce-wrap variant thumbnail (320 px WebP).
- `assets/burgers-nashville-lettuce-wrap-640.webp` — Nashville Chicken lettuce-wrap variant photo (640 px WebP).
- `assets/burgers-smoky-bbq-320.webp` — Smoky BBQ burger thumbnail (320 px WebP).
- `assets/burgers-smoky-bbq-640.webp` — Smoky BBQ burger photo (640 px WebP).
- `assets/burgers-truffle-swiss-320.webp` — Truffle Swiss burger thumbnail (320 px WebP).
- `assets/burgers-truffle-swiss-640.webp` — Truffle Swiss burger photo (640 px WebP).
- `assets/burgers-truffle-swiss-no-cheese-320.webp` — Truffle Swiss no-cheese variant thumbnail (320 px WebP).
- `assets/burgers-truffle-swiss-no-cheese-640.webp` — Truffle Swiss no-cheese variant photo (640 px WebP).
- `assets/cafe-cortado-320.webp` — Cortado thumbnail (320 px WebP).
- `assets/cafe-cortado-640.webp` — Cortado photo (640 px WebP).
- `assets/cafe-iced-tea-320.webp` — Iced Tea thumbnail (320 px WebP).
- `assets/cafe-iced-tea-640.webp` — Iced Tea photo (640 px WebP).
- `assets/cafe-karak-tea-320.webp` — Karak Tea thumbnail (320 px WebP).
- `assets/cafe-karak-tea-640.webp` — Karak Tea photo (640 px WebP).
- `assets/cafe-latte-320.webp` — Latte thumbnail (320 px WebP).
- `assets/cafe-latte-640.webp` — Latte photo (640 px WebP).
- `assets/cafe-matcha-320.webp` — Matcha thumbnail (320 px WebP).
- `assets/cafe-matcha-640.webp` — Matcha photo (640 px WebP).
- `assets/drinks-cola-320.webp` — Cola thumbnail (320 px WebP).
- `assets/drinks-cola-640.webp` — Cola photo (640 px WebP).
- `assets/drinks-milkshake-320.webp` — Milkshake thumbnail (320 px WebP).
- `assets/drinks-milkshake-640.webp` — Milkshake photo (640 px WebP).
- `assets/drinks-sparkling-water-320.webp` — Sparkling Water thumbnail (320 px WebP).
- `assets/drinks-sparkling-water-640.webp` — Sparkling Water photo (640 px WebP).
- `assets/drinks-sprite-320.webp` — Sprite thumbnail (320 px WebP).
- `assets/drinks-sprite-640.webp` — Sprite photo (640 px WebP).
- `assets/mexican-birria-tacos-320.webp` — Birria Tacos thumbnail (320 px WebP).
- `assets/mexican-birria-tacos-640.webp` — Birria Tacos photo (640 px WebP).
- `assets/mexican-churros-320.webp` — Churros thumbnail (320 px WebP).
- `assets/mexican-churros-640.webp` — Churros photo (640 px WebP).
- `assets/mexican-elote-320.webp` — Elote thumbnail (320 px WebP).
- `assets/mexican-elote-640.webp` — Elote photo (640 px WebP).
- `assets/mexican-guacamole-320.webp` — Guacamole thumbnail (320 px WebP).
- `assets/mexican-guacamole-640.webp` — Guacamole photo (640 px WebP).
- `assets/mexican-mole-poblano-320.webp` — Mole Poblano thumbnail (320 px WebP).
- `assets/mexican-mole-poblano-640.webp` — Mole Poblano photo (640 px WebP).
- `assets/mexican-tres-leches-320.webp` — Tres Leches thumbnail (320 px WebP).
- `assets/mexican-tres-leches-640.webp` — Tres Leches photo (640 px WebP).
- `assets/sides-apple-pie-320.webp` — Apple Pie thumbnail (320 px WebP).
- `assets/sides-apple-pie-640.webp` — Apple Pie photo (640 px WebP).
- `assets/sides-fries-320.webp` — Fries thumbnail (320 px WebP).
- `assets/sides-fries-640.webp` — Fries photo (640 px WebP).
- `assets/sides-mashed-potato-320.webp` — Mashed Potato thumbnail (320 px WebP).
- `assets/sides-mashed-potato-640.webp` — Mashed Potato photo (640 px WebP).

## Copy it

Copy the complete `templates/onboarding/` folder, including `data/`, `menu/` and `assets/`. Keep all relative paths intact. This template does not require `templates/app-shell/`. Import both template stylesheets after the library styles following the [consumer stylesheet setup](../../README.md#styles-locale-and-theme):

```css
@import "./menu/menu-kiosk.css";
@import "./onboarding.css";
```

Then mount `<OnboardingDemo locale="en" />` from `./OnboardingDemo`.

## Data

All district names, competitors, reviews, prices and order figures are invented demo data with no network requests or API keys. Demo datasets live in `templates/onboarding/data/onboarding-data.ts` (`PathDataset`, `CompetitorRecord`, `LiveFeedStep`, `ReviewTheme`, `GapInsight`) and `templates/onboarding/data/menus.ts` (`MenuDefinition`, `MenuItem`, `MenuKind`). Numeric counts, ratings and SAR values format through `Intl.NumberFormat` (`en-US` and `ar-EG-u-nu-arab`). Template formatting helpers live in `onboarding-logic.ts` and `menu/menu-logic.ts`; `ActivityFeed` formats its own counts. Static localized copy, including opening hours, gap windows and numbers embedded in labels or findings, lives in the datasets.

- `OnboardingDemoProps` takes optional `locale` (`"en" | "ar"`), `initialStage`, `initialPath`, `initialResearchPhase`, `initialWebsiteBuildStep`, `initialWebsiteDevice`, `initialWebsiteWhyId`, `initialSquadOpen` and `initialInterviewState` for starting at any stage; it does not take external data props.
- `ResearchStageProps` (`templates/onboarding/ResearchStage.tsx`) accepts an optional `initialSelectedCompetitorId?: string | null` prop to preselect a competitor (defaulting to the first competitor in the active dataset).
- `MenuKiosk` (`templates/onboarding/menu/MenuKiosk.tsx`) can also be mounted standalone with `menu="burgers" | "cafe" | "cantina"`, `locale="en" | "ar"`, and optional `onCheckout`, `onPublish` and `onStartNewOrder` callbacks.
- Set `initialConfirmed` to `true` to open the kiosk at the order receipt.
- **Agent roles**: English role labels for Machu (`Market researcher`), Angkor (`Website builder`), Alexandria (`Catalog`), Rio (`Marketing`) and Pisa (`Orders`) come from `shownRoleTag` in `@tensquads/ui/squadmates` via `AGENT_SLUG_TO_ROLE` in `@tensquads/ui/schemas`. Petra's `"Lead"` label (because `shownRoleTag("master")` returns `null`) and all Arabic role translations live in `AGENT_ROLES` in `templates/onboarding/data/onboarding-data.ts`.
- **How "Use this" carries into the Website stage**: Each sample defines three `GapInsight` items in `templates/onboarding/data/onboarding-data.ts`, with two applied by default (`getDefaultAppliedGapIds`):
  - **Burgers** (`Night Griddle`): `gap-late` (`hero`) and `gap-price` (`menu`) start applied; `gap-speed` (`story`) starts off.
  - **Café** (`Dunes Roastery`): `gap-early` (`hero`) and `gap-price` (`menu`) start applied; `gap-custom` (`story`) starts off.
  - **Cantina** (`Sol & Comal Cantina`): `gap-midday` (`hero`) and `gap-price` (`menu`) start applied; `gap-dietary` (`story`) starts off.
  - Toggling **Use this** on an `InsightCard` updates `appliedGapIds`. In `WebsiteStage.tsx`, `resolveWebsiteSections` (`onboarding-logic.ts`) applies every active gap targeting a section: the first applied gap for that section replaces the section's `tag` with `gap[locale].websiteTag` and replaces its expandable "why" note with `gap[locale].websiteWhy`, and every applied gap renders an inline `.ob-site-applied` highlight callout with `gap[locale].websiteHighlight`.

## Components used

- `StageTrack` — five-stage progress track with squadmate owners.
- `ActivityFeed` — host-driven live research feed with Machu, step states and rolling counts.
- `CompetitorMap` — interactive SVG district map with numbered pins synced to the table, scatter plot and detail card.
- `HoursGrid` — hourly opening coverage with highlighted uncovered gap window.
- `WebsiteBuildFrame` — browser frame assembling website sections with research "why" notes.
- `StatTile` — neutral headline metrics formatted with `Intl` (`aria-live="off"` so only `ActivityFeed` announces live progress).
- `DataTable` — selectable competitor table synced with `CompetitorMap` and `ScatterPlot`.
- `Bars` — comparable SAR prices (with `highlight` for the owner's spot and `target` for the target price) and praise/complaint review themes.
- `ScatterPlot` — price-against-rating scatter plot with HTML axis titles (`scatterXLabel`, `scatterYLabel`), selectable competitor points and the owner's `highlight` spot.
- `InsightCard` — research gap cards attributed to Machu with **Use this** toggles that carry into `WebsiteStage`.
- `Squadmate` — portraits for Petra, Machu, Angkor, Alexandria, Pisa and Rio.
- `Popover`, `Drawer` — Petra's squad task panel and the menu item customisation sheet.
- `SegmentedControl`, `Switch`, `Card`, `Badge`, `Button`, `Input`, `Skeleton`, `EmptyState` — filters, toggles, surfaces, composer and fallbacks.
- `Icon` (`@tensquads/ui/icons`) — UI glyphs (`back`, `check`, `chevron`, `clock`, `plus`, `send`).

## Layout

- In `templates/onboarding/onboarding.css`, the sticky top bar uses `1fr auto 1fr` above `40rem` (`640px` at a 16px root) and stays at `inset-block-start: 0`. The main frame caps at `76rem`; Idea uses the narrow `48rem` maximum. Research's `.ob-grid-2` uses `minmax(0, 1.05fr) minmax(0, 1fr)` with a `--ts-space-4` gap; `.ob-grid-3` uses three equal columns (`repeat(3, minmax(0, 1fr))`). Review themes `.ob-themes-cols` uses `repeat(2, minmax(0, 1fr))` with a `--ts-space-5` gap. The website frame fills its column. The launch confirmation caps at `36rem`.
- Above `60rem` (`960px`), `templates/onboarding/menu/menu-kiosk.css` uses `minmax(0, 1fr) 21rem` for the menu and order summary, with a `--ts-space-5` gap. Item cards use `repeat(2, minmax(0, 1fr))` with a `--ts-space-4` gap.
- At viewport widths `<= 60rem` (`960px`), `templates/onboarding/onboarding.css` collapses `.ob-grid-2`, `.ob-grid-3`, `.ob-themes-cols` and `.ob-fallback-grid` to `1fr`. `templates/onboarding/menu/menu-kiosk.css` collapses the menu-and-summary layout to `minmax(0, 1fr)` and makes the order summary static; item cards still have two columns.
- At viewport widths `<= 40rem` (`640px`), `templates/onboarding/onboarding.css` changes the top bar to `auto 1fr auto` and tightens its gap to `--ts-space-2` and inline padding to `--ts-space-4`. At `<= 32.5rem` (`520px`), `templates/onboarding/menu/menu-kiosk.css` stacks item cards and customization toggles into `minmax(0, 1fr)`. Wide tables and `HoursGrid` scroll inside their own containers.

## Motion and reduced motion

Completed `StageTrack` rails fill and only the active stage's `Squadmate` animates. During live research (`templates/onboarding/ResearchStage.tsx`), `LIVE_TICK_TOTAL` is `10`: the timer starts at step `1`, ticks every `180 ms` (clamping `tickStep` at `LIVE_TICK_TOTAL`) to drive `ActivityFeed` step states and rolling counts, and resolves to `phase = "result"` via `onPhaseChange("result")` at tick `12` (`LIVE_TICK_TOTAL + 2`). `WebsiteBuildFrame` assembles section by section (`--ts-duration-enter`, 240 ms). Server rendering and the first client render use the same initial state. After hydration, `prefers-reduced-motion: reduce` or `[data-ts-motion-reduced]` sets `tickStep` to `LIVE_TICK_TOTAL` and resolves live research to the completed report immediately, and finishes website assembly without animations. An explicit `initialWebsiteBuildStep` keeps the requested build state.

## Right to left

Set `lang="ar" dir="rtl"` on `<html>` and pass `locale="ar"`. Every part mirrors automatically using logical CSS properties and `Intl`:

- **Top bar and `StageTrack`**: brand and Demo data badge swap inline edges, and stages advance right to left.
- **`ActivityFeed`**: header, step markers, body and count column mirror, with Arabic-Indic digits (`ar-EG-u-nu-arab`) and gender-neutral state labels.
- **`CompetitorMap` and `DataTable`**: the stylised SVG map, pin positions, area caption, details card and table columns mirror; arrow keys follow the inline direction.
- **`Bars` and `ScatterPlot`**: horizontal bar fills and the target marker (`inset-inline-start`) mirror; `ScatterPlot` mirrors the horizontal axis, ticks, points, owner highlight and left/right arrow navigation while keeping all HTML axis and tick text at 12 px (`--ts-text-xs-font-size`).
- **`HoursGrid` and `InsightCard`**: hour columns and row headers mirror with inline scrolling; `InsightCard` aligns its title, finding, squadmate attribution and toggle action to the logical start and end edges.
- **`WebsiteBuildFrame`, `MenuKiosk` and icons**: browser chrome and framed site content apply `lang` and `dir`, forward chevrons (`.ob-icon--fwd`) un-flip in RTL, and prices format as Arabic-Indic SAR via `Intl.NumberFormat`.

## Accessibility

- Every interactive control (quick replies, composer, send button, map pins, scatter points, bar tooltips, filters, `InsightCard` toggles, customisation controls and checkout buttons) has a localized accessible name.
- Only `ActivityFeed` is a polite live region during live research; the four headline `StatTile`s set `aria-live="off"` so ticking counts do not interrupt screen readers. Static facts use neutral text, never green.
- Every screen shows a visible **Demo data** (`بيانات تجريبية`) badge.
- Touch screens (`@media (pointer: coarse)`) size composer inputs to 16 px (`--ts-text-md-font-size`) to prevent iOS Safari zoom (PLAN.md D57).
- Keyboard users navigate stages, map pins, scatter points, table rows, `Popover` and `Drawer` with Tab, arrow keys, Enter/Space and Escape.
