# Onboarding demo

Tap-only interactive menu kiosk for the onboarding demo, with Burgers, Café, and Cantina in English and Arabic.

## Interactive menu kiosk

The tap-only menu kiosk (`templates/onboarding/menu/MenuKiosk.tsx`) renders three demo menus: Burgers (`Night Griddle`), Café (`Dunes Roastery`), and Cantina (`Sol & Comal Cantina`) in English and Arabic with SAR pricing.

Mount the component with `menu="burgers" | "cafe" | "cantina"` and `locale="en" | "ar"`. Import `templates/onboarding/menu/menu-kiosk.css` after the `@tensquads/ui` stylesheets.

Follow the [library setup](../../README.md#styles-locale-and-theme) for styles, document language, direction, and theme.

```tsx
import { MenuKiosk } from "./menu/MenuKiosk";

export function DemoMenu() {
	return <MenuKiosk menu="burgers" locale="en" />;
}
```

### Ordering and checkout

Choose a category, add an item's default configuration, or open its customise sheet to change options and toppings. Card prices include the default options. Choice surcharges are relative to that item's defaults. The order summary and confirmation include customisations, including removed default toppings.

Matching configurations share an order line. Quantity controls increase or decrease that line; decreasing to zero removes it. Totals add 15% VAT to the subtotal, rounded to two decimal places. Checkout opens a local confirmation and calls `onCheckout` with `{ menu, lines, totals }`. The confirmation's launch button calls the optional `onPublish` callback.

Each menu starts with a sample order. Pass `initialItems={[]}` to start empty, or provide order lines to replace the sample. Start new order and switching menus restore the supplied initial items or the menu's sample order.

Cantina starts with the Halal filter active. Dietary and allergen filters mark dishes with exclusion reasons; they leave the dishes visible and available to add.

### Demo data and photo credits

All store names, prices, reviews, and order figures are demo data only. No network requests are made.

Menu item structures and food photography are adapted from [`github.com/moeghashim/interactive-menu`](https://github.com/moeghashim/interactive-menu), converted to 640 px and 320 px WebP assets under `templates/onboarding/assets/`, and restyled with `@tensquads/ui` components and tokens.
