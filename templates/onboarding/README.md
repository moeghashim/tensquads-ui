# Onboarding demo

Guided five-stage onboarding demo showing how Petra and the squad research a local market, assemble a website, and launch a tap-only menu in English and Arabic.

## Flow

1. **Idea (Petra)**: Calm interview with quick-reply chips and a composer. Burger words open **Burgers**, café or coffee words open **Café**, and Mexican or taco words open **Cantina**. Any other answer gets an honest reply listing the three sample menus and asking which is closest. While the squad works, the composer placeholder invites the owner to message Petra without interrupting.
2. **Market (Machu)**: A live activity feed with deterministic ticking counts resolves into an explorable market report: headline `StatTile` metrics, price-level and open-now filters, a `CompetitorMap` synced with a `DataTable` and detail card, a `BarChart` of comparable SAR prices, a price-versus-rating scatter plot with the owner's spot, an `HoursGrid` highlighting the uncovered window, praise and complaint themes, and gap cards with **Use this**. Each sample researches its fixed district at mid-range prices; Petra discloses this after the district and price answers.
3. **Website (Angkor)**: `WebsiteBuildFrame` assembles a one-page site section by section. Each section carries a research "why" note, applied gap cards appear directly in the framed site, and the owner can switch Desktop or Mobile and English or Arabic. During Market and Website, the docked Petra composer records notes and replies without restarting the stage.
4. **Menu (Alexandria)** and **Launch (Rio)**: Mounts the tap-only `MenuKiosk` for the chosen path (`burgers`, `cafe`, or `cantina`) with category tabs, item customisation drawer, 15% VAT order summary, checkout confirmation, and launch completion.

The top bar keeps the brand mark at the inline start, Petra centred with a squad panel (`Popover`) for running and scheduled tasks, and the localized **Demo data** badge at the inline end on every screen. `StageTrack` stays visible below the top bar across all five stages.

## Usage

Copy the complete `templates/onboarding/` folder, including `data/`, `menu/`, and `assets/`. Keep its relative paths intact.

Import `OnboardingDemo` and the template stylesheets after the `@tensquads/ui` stylesheets:

```tsx
import { OnboardingDemo } from "./OnboardingDemo";
import "./menu/menu-kiosk.css";
import "./onboarding.css";

export function DemoPage() {
	return <OnboardingDemo locale="en" />;
}
```

Follow the [library setup](../../README.md#styles-locale-and-theme) for styles, document language, direction, and theme.

`OnboardingDemo.tsx`, `InterviewStage.tsx`, `ResearchStage.tsx`, `WebsiteStage.tsx`, and `menu/MenuKiosk.tsx` are client files (`"use client"`). A Next.js App Router server page can render `OnboardingDemo` or `MenuKiosk` directly.

## Interactive menu kiosk

The tap-only menu kiosk (`templates/onboarding/menu/MenuKiosk.tsx`) renders Burgers (`Night Griddle`), Café (`Dunes Roastery`), and Cantina (`Sol & Comal Cantina`) in English and Arabic with SAR pricing.

Mount `MenuKiosk` directly with `menu="burgers" | "cafe" | "cantina"`, `locale="en" | "ar"`, and optional `onCheckout`, `onPublish`, and `onStartNewOrder` callbacks. `onStartNewOrder` notifies the host when the receipt returns to ordering. Cantina starts with the Halal filter active and marks excluded dishes while leaving them visible and orderable.

## Demo data and photo credits

All district names, competitors, reviews, prices, and order figures are invented demo data only. Every screen displays **Demo data** (`بيانات تجريبية`). No network requests or API keys are used.

Under `prefers-reduced-motion: reduce` or `[data-ts-motion-reduced]`, ticking counts and website streaming resolve immediately to their final state while keeping every step reachable.

Menu item structures and food photography are adapted from [`github.com/moeghashim/interactive-menu`](https://github.com/moeghashim/interactive-menu), converted to 640 px and 320 px WebP assets under `templates/onboarding/assets/`, and restyled with `@tensquads/ui` components and tokens.
