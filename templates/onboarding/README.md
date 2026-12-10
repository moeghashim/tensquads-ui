# Onboarding demo

Guided five-stage onboarding demo showing how Petra and the squad research a local market, assemble a website and launch a tap-only menu in English and Arabic.

## What it shows

A five-stage multi-agent onboarding journey with a sticky top bar (brand mark at inline start, Petra squad panel `Popover` centred, **Demo data** badge at inline end) and a persistent `StageTrack`:

1. **Idea (Petra)**: Calm interview with quick-reply chips and a composer. Burger words open **Burgers**, café or coffee words open **Café**, and Mexican or taco words open **Cantina**. Any other answer replies honestly with the three sample menus and asks which is closest.
2. **Market (Machu)**: Live activity feed with deterministic ticking counts that resolves into an explorable market report (`StatTile` metrics, price-level and open-now filters, `CompetitorMap` synced with a `DataTable` and detail card, comparable SAR prices, price-against-rating scatter plot, `HoursGrid` gap window, review themes and gap cards with **Use this**).
3. **Website (Angkor)**: `WebsiteBuildFrame` assembles a one-page site section by section with research "why" notes, applied gap cards, Desktop/Mobile and English/Arabic switches, and a docked Petra composer.
4. **Menu (Alexandria)** and **Launch (Rio)**: Mounts the tap-only `MenuKiosk` (`burgers`, `cafe` or `cantina`) with category tabs, item customisation `Drawer`, 15% VAT order summary, checkout confirmation and launch completion.

## Files

- `OnboardingDemo.tsx` — Root component coordinating the top bar, Petra squad panel, `StageTrack` and stage transitions; client file (`"use client"`, can be rendered directly from a Next.js App Router server page).
- `InterviewStage.tsx` — Idea interview conversation, quick-reply chips and composer; client file (`"use client"`).
- `ResearchStage.tsx` — Live activity feed, filters, `CompetitorMap`, price/rating scatter plot, `HoursGrid`, themes and gap cards; client file (`"use client"`).
- `WebsiteStage.tsx` — `WebsiteBuildFrame` section assembly, research "why" notes and applied gap callouts; client file (`"use client"`).
- `onboarding-logic.ts` — Pure idea classification, competitor filtering, website section resolution and number/SAR formatting helpers; shared module, not a client file.
- `onboarding.css` — Top bar, stage layouts, scatter plot, gap cards, responsive breakpoints and reduced-motion rules; stylesheet, not a client file.
- `data/onboarding-data.ts` — Invented English and Arabic demo datasets for Burgers, Café and Cantina; data module, not a client file.
- `data/menus.ts` — Menu items, dietary/allergen metadata, pricing and WebP photo imports for Burgers (`Night Griddle`), Café (`Dunes Roastery`) and Cantina (`Sol & Comal Cantina`); data module, not a client file.
- `menu/MenuKiosk.tsx` — Tap-only interactive menu kiosk with category tabs, customisation `Drawer`, cart summary and checkout receipt; client file (`"use client"`, can be rendered directly from a Next.js App Router server page).
- `menu/menu-logic.ts` — Pure cart pricing, 15% VAT totals, dietary exclusion and formatting helpers; shared module, not a client file.
- `menu/menu-kiosk.css` — Menu grid, sticky order summary, customisation drawer and responsive breakpoints; stylesheet, not a client file.

### Assets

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

All district names, competitors, reviews, prices and order figures are invented demo data with no network requests or API keys. Demo datasets live in `templates/onboarding/data/onboarding-data.ts` (`PathDataset`, `CompetitorRecord`, `LiveFeedStep`, `ReviewTheme`, `GapInsight`) and `templates/onboarding/data/menus.ts` (`MenuDefinition`, `MenuItem`, `MenuKind`).

- `OnboardingDemoProps` takes optional `locale` (`"en" | "ar"`), `initialStage`, `initialPath`, `initialResearchPhase`, `initialWebsiteBuildStep`, `initialWebsiteDevice`, `initialWebsiteWhyId` and `initialPublished` for starting at any stage; it does not take external data props.
- `MenuKiosk` (`templates/onboarding/menu/MenuKiosk.tsx`) can also be mounted standalone with `menu="burgers" | "cafe" | "cantina"`, `locale="en" | "ar"`, and optional `onCheckout`, `onPublish` and `onStartNewOrder` callbacks.

## Components used

- `StageTrack` — five-stage progress track with squadmate owners.
- `CompetitorMap` — interactive SVG district map with numbered pins synced to the table and detail card.
- `HoursGrid` — hourly opening coverage with highlighted uncovered gap window.
- `WebsiteBuildFrame` — browser frame assembling website sections with research "why" notes.
- `StatTile`, `DataTable`, `BarChart` — headline metrics, competitor table and price comparisons.
- `Squadmate` — portraits for Petra, Machu, Angkor, Alexandria, Pisa and Rio.
- `Popover`, `Drawer` — Petra's squad task panel and the menu item customisation sheet.
- `SegmentedControl`, `Switch`, `Card`, `Badge`, `Button`, `Input`, `Skeleton`, `EmptyState` — filters, toggles, surfaces, composer and fallbacks.
- `Icon` (`@tensquads/ui/icons`) — UI glyphs (`back`, `check`, `chevron`, `clock`, `more`, `plus`, `send`).

## Layout

- In `templates/onboarding/onboarding.css`, the sticky top bar uses `1fr auto 1fr` above `40rem` (`640px` at a 16px root) and stays at `inset-block-start: 0`. The main frame caps at `76rem`; Idea uses the narrow `48rem` maximum. Research's `.ob-grid-2` uses `minmax(0, 1.05fr) minmax(0, 1fr)` with a `--ts-space-4` gap; `.ob-grid-3` uses three equal columns. The website frame fills its column. The launch confirmation caps at `36rem`.
- Above `60rem` (`960px`), `templates/onboarding/menu/menu-kiosk.css` uses `minmax(0, 1fr) 21rem` for the menu and order summary, with a `--ts-space-5` gap. Item cards use `repeat(2, minmax(0, 1fr))` with a `--ts-space-4` gap.
- At viewport widths `<= 60rem` (`960px`), `templates/onboarding/onboarding.css` collapses `.ob-grid-2`, `.ob-grid-3`, `.ob-themes-cols` and `.ob-fallback-grid` to `1fr`. `templates/onboarding/menu/menu-kiosk.css` collapses the menu-and-summary layout to `minmax(0, 1fr)` and makes the order summary static; item cards still have two columns.
- At viewport widths `<= 40rem` (`640px`), `templates/onboarding/onboarding.css` changes the top bar to `auto 1fr auto` and tightens its gap to `--ts-space-2` and inline padding to `--ts-space-4`. At `<= 32.5rem` (`520px`), `templates/onboarding/menu/menu-kiosk.css` stacks item cards and customization toggles into `minmax(0, 1fr)`. Wide tables and `HoursGrid` scroll inside their own containers.

## Motion and reduced motion

Completed `StageTrack` rails fill and only the active stage's `Squadmate` animates. Live research counts tick deterministically and `WebsiteBuildFrame` assembles section by section (`--ts-duration-enter`, 240 ms). Under `prefers-reduced-motion: reduce` or `[data-ts-motion-reduced]`, ticking counts and website streaming resolve immediately to their final state while keeping every step reachable.

## Right to left

Set `lang="ar" dir="rtl"` on `<html>` and pass `locale="ar"`. The top bar, `StageTrack`, map pins, charts, website frame, forward chevrons (`.ob-icon--fwd`), `MenuKiosk` and SAR currency formatting mirror automatically via logical CSS properties and `Intl`.

## Accessibility

- Every interactive control (quick replies, composer, send button, map pins, filters, gap toggles, customisation controls and checkout buttons) has a localized accessible name.
- Live research status and interview replies announce updates cleanly; every screen shows a visible **Demo data** (`بيانات تجريبية`) badge.
- Touch screens (`@media (pointer: coarse)`) size composer inputs to 16 px (`--ts-text-md-font-size`) to prevent iOS Safari zoom (PLAN.md D57).
- Keyboard users navigate stages, map pins, table rows, `Popover` and `Drawer` with Tab, arrow keys, Enter/Space and Escape.
