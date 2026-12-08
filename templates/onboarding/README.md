# Onboarding demo

Guided onboarding flow with a tap-only interactive menu kiosk for Burgers, Café, and Cantina in English and Arabic.

## Interactive menu kiosk

The tap-only menu kiosk (`templates/onboarding/menu/MenuKiosk.tsx`) renders three demo menus: Burgers (`Night Griddle`), Café (`Dunes Roastery`), and Cantina (`Sol & Comal Cantina`) in English and Arabic with SAR pricing.

Mount the component with `menu="burgers" | "cafe" | "cantina"` and `locale="en" | "ar"`. Import `templates/onboarding/menu/menu-kiosk.css` after the `@tensquads/ui` stylesheets.

```tsx
import { MenuKiosk } from "./menu/MenuKiosk";

export function DemoMenu() {
	return <MenuKiosk menu="burgers" locale="en" />;
}
```

### Demo data and photo credits

All store names, prices, reviews, and order figures are demo data only. No network requests are made.

Menu item structures and food photography are adapted from [`github.com/moeghashim/interactive-menu`](https://github.com/moeghashim/interactive-menu), converted to 640 px and 320 px WebP assets under `templates/onboarding/assets/`, and restyled with `@tensquads/ui` components and tokens.
