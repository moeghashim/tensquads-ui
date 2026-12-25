---
id: 003
title: Real streets in the onboarding template and the chat
milestone: v0.29-area-map
category: template
priority: high
files: ["templates/onboarding/**", "templates/chat/**", "apps/preview/src/**", "e2e/**", "README.md", "llms.txt"]
---

- [ ] The research stage of `templates/onboarding/` uses `AreaMap` in place of `CompetitorMap`. The filters, the table and the selection work with it as before.
- [ ] Each competitor in `onboarding-data.ts` has `lat` and `lng` in place of `x` and `y`. The distance in the data and the distance on the map agree within 50 m; a unit test checks it for all three paths.
- [ ] A real map needs real districts. Burgers stay in Olaya (24.6935, 46.6850). "Cedar Quarter" becomes As Sulaymaniyah / السليمانية (24.7050, 46.7030), and "Palm Promenade" becomes Hittin / حطين (24.7640, 46.6010), in every text of both languages. The restaurants stay fictional.
- [ ] No text claims a gap in a direction unless `findAreaGap` gives that direction for the data.
- [ ] The timing of the stages and the travelling finding (D73, D75) do not change. A slow or missing map never holds a stage back.
- [ ] The scripted gallery chat answers "Who are my competitors nearby?" with an `AreaMap` from an OpenUI stream, with follow-ups for after midnight and for the gap. Same map, both languages.
- [ ] The README of each template says what the host must give, and that the default street source is an outside service.
- [ ] The onboarding and chat specs pass with no request to a map server.
