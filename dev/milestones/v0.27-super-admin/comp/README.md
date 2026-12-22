# Comp: super admin dashboard

The approved design for D77. Open `index.html` in a browser. It is one file with no build step, and all data in it is fictional.

- Screens: `#stores`, `#store-harbor-grill`, `#owner-harbor-grill`, and the same pattern for each store. Add `-ar` for Arabic. The sidebar also has a language switch.
- `shots/` holds the reference screenshots at 1440, 728 and 390 px.
- `node check.mjs` runs the comp's own checks and writes new screenshots to `shots/`.

It copies library CSS and markup by hand. Do not copy its code into the template: build from the real components.
