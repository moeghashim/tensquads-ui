# Choice control local validation
The production preview ran on localhost:5187. A disposable React consumer of the real source library was production-built with Vite and ran on localhost:5188. Inputs were synthetic; no external service or operator data was used.

Final targeted preview run: 32 browser checks passed, exit 0.
Final consumer run: 11 browser checks passed, exit 0.
Preview and consumer production builds completed successfully.
Screenshots cover the seven component pages in English/LTR and Arabic/RTL, light and dark, at 1440 and 390 pixels. Final submitted actions are retained in defaults-*.json and edited-*.json. Rejected-defaults JSON records invalid inputs and the actual action containing only the valid field.

A browser regression reproduced visible unfiltered options despite zero-results announcements before repair (filtering-before.json and filtering-before.png). Removing redundant items collections lets UI SDK filter the statically composed items in the preview and OpenUI definitions. The final browser assertions check zero options for an unmatched query and only matching options afterward.

The supplied baseline npm ci && npm run verify command was reported to exit 1 before this phase. No diagnostics were supplied. It was not rerun because this phase forbids lint and full-suite execution; targeted product validation above is the scope of this result. CI and broad verification remain with the outer executor.
