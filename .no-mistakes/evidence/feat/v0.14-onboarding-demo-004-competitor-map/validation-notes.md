# CompetitorMap live validation

Target: 41d2b380c31c25f9dbc7b6955afe48650e083016.

The supplied baseline install + verify passed before this phase. This phase built the production preview (exit 0), served it on isolated localhost port 5187, and drove Chromium through the component page. A disposable Vite app imported the actual React component and TensquadsRenderer with synthetic places deliberately out of numeric order. No model, account, or real business data was used.

Commands used MISE_TRUSTED_CONFIG_PATHS="$PWD/mise.toml" mise exec --:
- pnpm run build:preview — exit 0
- PREVIEW_PORT=5187 pnpm --filter @tensquads/preview run preview — ready; intentionally stopped with SIGINT, exit 130
- pnpm exec node .local-competitor-test/validate.mjs — final exit 0

The five scenario results are in live-results.json. The independent oracle is task 004, the published prop and keyboard contract, and the accepted review decisions about explicit null and streamed selection. Assertions check rendered selection, details, focus, table state, SVG output, accessibility and page overflow. Dropping null or ignoring a late selected id fails the streaming checks. Selecting on arrow focus fails the keyboard check.

Initial driver corrections: OpenUI fixtures have three pins, while the paired React preview has six; the fixture assertion was corrected. Axe requires browser.newContext().newPage(), so the driver's browser context setup was corrected. These were driver issues. The final complete run passed.

Screenshots cover en/ar, light/dark, 1440/390, synchronized table selection, and late null/third streamed states. Visual inspection confirmed the map, radius, owner spot, disclosure, mirrored Arabic pins and readable details. Full-page captures preserve sticky navigation at its current scroll position.

To reproduce, place index.html, main.tsx and validate.mjs in .local-competitor-test/ at repository root and execute the driver against the preview server. The disposable files were retained here and removed from the source worktree. The driver closed Chromium and Vite in finally. The preview server was stopped and its exit status read. No source changes were required. Other gate phases were not executed.
