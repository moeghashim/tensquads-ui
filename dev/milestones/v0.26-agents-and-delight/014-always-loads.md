---
id: 014
title: Every page of the gallery loads, every time
milestone: v0.26-agents-and-delight
category: site
priority: critical
files: ["apps/preview/src/server.ts", "apps/preview/scripts/**", "apps/preview/wrangler.jsonc", "apps/preview/package.json", "package.json"]
---

On 2026-12-22 the acceptance check found that the gallery answers many page requests with HTTP 503 and Cloudflare error 1102 ("Worker exceeded resource limits"). The live site (v0.25) and the v0.26 review build both do it: of 30 requests in a row, `/components` failed 18 and 20 times. One request each 20 seconds still failed. Markdown pages do not fail. The Worker renders each page again for each visitor, and the free plan of Cloudflare gives a request 10 ms of CPU time.

A page depends only on its address: path, `locale`, `theme`, `dir`, `frame` and similar parameters. So the build can render it one time, and the Worker can send the file. Requests for static files are free and use almost no CPU.

- [x] After the build, a script renders every HTML page of the site for each language and theme, and each other address that the site itself links to or loads in a frame. It writes the result to static files that no public path reaches by accident.
- [x] The Worker sends the file when the address matches. An address without a file renders as before. The answer has the same status, content type, `Vary`, start link and content as today, for `GET` and `HEAD`. Markdown, 404 and content negotiation do not change.
- [x] A page from a file hydrates with no error and no jump, and the theme `system` still follows the device.
- [x] The deploy command makes the files. It stops with a clear message when a page fails to render or a file is missing. A deploy without the files is not possible by accident.
- [x] A test covers the match from address to file, the fallback and the headers. One CI check proves that all pages render. The time of the CI jobs does not grow by more than one minute.
- [x] README "Deploy" says how it works in a few sentences.
- [x] No new dependency, service, secret or paid plan.

Added during the review: a link to another page carries only the language, theme and direction of the reader and the parameters of its destination. A link that leaves a preview frame uses the settings of the page around the frame. An address with a tracking parameter redirects to the clean address. Merged as #359.
