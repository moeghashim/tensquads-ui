---
id: 006
title: The tap-only menu kiosk for the onboarding demo
milestone: v0.14-onboarding-demo
category: site
priority: high
files: ["templates/onboarding/menu/**", "templates/onboarding/assets/**", "templates/onboarding/data/**", "e2e/**"]
---

Build the template-only kiosk from PLAN.md D58. The comp pages `menu-*` are the visual spec. Source data and photos: Moe's own repo `github.com/moeghashim/interactive-menu` (`shared/menu.ts`, `shared/cafeMenu.ts`, `shared/mexicanMenu.ts`, `public/**`). Use its data and photos only; not its colours, Tailwind, lucide icons, fonts or voice stack.

## Acceptance criteria
- [ ] Burgers, Café and Cantina menus as typed demo data in English and Arabic, with SAR prices.
- [ ] The photos ship as WebP (640 px wide and a 320 px copy, about quality 80) under `templates/onboarding/assets/`, with `width` and `height` set. The template README names the source repo.
- [ ] Tap only: categories, item cards, a customise sheet (our SegmentedControl and Switch), quantities, an order summary with subtotal, 15% VAT and total, and checkout to a confirmation. Cantina has its dietary and allergen filters.
- [ ] Prices and totals use `Intl` (`en-US`; `ar-EG-u-nu-arab`). Tokens only, icons.ts only, logical properties.
- [ ] The kiosk is a component the template mounts with the chosen menu (`burgers`, `cafe`, `cantina`). It has no network calls.
- [ ] Keyboard: every item, option and quantity control works by keyboard; the customise sheet traps focus and returns it.
- [ ] Both directions and themes match the comp; at 390 px the summary moves under the grid and nothing overflows.
- [ ] `pnpm run check` passes with unit tests for totals, VAT, quantities and the filters.
