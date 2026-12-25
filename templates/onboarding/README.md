# Onboarding demo

Guided five-stage onboarding demo showing how Petra and the squad research a local market, assemble a website and launch a menu with tap and simulated voice ordering in English and Arabic.

## What it shows

Stage guides: [Idea](#idea), [Market](#market), [Website](#website), [Menu](#menu), [Launch](#launch).

A five-stage multi-agent onboarding journey with a sticky top bar (brand mark at inline start, a hand-built `nav` of five stage buttons centred, **Demo data** badge at inline end). Under the top bar the screen has two sides (PLAN.md D70):

- **Work view** (inline start): the work of the current stage. From Market on, the **Petra bar** docks at its block end. It is the one place to talk to Petra.
- **Build status rail** (inline end): a read-only `BuildStatus` panel. It shows "Step n of m", a stage meter, a "Now" card with the working squadmate, a title, a status line, a progress bar and an optional work scene, then the "Done" and "Next" lists. It has no text box and no button. "Full page" mode hides it. At `60rem` (960 px) and below it folds into a one-line status strip that opens the same panel in a `Drawer`.

Visual reference: the approved comp folders [onboarding-demo](../../apps/preview/.impeccable/mocks/onboarding-demo/) and `dev/milestones/v0.23-build-status/comp/` (D70).

1. **Idea (Petra)**: Petra's interview is the work view, at a readable line length, with quick-reply chips and a composer ("Message Petra"). Burger words open **Burgers**, café or coffee words open **Café**, and Mexican or taco words open **Cantina**. Any other answer replies honestly with the three sample menus and asks which is closest. The rail's scene is the brief sheet (Business, Location and hours, Price range). Each field fills in when its answer arrives, and the field that waits says "Waiting for your answer". With all three answers the title changes from "Petra is writing your brief" to "Petra has your brief", and the status reads "3 of 3 answers · ready for market research".
2. **Market (Machu)**: Finishing the Idea interview starts live research unless reduced motion is active, in which case the report opens immediately. Opening `/templates/onboarding?stage=market` shows Machu’s completed sample report.
   - **Live phase**: Renders a **View completed research** (`عرض نتائج البحث المكتملة`) button to skip straight to the report, four `StatTile`s (`aria-live="off"`) that show "—" until their value lands, the host-driven `ActivityFeed` with Machu's still portrait (`squadmate="machu"`, `animated={false}`, D33), then the next parts of the report in their shape: a filter-bar `Skeleton` (`2.25rem`), a map placeholder `Card` ("District map and competitor profiles" / "خريطة الحي وملفات المنافسين" with a loading `Badge`) next to the activity card, a `.ob-grid-2` with the price chart `Card` (five bar `Skeleton`s) and the scatter `Card` (one `11.5rem` `Skeleton`), and a full-width opening-hours `Card` (four label and bar rows). The price, scatter and opening-hours placeholders use the titles and subtitles from the completed report. The rail's scene is `SearchActivity`: the query, eight sources that go from waiting to reading to done, and the findings. See [Motion and reduced motion](#motion-and-reduced-motion) for when each tile reveals its number.
   - **Completed report**: Explorable market report with `StatTile` metrics, price-level and open-now filters, `AreaMap` synced with a `DataTable` and detail card, comparable SAR prices in `Bars` with a highlighted owner row and target price marker, price-against-rating `ScatterPlot`, `HoursGrid` gap window, review themes in `Bars` and `InsightCard` gap cards with **Use this**. The rail keeps the finished search and its four findings.
3. **Website (Angkor)**: `WebsiteBuildFrame` builds a one-page site section by section with `followBuild`, research "why" notes, applied gap callouts and Desktop/Mobile and English/Arabic switches. The rail's scene is `SiteBuildMap`, which is the list of build steps, so the frame has `showSteps={false}` and fills the work view. The "why" notes open from the section triggers in the frame. In "Full page" mode the rail is hidden, so the frame shows its own side list of steps (`showSteps`). The frame and the map read one build tick, so they always show the same section in work.
4. **Menu (Pisa)** and **Launch (Rio)**: Mounts `MenuKiosk` for tap and simulated voice ordering (`burgers`, `cafe` or `cantina`) with category tabs, item customisation `Drawer`, 15% VAT order summary, checkout confirmation and launch completion. The rail's "Now" card states what is ready and what the owner can do next. These stages have no scene and no loop.

From Market on, `PetraBar` docks under the work view. It shows Petra at 30 px (the squad popover trigger), her latest line, at most two suggestion chips and one input named "Ask Petra". The **Conversation** button opens the same conversation as the Idea stage above the bar. The log opens at the latest message and keeps each answered turn. The bar and log show the same latest reply. "Next" is quiet (`outline`, `data-next="waiting"`) while the work of the stage runs, and is the main action (`solid`, `data-next="ready"`) when it is done. The page header buttons of Market and Website are `outline`, so there is one main action. A direct stage link starts with Petra’s introduction and the current stage line. Answered interview turns stay in the log without a second introduction. Unanswered questions stay in Idea.

When the work ends, `StageStatus` confirms it once: the badge changes from "Research in progress" to "Research complete" (page header) or from "Build in progress" to "Website ready" (preview tool row, so it stays in view while the preview follows the build). The check draws once, only if the owner saw the work run. With reduced motion the finished badge shows at once.

### Idea

- Files: `InterviewStage.tsx`, `BuildRail.tsx`, `OnboardingDemo.tsx` and `onboarding-logic.ts` in `templates/onboarding/`. Copy the folder for the full flow.
- Data: Use `INTERVIEW_COPY`, `COMMON_COPY` and `BUILD_STATUS_COPY` from `data/onboarding-data.ts`. Keep the three menu keys from `data/menus.ts`.
- Styles: Load `onboarding.css` and `menu/menu-kiosk.css` after the library styles. The interview column is at most `46rem` wide.
- Public imports: Use `BuildStatus`, `Button`, `Input` and `Squadmate` from `@tensquads/ui/react`, `Icon` from `@tensquads/ui/icons` and `Locale` from `@tensquads/ui/schemas`.
- State: Start `OnboardingDemo` with `initialStage="idea"` and `INITIAL_INTERVIEW_STATE`. Keep the selected menu, fallback query, answers and extra notes together in one `InterviewState`. The rail's brief sheet and title read the same answers; `isInterviewDone` is true after the third. Pass the chosen path to research.
- Checks: Enter an unknown idea and choose Café from the fallback. Answer the remaining questions by keyboard and watch each brief field fill in the rail. Start research and check that the café report opens.

### Market

- Files: `ResearchStage.tsx`, `build-progress.ts`, `BuildRail.tsx`, `PetraBar.tsx`, `StageStatus.tsx`, `OnboardingDemo.tsx`, `InterviewStage.tsx` and `onboarding-logic.ts` in `templates/onboarding/`. Copy the folder to keep the website handoff.
- Data: Read the Burgers dataset from `data/onboarding-data.ts` with `getPathDataset`. Each `LiveFeedStep` gives one search: its `query`, its pair of `sources` and its finding (`count` and `unit`). Keep competitor IDs identical across the pins, table, hours and prices. Use `getDefaultAppliedGapIds` for the starting selection.
- Styles: Load `onboarding.css` and `menu/menu-kiosk.css` after the library styles. Keep the report scroll area above the Petra bar. At 48rem and wider, show all four metrics in one row. Let their footnotes wrap.
- Public imports: Use `ActivityFeed`, `AreaMap`, `Badge`, `Bars`, `BuildStatus`, `Button`, `Card`, `DataTable`, `EmptyState`, `HoursGrid`, `InsightCard`, `ScatterPlot`, `SearchActivity`, `SegmentedControl`, `Skeleton`, `StatTile`, `Switch`, `SwitchThumb` and `squadmateCharacterName` from `@tensquads/ui/react`. Import `Locale` from `@tensquads/ui/schemas`.
- State: Render `<OnboardingDemo initialStage="market" initialPath="burgers" initialResearchPhase="result" />` for Machu’s completed report. Use `live` for the run. Keep one `researchTick` in the host and derive the feed, the stat tiles and the rail's `SearchActivity` from `researchSnapshot` in `build-progress.ts`. Share the selected competitor across views. Pass `appliedGapIds` to the website.
- Checks: Watch a live run. Check that each finding appears in the rail when its feed step finishes. Verify the matching tile against the [travelling finding rules](#motion-and-reduced-motion). Open a pin and check the matching row and detail. Filter by price and clear the filter. Toggle a gap with Use this and verify its explanation on the website. Check the Arabic report at phone width.

### Website

- Files: `WebsiteStage.tsx`, `build-progress.ts`, `BuildRail.tsx`, `PetraBar.tsx`, `StageStatus.tsx`, `OnboardingDemo.tsx`, `onboarding-logic.ts` and `menu/menu-logic.ts` in `templates/onboarding/`. Copy the folder with its photos.
- Data: Resolve the research gaps and sections from `data/onboarding-data.ts` with `resolveWebsiteSections`. Read menu photos and prices from `data/menus.ts`.
- Styles: Load `onboarding.css` and `menu/menu-kiosk.css` after the library styles.
- Public imports: Use `Badge`, `WebsiteBuildFrame`, `WebsiteBuildDevice`, `WebsiteBuildSection`, `SiteBuildMap`, `BuildStatus` and `Button` from `@tensquads/ui/react`, `Icon` from `@tensquads/ui/icons` and `Locale` from `@tensquads/ui/schemas`.
- State: Start `OnboardingDemo` with `initialStage="website"`. Keep the menu path and applied gap IDs from research. Keep one `buildTick` in the host: `WebsiteStage` maps it to section states with `sectionState`, and the rail's `SiteBuildMap` reads `buildSnapshot`. Track the device, site language and selected explanation in `WebsiteStage`. Pass `showSteps` as the "Full page" state: the frame shows its side list only in Full page mode. When the rail folds into the status strip, open the strip to see the map.
- Checks: Watch the build and check that the map and the frame show the same section in work, and that only the squadmate in the rail's "Now" card moves. Open "Full page" and check that the frame shows its list of steps. Switch to Mobile and Arabic. Open a section’s explanation and check its finding. Return to research and verify the selected gaps remain.

### Menu

- Files: `menu/MenuKiosk.tsx`, `menu/menu-logic.ts`, `BuildRail.tsx`, `PetraBar.tsx` and `OnboardingDemo.tsx` in `templates/onboarding/`. Keep the folder structure and photo assets.
- Data: Load items, modifiers and allergen IDs from `data/menus.ts`. Use the imported WebP photos and the menu’s own categories. The rail's "Now" card reads the item count from `getMenu`.
- Styles: Load `onboarding.css` and `menu/menu-kiosk.css` after the library styles.
- Public imports: Use `Badge`, `BuildStatus`, `Button`, `Card`, `Drawer`, `SegmentedControl`, `Squadmate` and `Switch` with their parts from `@tensquads/ui/react`. Use `Icon` from `@tensquads/ui/icons` and `Locale` from `@tensquads/ui/schemas`.
- State: Start `OnboardingDemo` with `initialStage="menu"`. Keep category, item options, quantities and cart lines local to the kiosk. Preserve the receipt through checkout. The rail keeps the Menu stage `running` with `progress={1}`: Pisa shows `done` and nothing loops.
- Voice controls: Choose **Simulate voice order** (محاكاة طلب صوتي) to add a sample item. Choose **Keyboard** (لوحة المفاتيح), enter an item in **Type order** (طلب مكتوب) and choose **Add** (أضف).
- Checks: Customise an item, add it twice and change the quantity. Check the subtotal, 15% VAT, total and checkout receipt. Try the Cantina filters with `initialPath="cantina"`.

### Launch

- Files: `OnboardingDemo.tsx`, `BuildRail.tsx`, `PetraBar.tsx`, `menu/MenuKiosk.tsx` and `menu/menu-logic.ts` in `templates/onboarding/`. Copy the folder to support Start over.
- Data: In `data/onboarding-data.ts`, use `BUILD_STATUS_COPY` for the rail, `COMMON_COPY` for the published store heading and card, and `PETRA_BAR_COPY` for Petra’s reply. A checkout uses the selected menu from `data/menus.ts`.
- Styles: Load `onboarding.css` and `menu/menu-kiosk.css` after the library styles.
- Public imports: Use `Badge`, `BuildStatus`, `Button`, `Card` and `Squadmate` from `@tensquads/ui/react` and `Icon` from `@tensquads/ui/icons`.
- State: Start `OnboardingDemo` with `initialStage="launch"` to open the sample receipt with its Publish action. During checkout, keep the kiosk mounted until Publish sets `published`. Publish marks every stage done in the rail. Start over resets the path, answers, notes, draft, research tick, build tick, selected gaps and publication state.
- Checks: At 390 px check that "Publish store with Petra" and "Start a new order" wrap to two rows and no label is cut. Check the receipt, select Publish and confirm that Rio and the launch message appear and the rail says the store is published. Activate Start over and check that Petra asks the first question and the brief is empty. No action publishes a real store.

## Files

- `OnboardingDemo.tsx` — Root component coordinating the top bar, the stage pills, the work view, the Build status rail, the phone status strip and `Drawer`, the Petra squad popover, the shared research and build ticks, and stage changes; client file (`"use client"`, can be rendered directly from a Next.js App Router server page).
- `TopBar.tsx` — `TopBar`: the brand, the stage track with its sliding pill and the Demo data badge; memoized, so a research or build tick does not render it; client file (`"use client"`).
- `stage-transition.ts` — `transitionStage` and `settleStageTransition`: the motion of every change of the work view (see **Transitions**); client file (`"use client"`).
- `InterviewStage.tsx` — `InterviewLog` (the one conversation with Petra, shared by the Idea view and the Petra bar) and `InterviewStage` (the Idea work view with quick-reply chips and the "Message Petra" composer); client file (`"use client"`).
- `BuildRail.tsx` — `buildRailModel` (the stages, title, status and progress for the current stage), `BuildRail` (`BuildStatus` with the current stage’s optional scene) and `BriefSheet` (the Idea scene); client file (`"use client"`).
- `PetraBar.tsx` — The Petra bar under the work view from Market on: latest line, suggestion chips, "Ask Petra" input and the conversation above the bar; client file (`"use client"`).
- `build-progress.ts` — Pure research and build schedules (`researchDelay`, `buildDelay`) and the snapshots that the work view and the rail both read (`researchSnapshot`, `buildSnapshot`, `sectionState`); shared module, not a client file.
- `StageStatus.tsx` — `StageStatus`: the running and done badge of Market and Website, with the drawn check; client file (`"use client"`).
- `ResearchStage.tsx` — Live research view that reads the shared `ResearchSnapshot` (`ActivityFeed` and stat tiles), then the report with filters, `AreaMap`, `DataTable`, `Bars` price and theme charts, `ScatterPlot`, `HoursGrid` and `InsightCard` gap cards; client file (`"use client"`).
- `WebsiteStage.tsx` — `WebsiteBuildFrame` that follows the shared `buildTick` (`followBuild`), research "why" notes and applied gap callouts; client file (`"use client"`).
- `finding-travel.ts` — `useFindingTravel`, the travelling finding of the Market run (PLAN.md D73): a copy of a new finding chip travels from the rail to its stat tile, and the tile shows its number when the copy lands; client file (`"use client"`).
- `onboarding-logic.ts` — Pure idea classification, competitor filtering, website section resolution and number/SAR formatting helpers; shared module, not a client file.
- `onboarding.css` — Top bar, stage layouts, responsive breakpoints and reduced-motion rules; stylesheet, not a client file.
- `data/onboarding-data.ts` — Invented English and Arabic demo datasets for Burgers, Café and Cantina, and the copy of the rail (`BUILD_STATUS_COPY`) and the Petra bar (`PETRA_BAR_COPY`); data module, not a client file.
- `data/menus.ts` — Menu items, dietary/allergen metadata, pricing and WebP photo imports for Burgers (`Night Griddle`), Café (`Dunes Roastery`) and Cantina (`Sol & Comal Cantina`); data module, not a client file.
- `menu/MenuKiosk.tsx` — Interactive menu kiosk with tap and simulated voice ordering, category tabs, customisation `Drawer`, cart summary and checkout receipt; client file (`"use client"`, can be rendered directly from a Next.js App Router server page).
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

The page:

```tsx
import { OnboardingDemo } from "./OnboardingDemo";

export default function Page() {
	return <OnboardingDemo locale="en" />;
}
```

## Data

The district names are real districts of Riyadh. The competitors, their positions, reviews, prices and order figures are invented demo data. The template needs no API key. Its only request to another service is for the streets of the map.

### What you give the map

The market report draws `AreaMap`. In your app, give it what your research found:

- The owner's spot and the radius: `spot` and `radiusKm` of each `PathDataset`.
- Each competitor: an `id`, a pin number, a name, `lat` and `lng`. `distanceKm` in the data must agree with the coordinates.
- A street source. The default is [OpenFreeMap](https://openfreemap.org/), an outside service with no uptime promise that sees the address of the reader and the area of the map. For an app with real users, set your own with `AreaMapSourceProvider` around the template ([AreaMap](../../packages/ui/src/react/AreaMap/AreaMap.md#streets-and-their-source)).

The map is useful without the streets: without a network or WebGL the same pins and ring show on a plain ground. No stage waits for it. Demo datasets live in `templates/onboarding/data/onboarding-data.ts` (`PathDataset`, `CompetitorRecord`, `LiveFeedStep`, `ReviewTheme`, `GapInsight`) and `templates/onboarding/data/menus.ts` (`MenuDefinition`, `MenuItem`, `MenuKind`). Numeric counts, ratings and SAR values format through `Intl.NumberFormat` (`en-US` and `ar-EG-u-nu-arab`). Template formatting helpers live in `onboarding-logic.ts` and `menu/menu-logic.ts`; `ActivityFeed` formats its own counts. Live step labels describe the work and may include a distance or time. The count column shows progress, and the stat tile shows the final total.

- `OnboardingDemoProps` takes optional `locale` (`"en" | "ar"`), `initialStage`, `initialPath`, `initialResearchPhase`, `initialWebsiteBuildStep`, `initialWebsiteDevice`, `initialWebsiteWhyId`, `initialSquadOpen` and `initialInterviewState` for starting at any stage; it does not take external data props.
- `ResearchStageProps` (`templates/onboarding/ResearchStage.tsx`) takes `research: ResearchSnapshot` (the shared progress), `onViewCompleted` and an optional `initialSelectedCompetitorId?: string | null` prop to preselect a competitor (defaulting to the first competitor in the active dataset). `WebsiteStageProps` takes `buildTick: number`.
- **Research run** (`build-progress.ts`): one search for each of the four `LiveFeedStep`s. A search has six events: the query, source A reading, source B reading, source A done, source B done and the finding. `researchTick` counts events from `0` (nothing yet) to `RESEARCH_TICKS` (`24`, all done). `researchSnapshot(tick, dataset, locale)` returns `{ done, progress, current, query, sources, sourceCount, findings, sceneStatus, railStatus, feedSteps, statsLanded }`. Each search supplies two pills from `LiveFeedStep.sources[locale]`. The feed and rail name the same pair. After both finish, the scene shows “Summarizing results” until the finding arrives. A finding is the step's `count` and `unit`, for example "1,240 reviews".
- **Website build** (`build-progress.ts`): `buildTick` counts two ticks for each of the four sections. Odd tick `2i + 1`: section `i` is building. Even tick `2i + 2`: section `i` is done and the next waits. `BUILD_TICKS` (`8`) is the finished site. `buildSnapshot(tick, sections, locale)` returns `{ done, progress, mapSections, railStatus }`; `mapSections` use the kinds `hero`, `row` (story), `grid` (menu) and `map` (location).
- **Rail model** (`BuildRail.tsx`): `buildRailModel(input)` takes `{ locale, stage, path, interview, research, build, appliedGapCount, menuItemCount, published }` and returns `{ heading, stages, title, status, progress, stepText, stripName }`. The Idea stage's "Done" line shows only the answers the owner typed or chose, in interview order. It uses the path's sample business, district and price level only when there are no answers, as when opening a stage by URL. Arabic joins the parts with "، " (D63). Stages before the current one are `done`, the current one is `running` and later ones are `queued`. After Publish every stage is `done`. A stage whose work is finished while the owner is still on it (Market after the run, Website after the build, Menu, Launch) stays `running` with `progress` `1`.
- **Brief sheet** (`BriefSheet` in `BuildRail.tsx`): `{ locale, interview }`. A `dl` with one field for each answer. Each field has `data-state="filled"`, `"waiting"` (the first empty field) or `"empty"`.
- **Petra bar** (`PetraBar.tsx`): `{ locale, stage, state, onStateChange, draft, onDraftChange, open, onOpenChange, nextLabel?, onNext?, nextReady, squad, inputRef, hidden? }`. `OnboardingDemo` keeps one draft for “Message Petra” and “Ask Petra”. In both boxes, Send stays enabled and looks quiet until the draft contains a non-whitespace character, when it turns solid unless Next is already the main action. In that case Send stays secondary. Changing stages or switching to and from Full page preserves the draft. Sending the draft or choosing Start over clears it. The ordered `InterviewState.turns` list holds stage updates (`stage`), suggested questions (`question`) and typed notes (`text`). Each has an `id`. `appendTurn` skips consecutive identical stage updates. `conversationTurn` resolves the question and reply in the active language. The interview stores a chip selection by list or index and preserves typed text. Only Market and Website offer a second suggestion, “Next · Website” and “Next · Menu” respectively. At Menu, Petra offers only the voice-ordering question. Choose **Place order** in the kiosk to advance to Launch. The top bar still lets you preview any stage.
- `MenuKiosk` (`templates/onboarding/menu/MenuKiosk.tsx`) can also be mounted standalone with `menu="burgers" | "cafe" | "cantina"`, `locale="en" | "ar"`, and optional `onCheckout`, `onPublish` and `onStartNewOrder` callbacks.
- Set `initialConfirmed` to `true` to open the kiosk at the order receipt.
- **Agent roles**: English role labels for Machu (`Market researcher`), Angkor (`Website builder`), Alexandria (`Catalog`), Rio (`Marketing`) and Pisa (`Orders`) come from `shownRoleTag` in `@tensquads/ui/squadmates` via `AGENT_SLUG_TO_ROLE` in `@tensquads/ui/schemas`. Petra's `"Lead"` label (because `shownRoleTag("master")` returns `null`) and all Arabic role translations live in `AGENT_ROLES` in `templates/onboarding/data/onboarding-data.ts`.
- **How "Use this" carries into the Website stage**: Each sample defines three `GapInsight` items in `templates/onboarding/data/onboarding-data.ts`, with two applied by default (`getDefaultAppliedGapIds`):
  - **Burgers** (`Night Griddle`): `gap-late` (`hero`) and `gap-price` (`menu`) start applied; `gap-speed` (`story`) starts off.
  - **Café** (`Dunes Roastery`): `gap-early` (`hero`) and `gap-price` (`menu`) start applied; `gap-custom` (`story`) starts off.
  - **Cantina** (`Sol & Comal Cantina`): `gap-midday` (`hero`) and `gap-price` (`menu`) start applied; `gap-dietary` (`story`) starts off.
  - Toggling **Use this** on an `InsightCard` updates `appliedGapIds`. In `WebsiteStage.tsx`, `resolveWebsiteSections` (`onboarding-logic.ts`) applies every active gap targeting a section: the first applied gap for that section replaces the section's `tag` with `gap[locale].websiteTag` and replaces its expandable "why" note with `gap[locale].websiteWhy`, and every applied gap renders an inline `.ob-site-applied` highlight callout with `gap[locale].websiteHighlight`.

## Components used

- `BuildStatus` — read-only Build status panel of the inline-end rail and of the phone `Drawer`.
- `SearchActivity` — Market scene in the rail: query, sources and findings from the shared research tick.
- `SiteBuildMap` — Website scene in the rail: a small map of the page that fills from the shared build tick.
- `ActivityFeed` — host-driven live research feed with Machu, step states and rolling counts.
- `AreaMap` — real streets of the district with numbered pins and a 2 km ring, synced to the table, scatter plot and detail card.
- `HoursGrid` — hourly opening coverage with highlighted uncovered gap window.
- `WebsiteBuildFrame` — browser frame assembling website sections with research "why" notes.
- `StatTile` — neutral headline metrics formatted with `Intl` (`aria-live="off"` so only `ActivityFeed` announces live progress).
- `DataTable` — selectable competitor table synced with `AreaMap` and `ScatterPlot`.
- `Bars` — comparable SAR prices (with `highlight` for the owner's spot and `target` for the target price) and praise/complaint review themes.
- `ScatterPlot` — price-against-rating scatter plot with HTML axis titles (`scatterXLabel`, `scatterYLabel`), selectable competitor points and the owner's `highlight` spot.
- `InsightCard` — research gap cards attributed to Machu with **Use this** toggles that carry into `WebsiteStage`.
- `Squadmate` — portraits for Petra, Machu, Angkor, Alexandria, Pisa and Rio.
- `Popover`, `Drawer` — Petra's squad task panel, the phone Build status sheet and the menu item customisation sheet.
- `SegmentedControl`, `Switch`, `Card`, `Badge`, `Button`, `Input`, `Skeleton`, `EmptyState` — filters, toggles, surfaces, composer and fallbacks.
- `Icon` (`@tensquads/ui/icons`) — UI glyphs (`back`, `check`, `chevron`, `clock`, `plus`, `send`).

Hand-built parts (no library component): the top bar and its `nav` of five stage buttons, the brief sheet, the Petra bar, the phone status strip and its five-segment meter.

## Layout

- In `templates/onboarding/onboarding.css`, `.ob-main` is a grid of the work view (`minmax(0, 1fr)`) and the rail (`clamp(19.375rem, 27%, 26rem)`: about 390 px at a 1440 px viewport, never under 310 px). The rail has `--ts-space-5` padding, a `--ts-border-subtle` inline-start border and scrolls on its own. "Full page" mode hides the rail and the Petra bar and gives the work view the whole width.
- The work view (`.ob-workspace`) is a size container (`ob-pane`). The Petra bar is its last child, so it docks at the block end. Its conversation opens above the bar and is at most `60cqb` (60% of the pane block size), `45cqb` at phone width. While the conversation is open, the bar hides its own copy of Petra's latest line.
- The Idea interview column (`.ob-idea`) is at most `46rem` wide and centred; its log scrolls and its composer stays at the bottom.
- The sticky top bar uses `auto minmax(0, 1fr) auto`. Research's `.ob-grid-2` uses `minmax(0, 1.05fr) minmax(0, 1fr)` with a `--ts-space-4` gap. At stage widths of `60rem` or more, the map shares a `4fr 6fr` row with the activity feed during research and the competitor table in the report. All five columns fit at viewport widths of 1440 px and up. When `.ob-table-scroll` is `34rem` wide or narrower, the table hides Distance. At `26rem` or narrower it also hides Rating. `.ob-grid-3` uses three equal columns (`repeat(3, minmax(0, 1fr))`). Review themes `.ob-themes-cols` uses `repeat(2, minmax(0, 1fr))` with a `--ts-space-5` gap. The website frame fills the work view (no side list of steps in the split layout). The launch confirmation caps at `36rem`. The receipt buttons (`.ob-kiosk__receipt-actions`) start at their label width and wrap to two rows when they do not fit on one.
- When the kiosk container exceeds `57rem`, `menu/menu-kiosk.css` uses `minmax(0, 1fr) 21rem` for the menu and order summary, with a `--ts-space-5` gap. Item cards use `repeat(2, minmax(0, 1fr))` with a `--ts-space-4` gap. At `57rem` or less the order summary becomes static below the menu. At `38rem` or less item cards stack in one column.
- At viewport widths `<= 60rem` (`960px`), the stage pills move to a second top-bar row. `.ob-main` is one column with the rows `auto minmax(0, 1fr)`: the one-line status strip (`.ob-status-strip`: a five-segment meter `4rem` wide, the title with an ellipsis and "Step n of m"), then the work view with the Petra bar at its end. The rail is hidden; the strip opens the same panel in a `Drawer` (a bottom sheet at `<= 32rem`). The work view keeps the full width, because the rail is help and the work view is the main content.
- When `.ob-stage-content` is `60rem` wide or narrower, `.ob-grid-2`, `.ob-grid-3`, `.ob-themes-cols` and `.ob-fallback-grid` collapse to `1fr` even on a wider viewport. The map row stays side by side at exactly `60rem` and stacks below that width.
- At viewport widths `<= 40rem` (`640px`), the stage pills stack their label under the portrait, the Petra bar and the Idea column use smaller padding, and the open conversation is at most `45cqb`. At `<= 32.5rem` (`520px`), `templates/onboarding/menu/menu-kiosk.css` stacks customization toggles into `minmax(0, 1fr)`. Wide tables and `HoursGrid` scroll inside their own containers. There is no horizontal scroll at 390, 641, 768, 960, 961 or 1024 px.

## Motion and reduced motion

### Transitions

Every change of the work view runs through `transitionStage(shell, motion, update)` in `stage-transition.ts`. `update` holds the React state setters. With the View Transitions API, the change is `document.startViewTransition` with `flushSync(update)`. The changes are: a stage change (`forward` or `back`, by stage order; also Start research, Place order, Publish, Start a new order and Start over), the live research that becomes the report (`report`; the button and the automatic change), and Full page (`expand`, `collapse`).

**Names** are set only while a change plays, and each is unique on the page. The browser skips the page snapshot (`view-transition-name: none` on the root). The top bar stays live except when entering or leaving Full page. Hidden elements and report parts scrolled entirely out of view get no separate name.

| Name | Element | Changes |
|---|---|---|
| `ob-work` | the work view (`.ob-work-content`) | stage, report |
| `ob-tools` | the address bar of Website and Menu | stage, report |
| `ob-bar`, `ob-composer` | the Petra bar, the box where the owner writes to Petra | stage, report |
| `ob-rail` | the Build status rail | all |
| `ob-head`, `ob-stat-0` to `ob-stat-3`, `ob-feed`, `ob-map` | `data-ob-morph` on the page head, the stat tiles, the activity card and table card, the map cards | report |
| `ob-surface`, `ob-top` | the whole work view and the top bar | expand, collapse |

- **Stage change**: a soft edge crosses the work view from the side that the new view comes from: from the inline end going forward and from the inline start going back. A mask fades the old view out over a quarter of the width, so no word is cut. The new view is opaque where the edge has passed, so the area is never empty. The crossing takes `--ts-duration-spring-snappy` on `--ts-ease-basic` and starts at once. Both views shift by `--ts-space-4` in the direction of travel. The parts of the new view do not arrive again. The old picture keeps the surface that it sat on (`data-ob-old-preview` on `<html>`) and is clipped to the sides and the end of the work area. The composer moves from the centre of the Idea stage to the Petra bar: its words change with the line of the report wave, as do the words of the Petra bar. A Petra bar that goes away fades. The page surface stays. The old work view can start higher or lower than the new one (the address bar comes and goes), so the module sets `--ob-old-x` and `--ob-old-y` on `<html>` and the old picture stays where it was while it leaves.
- **Into the menu kiosk**: its dark surface is complete at once, so it has no edge. The old view fades over it in `--ts-duration-exit` with the same shift, and the new parts start at a third of the exit.
- **Stage pill** (`TopBar.tsx`): one `.ob-stage-pill` slides under the stage buttons with `--ts-duration-spring-snappy`. It is live, not part of a picture, and works without View Transitions.
- **Report**: the change is a wave: the heading, the four stat tiles in order, the map and then the table, `--ts-stagger` apart. In each part a line, soft over `--ts-space-2`, moves down (`--ts-duration-basic`): the new words are above it and the old ones below it, so no part is blank. The stat tiles stay in place. The loading map card opens into the map, and the activity card moves and becomes the competitor table card. From a `60rem` work view up, the live view shows the map card on the start side, so the two cards keep their sides. The pins drop onto the map in order.
- **Full page**: the work view grows from its place to the whole area over the top bar and the rail. Both pictures cover the growing box, and the old one is gone after `--ts-duration-press`. "Back to split" returns it. Focus moves as before.
- **Rail**: the rail stays live during stage and report changes so the `BuildStatus` handoff (D73) can play. When Full page opens, the last picture of the rail fades as the preview grows over it.
- **Deferred rendering**. `useDeferredValue` lets the rail update after a stage change or the switch to the report. The lower report cards can also render later. Research and build ticks update immediately.
- **Ticks**: a research or build tick renders neither `TopBar` nor `PetraBar` (with the conversation and the squad popover); `render-count.test.tsx` proves it.
- **Never in the way**: `::view-transition` takes no pointer events. A second change applies the first one at once, ends its motion and starts its own. `settleStageTransition` runs before a handler reads state.
- **Fallback**. If the API is unavailable, throws or fails during capture, the template applies any pending update once and uses CSS for the arrival. Stage content enters from the direction of travel. Report sections rise in sequence. Full page and Back to split raise the work content as a whole. The shell drops `data-ob-arrive` when the animation ends.
- **Reduced motion** (`prefers-reduced-motion` or `[data-ts-motion-reduced]`): no View Transition. The change applies at once and the new view fades in (`--ts-duration-basic`). Nothing travels, and the pill moves at once.

### Ticks and loops

- **One timer for each stage.** `OnboardingDemo` keeps `researchTick` and `buildTick` and moves each with one `setTimeout` chain. No component starts a timer. The work view and the rail derive their state from the same tick.
- **Market run** (`build-progress.ts`, times from the comp): the first query starts at 0.4 s, and the searches start 3.25 s apart. In one search, the query types in at 0 s, the sources go to reading at 1.15 s and 1.45 s and to done at 2.25 s and 2.55 s, and the finding appears in the rail at 2.7 s. The feed step of a search is `running` from its query; its count is hidden until the first source reads, then counts up (25%, 45%, 65%, 85%, 100%). When all four searches are done, the rail title changes to "Machu finished the market check", nothing loops, and the findings stay. After `RESEARCH_REPORT_HOLD` (1.6 s) the report opens.
- **Travelling finding** (`finding-travel.ts`, D73): at the live Market run, when finding `i` appears in the rail, a copy of its chip travels to the number of stat tile `i`. The chip stays in the panel. The copy waits for the chip's own pop (an animation delay of `--ts-duration-enter`), travels in a straight line for `--ts-duration-spring-smooth` with `--ts-ease-move` (it grows to 1.06 at the middle), then fades for `--ts-duration-basic`. The tile shows "—" until the travel ends. On the end event of the travel (`Animation.finished` of the CSS animation `ob-finding-travel`), the tile shows its number: the number pops from 0.86 (`--ts-duration-enter`, `--ts-ease-pop`) and the tile shows a success edge that fades (`--ts-duration-spring-gentle`, `--ts-ease-basic`). No timer lands a number.
  - **The copy** is an `aria-hidden`, `inert` element with the chip's class and a clone of the chip's content, so it looks like the chip in both themes. It takes no pointer events and is removed when its fade ends. It reads the real boxes of the chip and the number, so it travels the other way in Arabic and fits every rail width. The stat tiles keep `aria-live="off"`, and no announcement is added.
  - **When it plays**: only for a finding that appears after the first render, while the Market run is live. A finding that is already there on the first render (the finished research, `?stage=market`) does not travel. One copy travels for one finding.
  - **When it does not play**, the number lands at once, as before: reduced motion; the rail folded into the status strip (`<= 60rem`), so the chip is not on screen; the chip or the tile out of view; or no Web Animations API. A travel that is cancelled (the stage changes, the owner opens the finished research, the template unmounts, or the motion preference changes) removes the copy and lands the number at once. Resizing the window or scrolling inside the template cancels all active travels and shows their numbers immediately.
  - **Source of truth**: `ResearchSnapshot.statsLanded[i]` still says when search `i` is done. The travel only holds back what tile `i` shows, for the time of one travel. The feed, the progress, the rail status and the "Done" detail do not wait for it.
  - **In a copy of the template**: finding `i` fills stat tile `i`. `useFindingTravel(shellRef, live, statsLanded)` finds chip `k` as the `k`-th `[data-slot="search-activity-finding"]` in `.ob-rail`, where `k` counts the landed searches before `i`, and tile `i` as the `i`-th `[data-slot="stat-tile"]` in `.ob-research-stats`. It returns `held` (tiles that show "—" until their travel ends) and `arrived` (tiles that pop). Keep the same order of findings and tiles, or pass your own flags in that order.
- **Website build**: each section builds for 2.8 s (`SECTION_BUILD_TIME`), then the map says "Next · <section>" for 0.35 s (`SECTION_GAP_TIME`). `WebsiteBuildFrame` reveals each section and follows it with `followBuild`; see its timings in [WebsiteBuildFrame Motion](../../packages/ui/src/react/WebsiteBuildFrame/WebsiteBuildFrame.md#motion).
- **Rail**: `BuildStatus` moves the bar and the meter only when the tick changes, and rises the title and the status line when their text changes. The brief sheet rises a new answer in once (6 px, `--ts-duration-enter`, `--ts-ease-enter`). The phone strip's running segment moves with `--ts-ease-move` (`--ts-duration-spring-smooth`).
- **One performer** (D33): only the squadmate in the "Now" card moves (`running`). The portraits in the stage buttons and the Petra bar stay still. The research feed shows Machu's portrait with `animated={false}`, so it shows his state but does not move while the search runs or when it is done: Machu in the "Now" card is the performer. At Website the frame has no side list in the split layout, so its builder portrait does not render. In "Full page" mode the rail is hidden and the frame's builder portrait is the one that moves.
- **Replay rules**: a stage opened by URL (`?stage=`) shows earlier stages as done. Leaving the Market or Website stage finishes its work, so returning never replays it. A new research run (Start market research) and Start over reset both ticks.
- **Reduced motion**: server rendering and the first client render use the same initial state. After hydration, `prefers-reduced-motion: reduce` or `[data-ts-motion-reduced]` opens the completed report at once and finishes the website build without animation. The rail shows the matching finished state with no loop. No finding travels. If the preference changes during travel, the copy disappears and the number fades in once through `StatTile`, without a pop or success edge. One-shot rises become fades (`--ts-duration-basic`), and the strip segment and the conversation chevron do not animate. An explicit `initialWebsiteBuildStep` keeps the requested build state and starts no timer.

## Right to left

Set `lang="ar" dir="rtl"` on `<html>` and pass `locale="ar"`. Every part mirrors automatically using logical CSS properties and `Intl`:

- **Top bar and sides**: brand and Demo data badge swap inline edges, and stages advance right to left. The rail moves to the left and the work view to the right. The Petra bar and the status strip mirror; Petra's line keeps its start-start corner.
- **`BuildStatus`, `SearchActivity` and `SiteBuildMap`**: the meter fills from the inline start, source pills and section parts mirror, counts use Arabic-Indic digits (`ar-EG-u-nu-arab`), and the site address stays left to right.
- **`ActivityFeed`**: header, step markers, body and count column mirror, with Arabic-Indic digits (`ar-EG-u-nu-arab`) and gender-neutral state labels.
- **`AreaMap` and `DataTable`**: the map does not mirror, so east stays on the right. Its controls, status, details card and the table columns mirror; arrow keys on the pins follow the inline direction.
- **`Bars` and `ScatterPlot`**: horizontal bar fills and the target marker (`inset-inline-start`) mirror; `ScatterPlot` mirrors the horizontal axis, ticks, points, owner highlight and left/right arrow navigation while keeping all HTML axis and tick text at 12 px (`--ts-text-xs-font-size`).
- **`HoursGrid` and `InsightCard`**: hour columns and row headers mirror with inline scrolling; `InsightCard` aligns its title, finding, squadmate attribution and toggle action to the logical start and end edges.
- **`WebsiteBuildFrame`, `MenuKiosk` and icons**: browser chrome and framed site content apply `lang` and `dir`, forward chevrons (`.ob-icon--fwd`) un-flip in RTL, and prices format as Arabic-Indic SAR via `Intl.NumberFormat`.

## Accessibility

- Every interactive control (quick replies, composer, send button, map pins, scatter points, bar tooltips, filters, `InsightCard` toggles, customisation controls and checkout buttons) has a localized accessible name.
- The rail is a `BuildStatus` region named "Build status" (`حالة البناء`) with a "Now" group, a progress bar named by the title, and "Done" and "Next" lists. It has no text box and no button.
- The split view has one text box for Petra at a time: "Message Petra" (`راسل بترا`) at the Idea stage, then "Ask Petra" (`اسأل بترا`) in the Petra bar. The bar is a region named "Petra". Its **Conversation** (`المحادثة`) button has `aria-expanded` and `aria-controls`. The conversation is a polite `log` named "Conversation with Petra" (`المحادثة مع بترا`). Escape closes it and returns focus to the button. Sending a message opens it. Website and Menu offer **Full page**, which hides the input. **Ask Petra** returns to the split and focuses the input.
- Focus (PLAN.md D71): "Message Petra" and "Ask Petra" are chat boxes. While the input has focus, `.ob-composer` draws no outline and its 1 px edge takes `--ts-text`. Send and **Conversation** show the standard focus ring on themselves for keyboard focus.
- The phone status strip is a button named "Build status · Step n of m · <title>". It opens a `Drawer` dialog named "Build status" with a Close button; the `Drawer` returns focus to the strip.
- Each component has one polite live region: `BuildStatus` (stage changes), `SearchActivity` (findings and the end of the search), `SiteBuildMap` (sections that finish), `ActivityFeed` (research steps) and the conversation log. None announces on mount. The four headline `StatTile`s set `aria-live="off"`. Static facts use neutral text, never green.
- Every screen shows a visible **Demo data** (`بيانات تجريبية`) badge.
- Touch screens (`@media (pointer: coarse)`) size composer inputs to 16 px (`--ts-text-md-font-size`) to prevent iOS Safari zoom (PLAN.md D57).
- Keyboard users navigate stages, map pins, scatter points, table rows, the Petra bar, `Popover` and `Drawer` with Tab, arrow keys, Enter/Space and Escape. The squad popover opens from Petra's name: next to the Idea heading, and as Petra's portrait in the Petra bar.
