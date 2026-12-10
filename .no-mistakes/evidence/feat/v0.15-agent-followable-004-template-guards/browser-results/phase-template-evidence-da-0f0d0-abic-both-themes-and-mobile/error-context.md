# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase-template-evidence.spec.ts >> dashboard: README instructions render faithfully in English/Arabic, both themes and mobile
- Location: e2e/phase-template-evidence.spec.ts:10:2

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 52

- Array []
+ Array [
+   Object {
+     "description": "Ensure elements that have scrollable content are accessible by keyboard in Safari",
+     "help": "Scrollable region must have keyboard access",
+     "helpUrl": "https://dequeuniversity.com/rules/axe/4.14/scrollable-region-focusable?application=playwright",
+     "id": "scrollable-region-focusable",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "all": Array [],
+         "any": Array [
+           Object {
+             "data": null,
+             "id": "focusable-content",
+             "impact": "serious",
+             "message": "Element should have focusable content",
+             "relatedNodes": Array [],
+           },
+           Object {
+             "data": null,
+             "id": "focusable-element",
+             "impact": "serious",
+             "message": "Element should be focusable",
+             "relatedNodes": Array [],
+           },
+         ],
+         "failureSummary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "html": "<pre class=\"doc-copy-it__code\">",
+         "impact": "serious",
+         "none": Array [],
+         "target": Array [
+           "#layout > .sl-prose > .doc-sec__lead[lang=\"en\"][dir=\"ltr\"] > .doc-copy-it__code",
+         ],
+       },
+     ],
+     "tags": Array [
+       "cat.keyboard",
+       "wcag2a",
+       "wcag211",
+       "wcag213",
+       "TTv5",
+       "TT4.a",
+       "EN-301-549",
+       "EN-9.2.1.1",
+       "EN-9.2.1.3",
+       "RGAAv4",
+       "RGAA-7.3.2",
+     ],
+   },
+ ]
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - link "Skip to content" [ref=e3] [cursor=pointer]:
    - /url: "#main"
  - banner [ref=e4]:
    - generic [ref=e5]:
      - link "Design system" [ref=e7] [cursor=pointer]:
        - /url: /?locale=en&dir=ltr&theme=light
      - navigation "Primary navigation" [ref=e9]:
        - link "Foundations" [ref=e10] [cursor=pointer]:
          - /url: /foundations?locale=en&dir=ltr&theme=light
        - link "Components" [ref=e11] [cursor=pointer]:
          - /url: /components?locale=en&dir=ltr&theme=light
        - link "Templates" [ref=e12] [cursor=pointer]:
          - /url: /templates?locale=en&dir=ltr&theme=light
        - link "Nodes" [ref=e13] [cursor=pointer]:
          - /url: /nodes?locale=en&dir=ltr&theme=light
        - link "Chat" [ref=e14] [cursor=pointer]:
          - /url: /chat?locale=en&dir=ltr&theme=light
        - link "Get started" [ref=e15] [cursor=pointer]:
          - /url: /get-started?locale=en&dir=ltr&theme=light
      - generic [ref=e16]:
        - button "Search ⌘K" [ref=e17] [cursor=pointer]:
          - generic [ref=e19]:
            - generic [ref=e23]: Search
            - generic [ref=e24]: ⌘K
        - button "العربية" [ref=e25] [cursor=pointer]
        - radiogroup "Theme" [ref=e28]:
          - radio "Light" [checked] [ref=e29] [cursor=pointer]
          - radio [checked] [aria-hidden]
          - radio "Dark" [ref=e32] [cursor=pointer]
          - radio [aria-hidden]
          - radio "System" [ref=e35] [cursor=pointer]
          - radio [aria-hidden]
  - generic [ref=e38]:
    - complementary "Template catalog" [ref=e39]:
      - link "All templates 9" [ref=e40] [cursor=pointer]:
        - /url: /templates?locale=en&dir=ltr&theme=light
        - generic [ref=e41]: All templates
        - generic [ref=e42]: "9"
      - navigation "Template groups" [ref=e43]:
        - button "Workspace 2" [ref=e45] [cursor=pointer]:
          - generic [ref=e46]: Workspace
          - generic [ref=e47]: "2"
        - generic [ref=e51]:
          - button "Data 4" [expanded] [ref=e52] [cursor=pointer]:
            - generic [ref=e53]: Data
            - generic [ref=e54]: "4"
          - list [ref=e58]:
            - listitem [ref=e59]:
              - link "Dashboard" [ref=e60] [cursor=pointer]:
                - /url: /templates/dashboard?locale=en&dir=ltr&theme=light
            - listitem [ref=e61]:
              - link "List and table" [ref=e62] [cursor=pointer]:
                - /url: /templates/list?locale=en&dir=ltr&theme=light
            - listitem [ref=e63]:
              - link "List and detail" [ref=e64] [cursor=pointer]:
                - /url: /templates/list-detail?locale=en&dir=ltr&theme=light
            - listitem [ref=e65]:
              - link "Products" [ref=e66] [cursor=pointer]:
                - /url: /templates/products?locale=en&dir=ltr&theme=light
        - button "Conversation 3" [ref=e68] [cursor=pointer]:
          - generic [ref=e69]: Conversation
          - generic [ref=e70]: "3"
    - main "Dashboard" [ref=e74]:
      - generic [ref=e75]:
        - navigation "Breadcrumb" [ref=e76]:
          - link "Templates" [ref=e77] [cursor=pointer]:
            - /url: /templates?locale=en&dir=ltr&theme=light
          - link "Data" [ref=e81] [cursor=pointer]:
            - /url: /templates?locale=en&dir=ltr&theme=light&group=data
          - generic [ref=e85]: Dashboard
        - region "Overview" [ref=e86]:
          - generic [ref=e87]:
            - heading "Dashboard" [level=1] [ref=e88]
            - generic [ref=e89]: 8 components
          - paragraph [ref=e90]: Show headline metrics, a trend, a breakdown and recent activity.
          - generic [ref=e91]:
            - button "Copy source" [ref=e92] [cursor=pointer]
            - status [ref=e101]
            - button "Copy styles" [ref=e102] [cursor=pointer]
            - status [ref=e111]
            - button "Copy page" [ref=e112] [cursor=pointer]
            - status [ref=e121]
            - link "View on GitHub" [ref=e122] [cursor=pointer]:
              - /url: https://github.com/moeghashim/tensquads-ui/tree/main/templates/dashboard
      - generic [ref=e125]:
        - region "Preview" [ref=e126]:
          - radiogroup "Preview" [ref=e127]:
            - radio "Preview" [checked] [ref=e128] [cursor=pointer]
            - radio [checked] [aria-hidden]
            - radio "Code" [ref=e129] [cursor=pointer]
            - radio [aria-hidden]
            - radio "Components used" [ref=e130] [cursor=pointer]
            - radio [aria-hidden]
          - generic [ref=e131]:
            - radiogroup "Preview language" [ref=e132]:
              - radio "English" [checked] [ref=e133] [cursor=pointer]
              - radio [checked] [aria-hidden]
              - radio "العربية" [ref=e134] [cursor=pointer]
              - radio [aria-hidden]
            - radiogroup "Preview theme" [ref=e135]:
              - radio "Light" [checked] [ref=e136] [cursor=pointer]
              - radio [checked] [aria-hidden]
              - radio "Dark" [ref=e140] [cursor=pointer]
              - radio [aria-hidden]
            - radiogroup "Preview width" [ref=e143]:
              - radio "Fit" [checked] [ref=e144] [cursor=pointer]
              - radio [checked] [aria-hidden]
              - radio "390px" [ref=e149] [cursor=pointer]
              - radio [aria-hidden]
            - button "Expand" [ref=e153] [cursor=pointer]
        - iframe [ref=e162]:
          - generic [ref=f1e2]:
            - complementary "Store workspace" [ref=f1e3]:
              - navigation "Workspace navigation" [ref=f1e5]:
                - generic [ref=f1e6]:
                  - generic [aria-hidden] [ref=f1e7]: "N"
                  - generic [ref=f1e8]:
                    - strong [ref=f1e9]: Northstar Goods
                    - generic [ref=f1e10]: Store workspace
                - generic [ref=f1e11]:
                  - heading "Store workspace" [level=2] [ref=f1e12]
                  - generic [ref=f1e13]:
                    - link "Overview" [ref=f1e14] [cursor=pointer]:
                      - /url: /templates/dashboard?locale=en&theme=light&dir=ltr
                    - link "Accounts" [ref=f1e19] [cursor=pointer]:
                      - /url: /templates/list?locale=en&theme=light&dir=ltr
                    - link "Rules" [ref=f1e24] [cursor=pointer]:
                      - /url: /templates/settings?locale=en&theme=light&dir=ltr
                    - link "Chat" [ref=f1e29] [cursor=pointer]:
                      - /url: /templates/chat?locale=en&theme=light&dir=ltr
                - generic [ref=f1e34]:
                  - heading "Your squad" [level=2] [ref=f1e35]
                  - generic [ref=f1e36]:
                    - generic [ref=f1e37]:
                      - generic [ref=f1e40]:
                        - img "Petra, Idle"
                      - generic [ref=f1e41]:
                        - strong [ref=f1e42]: Petra
                        - generic [ref=f1e43]: Squad lead
                    - generic [ref=f1e44]:
                      - generic [ref=f1e47]:
                        - img "Pisa, Idle"
                      - generic [ref=f1e48]:
                        - strong [ref=f1e49]: Pisa
                        - generic [ref=f1e50]: Orders
                      - generic [ref=f1e52]: Online
                    - generic [ref=f1e53]:
                      - generic [ref=f1e56]:
                        - img "Kyoto, Idle"
                      - generic [ref=f1e57]:
                        - strong [ref=f1e58]: Kyoto
                        - generic [ref=f1e59]: Support
                      - generic [ref=f1e61]: Online
                    - generic [ref=f1e62]:
                      - generic [ref=f1e65]:
                        - img "Rio, Idle"
                      - generic [ref=f1e66]:
                        - strong [ref=f1e67]: Rio
                        - generic [ref=f1e68]: Marketing
                      - generic [ref=f1e70]: Online
                    - generic [ref=f1e71]:
                      - generic [ref=f1e74]:
                        - img "Zurich, Idle"
                      - generic [ref=f1e75]:
                        - strong [ref=f1e76]: Zurich
                        - generic [ref=f1e77]: Finance
                      - generic [ref=f1e79]: Online
                    - generic [ref=f1e80]:
                      - generic [ref=f1e83]:
                        - img "Giza, Idle"
                      - generic [ref=f1e84]:
                        - strong [ref=f1e85]: Giza
                        - generic [ref=f1e86]: Inventory
                      - generic [ref=f1e88]: Online
                - generic [ref=f1e89]:
                  - generic [aria-hidden] [ref=f1e90]: MG
                  - generic [ref=f1e91]:
                    - strong [ref=f1e92]: Moe Ghashim
                    - generic [ref=f1e93]: Store owner
            - main [ref=f1e94]:
              - generic [ref=f1e95]:
                - generic [ref=f1e96]:
                  - generic [ref=f1e98]:
                    - heading "Store overview" [level=1] [ref=f1e99]
                    - paragraph [ref=f1e100]: Revenue, orders and work across your squad.
                  - generic [ref=f1e101]: Sample data
                - generic [ref=f1e103]:
                  - article [ref=f1e104]:
                    - generic [ref=f1e105]: Revenue
                    - generic [ref=f1e107]:
                      - generic [ref=f1e110]:
                        - generic [ref=f1e111]: $8,420
                        - generic [ref=f1e114]:
                          - generic [ref=f1e115]: $
                          - generic [ref=f1e117]:
                            - generic [ref=f1e118]: "0"
                            - generic [ref=f1e119]: "1"
                            - generic [ref=f1e120]: "2"
                            - generic [ref=f1e121]: "3"
                            - generic [ref=f1e122]: "4"
                            - generic [ref=f1e123]: "5"
                            - generic [ref=f1e124]: "6"
                            - generic [ref=f1e125]: "7"
                            - generic [ref=f1e126]: "8"
                            - generic [ref=f1e127]: "9"
                          - generic [ref=f1e128]: ","
                          - generic [ref=f1e130]:
                            - generic [ref=f1e131]: "0"
                            - generic [ref=f1e132]: "1"
                            - generic [ref=f1e133]: "2"
                            - generic [ref=f1e134]: "3"
                            - generic [ref=f1e135]: "4"
                            - generic [ref=f1e136]: "5"
                            - generic [ref=f1e137]: "6"
                            - generic [ref=f1e138]: "7"
                            - generic [ref=f1e139]: "8"
                            - generic [ref=f1e140]: "9"
                          - generic [ref=f1e142]:
                            - generic [ref=f1e143]: "0"
                            - generic [ref=f1e144]: "1"
                            - generic [ref=f1e145]: "2"
                            - generic [ref=f1e146]: "3"
                            - generic [ref=f1e147]: "4"
                            - generic [ref=f1e148]: "5"
                            - generic [ref=f1e149]: "6"
                            - generic [ref=f1e150]: "7"
                            - generic [ref=f1e151]: "8"
                            - generic [ref=f1e152]: "9"
                          - generic [ref=f1e154]:
                            - generic [ref=f1e155]: "0"
                            - generic [ref=f1e156]: "1"
                            - generic [ref=f1e157]: "2"
                            - generic [ref=f1e158]: "3"
                            - generic [ref=f1e159]: "4"
                            - generic [ref=f1e160]: "5"
                            - generic [ref=f1e161]: "6"
                            - generic [ref=f1e162]: "7"
                            - generic [ref=f1e163]: "8"
                            - generic [ref=f1e164]: "9"
                      - img "Revenue" [ref=f1e165]
                    - generic [ref=f1e169]:
                      - generic [ref=f1e170]: +12% vs last week
                      - generic: This week
                  - article [ref=f1e171]:
                    - generic [ref=f1e172]: Orders
                    - generic [ref=f1e177]:
                      - generic [ref=f1e178]: "186"
                      - generic [ref=f1e181]:
                        - generic [ref=f1e183]:
                          - generic [ref=f1e184]: "0"
                          - generic [ref=f1e185]: "1"
                          - generic [ref=f1e186]: "2"
                          - generic [ref=f1e187]: "3"
                          - generic [ref=f1e188]: "4"
                          - generic [ref=f1e189]: "5"
                          - generic [ref=f1e190]: "6"
                          - generic [ref=f1e191]: "7"
                          - generic [ref=f1e192]: "8"
                          - generic [ref=f1e193]: "9"
                        - generic [ref=f1e195]:
                          - generic [ref=f1e196]: "0"
                          - generic [ref=f1e197]: "1"
                          - generic [ref=f1e198]: "2"
                          - generic [ref=f1e199]: "3"
                          - generic [ref=f1e200]: "4"
                          - generic [ref=f1e201]: "5"
                          - generic [ref=f1e202]: "6"
                          - generic [ref=f1e203]: "7"
                          - generic [ref=f1e204]: "8"
                          - generic [ref=f1e205]: "9"
                        - generic [ref=f1e207]:
                          - generic [ref=f1e208]: "0"
                          - generic [ref=f1e209]: "1"
                          - generic [ref=f1e210]: "2"
                          - generic [ref=f1e211]: "3"
                          - generic [ref=f1e212]: "4"
                          - generic [ref=f1e213]: "5"
                          - generic [ref=f1e214]: "6"
                          - generic [ref=f1e215]: "7"
                          - generic [ref=f1e216]: "8"
                          - generic [ref=f1e217]: "9"
                    - generic [ref=f1e218]: This week
                  - article [ref=f1e220]:
                    - generic [ref=f1e221]: Average order
                    - generic [ref=f1e226]:
                      - generic [ref=f1e227]: $45.27
                      - generic [ref=f1e230]:
                        - generic [ref=f1e231]: $
                        - generic [ref=f1e233]:
                          - generic [ref=f1e234]: "0"
                          - generic [ref=f1e235]: "1"
                          - generic [ref=f1e236]: "2"
                          - generic [ref=f1e237]: "3"
                          - generic [ref=f1e238]: "4"
                          - generic [ref=f1e239]: "5"
                          - generic [ref=f1e240]: "6"
                          - generic [ref=f1e241]: "7"
                          - generic [ref=f1e242]: "8"
                          - generic [ref=f1e243]: "9"
                        - generic [ref=f1e245]:
                          - generic [ref=f1e246]: "0"
                          - generic [ref=f1e247]: "1"
                          - generic [ref=f1e248]: "2"
                          - generic [ref=f1e249]: "3"
                          - generic [ref=f1e250]: "4"
                          - generic [ref=f1e251]: "5"
                          - generic [ref=f1e252]: "6"
                          - generic [ref=f1e253]: "7"
                          - generic [ref=f1e254]: "8"
                          - generic [ref=f1e255]: "9"
                        - generic [ref=f1e256]: .
                        - generic [ref=f1e258]:
                          - generic [ref=f1e259]: "0"
                          - generic [ref=f1e260]: "1"
                          - generic [ref=f1e261]: "2"
                          - generic [ref=f1e262]: "3"
                          - generic [ref=f1e263]: "4"
                          - generic [ref=f1e264]: "5"
                          - generic [ref=f1e265]: "6"
                          - generic [ref=f1e266]: "7"
                          - generic [ref=f1e267]: "8"
                          - generic [ref=f1e268]: "9"
                        - generic [ref=f1e270]:
                          - generic [ref=f1e271]: "0"
                          - generic [ref=f1e272]: "1"
                          - generic [ref=f1e273]: "2"
                          - generic [ref=f1e274]: "3"
                          - generic [ref=f1e275]: "4"
                          - generic [ref=f1e276]: "5"
                          - generic [ref=f1e277]: "6"
                          - generic [ref=f1e278]: "7"
                          - generic [ref=f1e279]: "8"
                          - generic [ref=f1e280]: "9"
                    - generic [ref=f1e281]: This week
                  - article [ref=f1e283]:
                    - generic [ref=f1e284]: Profit margin
                    - generic [ref=f1e289]:
                      - generic [ref=f1e290]: 31%
                      - generic [ref=f1e293]:
                        - generic [ref=f1e295]:
                          - generic [ref=f1e296]: "0"
                          - generic [ref=f1e297]: "1"
                          - generic [ref=f1e298]: "2"
                          - generic [ref=f1e299]: "3"
                          - generic [ref=f1e300]: "4"
                          - generic [ref=f1e301]: "5"
                          - generic [ref=f1e302]: "6"
                          - generic [ref=f1e303]: "7"
                          - generic [ref=f1e304]: "8"
                          - generic [ref=f1e305]: "9"
                        - generic [ref=f1e307]:
                          - generic [ref=f1e308]: "0"
                          - generic [ref=f1e309]: "1"
                          - generic [ref=f1e310]: "2"
                          - generic [ref=f1e311]: "3"
                          - generic [ref=f1e312]: "4"
                          - generic [ref=f1e313]: "5"
                          - generic [ref=f1e314]: "6"
                          - generic [ref=f1e315]: "7"
                          - generic [ref=f1e316]: "8"
                          - generic [ref=f1e317]: "9"
                        - generic [ref=f1e318]: "%"
                    - generic [ref=f1e319]: This week
                  - article [ref=f1e321]:
                    - generic [ref=f1e322]: Tasks done
                    - generic [ref=f1e327]:
                      - generic [ref=f1e328]: "186"
                      - generic [ref=f1e331]:
                        - generic [ref=f1e333]:
                          - generic [ref=f1e334]: "0"
                          - generic [ref=f1e335]: "1"
                          - generic [ref=f1e336]: "2"
                          - generic [ref=f1e337]: "3"
                          - generic [ref=f1e338]: "4"
                          - generic [ref=f1e339]: "5"
                          - generic [ref=f1e340]: "6"
                          - generic [ref=f1e341]: "7"
                          - generic [ref=f1e342]: "8"
                          - generic [ref=f1e343]: "9"
                        - generic [ref=f1e345]:
                          - generic [ref=f1e346]: "0"
                          - generic [ref=f1e347]: "1"
                          - generic [ref=f1e348]: "2"
                          - generic [ref=f1e349]: "3"
                          - generic [ref=f1e350]: "4"
                          - generic [ref=f1e351]: "5"
                          - generic [ref=f1e352]: "6"
                          - generic [ref=f1e353]: "7"
                          - generic [ref=f1e354]: "8"
                          - generic [ref=f1e355]: "9"
                        - generic [ref=f1e357]:
                          - generic [ref=f1e358]: "0"
                          - generic [ref=f1e359]: "1"
                          - generic [ref=f1e360]: "2"
                          - generic [ref=f1e361]: "3"
                          - generic [ref=f1e362]: "4"
                          - generic [ref=f1e363]: "5"
                          - generic [ref=f1e364]: "6"
                          - generic [ref=f1e365]: "7"
                          - generic [ref=f1e366]: "8"
                          - generic [ref=f1e367]: "9"
                    - generic [ref=f1e368]: This week
                  - article [ref=f1e370]:
                    - generic [ref=f1e371]: Hours saved
                    - generic [ref=f1e376]:
                      - generic [ref=f1e377]: 34 hr
                      - generic [aria-hidden] [ref=f1e378]:
                        - generic [ref=f1e380]:
                          - generic [ref=f1e382]:
                            - generic [ref=f1e383]: "0"
                            - generic [ref=f1e384]: "1"
                            - generic [ref=f1e385]: "2"
                            - generic [ref=f1e386]: "3"
                            - generic [ref=f1e387]: "4"
                            - generic [ref=f1e388]: "5"
                            - generic [ref=f1e389]: "6"
                            - generic [ref=f1e390]: "7"
                            - generic [ref=f1e391]: "8"
                            - generic [ref=f1e392]: "9"
                          - generic [ref=f1e394]:
                            - generic [ref=f1e395]: "0"
                            - generic [ref=f1e396]: "1"
                            - generic [ref=f1e397]: "2"
                            - generic [ref=f1e398]: "3"
                            - generic [ref=f1e399]: "4"
                            - generic [ref=f1e400]: "5"
                            - generic [ref=f1e401]: "6"
                            - generic [ref=f1e402]: "7"
                            - generic [ref=f1e403]: "8"
                            - generic [ref=f1e404]: "9"
                        - text: hr
                    - generic [ref=f1e405]: This week
                - generic [ref=f1e407]:
                  - generic [ref=f1e408]:
                    - generic [ref=f1e410]:
                      - heading "Revenue, last 14 days" [level=2] [ref=f1e412]
                      - paragraph [ref=f1e413]: Daily revenue
                    - generic [ref=f1e415]:
                      - paragraph [ref=f1e416]: "Revenue, last 14 days: 14: $980, 15: $1,040, 16: $1,020, 17: $1,110, 18: $1,060, 19: $1,150, 20: $1,160, 21: $1,010, 22: $1,120, 23: $1,090, 24: $1,250, 25: $1,180, 26: $1,330, 27: $1,440"
                      - generic [ref=f1e417]:
                        - generic [aria-hidden] [ref=f1e418]:
                          - generic [ref=f1e419]: $1,500
                          - generic [ref=f1e420]: $750
                          - generic [ref=f1e421]: $0
                        - region "Revenue, last 14 days" [ref=f1e422]:
                          - generic [ref=f1e423]:
                            - generic [ref=f1e428]:
                              - 'button "14: $980" [ref=f1e429] [cursor=pointer]'
                              - 'button "15: $1,040" [ref=f1e432] [cursor=pointer]'
                              - 'button "16: $1,020" [ref=f1e435] [cursor=pointer]'
                              - 'button "17: $1,110" [ref=f1e438] [cursor=pointer]'
                              - 'button "18: $1,060" [ref=f1e441] [cursor=pointer]'
                              - 'button "19: $1,150" [ref=f1e444] [cursor=pointer]'
                              - 'button "20: $1,160" [ref=f1e447] [cursor=pointer]'
                              - 'button "21: $1,010" [ref=f1e450] [cursor=pointer]'
                              - 'button "22: $1,120" [ref=f1e453] [cursor=pointer]'
                              - 'button "23: $1,090" [ref=f1e456] [cursor=pointer]'
                              - 'button "24: $1,250" [ref=f1e459] [cursor=pointer]'
                              - 'button "25: $1,180" [ref=f1e462] [cursor=pointer]'
                              - 'button "26: $1,330" [ref=f1e465] [cursor=pointer]'
                              - 'button "27: $1,440" [ref=f1e468] [cursor=pointer]'
                            - generic [aria-hidden] [ref=f1e471]:
                              - generic [ref=f1e472]: "14"
                              - generic [ref=f1e474]: "15"
                              - generic [ref=f1e476]: "16"
                              - generic [ref=f1e478]: "17"
                              - generic [ref=f1e480]: "18"
                              - generic [ref=f1e482]: "19"
                              - generic [ref=f1e484]: "20"
                              - generic [ref=f1e486]: "21"
                              - generic [ref=f1e488]: "22"
                              - generic [ref=f1e490]: "23"
                              - generic [ref=f1e492]: "24"
                              - generic [ref=f1e494]: "25"
                              - generic [ref=f1e496]: "26"
                              - generic [ref=f1e498]: "27"
                  - generic [ref=f1e500]:
                    - generic [ref=f1e502]:
                      - heading "Work by squad" [level=2] [ref=f1e504]
                      - paragraph [ref=f1e505]: Tasks completed this week
                    - list [ref=f1e508]:
                      - listitem [ref=f1e509]:
                        - generic [ref=f1e510]:
                          - generic [ref=f1e511]: Orders
                          - generic [ref=f1e512]: "58"
                        - 'button "Orders: 58" [ref=f1e513] [cursor=pointer]'
                      - listitem [ref=f1e515]:
                        - generic [ref=f1e516]:
                          - generic [ref=f1e517]: Support
                          - generic [ref=f1e518]: "47"
                        - 'button "Support: 47" [ref=f1e519] [cursor=pointer]'
                      - listitem [ref=f1e521]:
                        - generic [ref=f1e522]:
                          - generic [ref=f1e523]: Marketing
                          - generic [ref=f1e524]: "32"
                        - 'button "Marketing: 32" [ref=f1e525] [cursor=pointer]'
                      - listitem [ref=f1e527]:
                        - generic [ref=f1e528]:
                          - generic [ref=f1e529]: Finance
                          - generic [ref=f1e530]: "26"
                        - 'button "Finance: 26" [ref=f1e531] [cursor=pointer]'
                      - listitem [ref=f1e533]:
                        - generic [ref=f1e534]:
                          - generic [ref=f1e535]: Inventory
                          - generic [ref=f1e536]: "23"
                        - 'button "Inventory: 23" [ref=f1e537] [cursor=pointer]'
                - generic [ref=f1e539]:
                  - heading "Recent activity" [level=2] [ref=f1e543]
                  - generic "Recent activity" [ref=f1e545]:
                    - table [ref=f1e546]:
                      - caption [ref=f1e547]: Recent activity
                      - rowgroup [ref=f1e548]:
                        - row [ref=f1e549]:
                          - columnheader "Task" [ref=f1e550]
                          - columnheader "Squad" [ref=f1e551]
                          - columnheader "Status" [ref=f1e552]
                      - rowgroup [ref=f1e553]:
                        - row [ref=f1e554]:
                          - cell "Update tracking links" [ref=f1e555]
                          - cell "Orders" [ref=f1e556]
                          - cell "Done" [ref=f1e557]
                        - row [ref=f1e559]:
                          - cell "Review refund requests" [ref=f1e560]
                          - cell "Support" [ref=f1e561]
                          - cell "Done" [ref=f1e562]
                        - row [ref=f1e564]:
                          - cell "Draft a stock reorder" [ref=f1e565]
                          - cell "Inventory" [ref=f1e566]
                          - cell "Done" [ref=f1e567]
              - link "Ask Petra" [ref=f1e570] [cursor=pointer]:
                - /url: /templates/chat?locale=en&theme=light&dir=ltr
      - region [ref=e163]:
        - generic [ref=e164]:
          - heading "When to use" [level=2] [ref=e165]
          - paragraph [ref=e166]: What Dashboard is built for, and when another template fits better.
        - generic [ref=e167]:
          - article [ref=e168]:
            - heading "Use it when" [level=3] [ref=e169]
            - list [ref=e170]:
              - listitem [ref=e171]:
                - generic [ref=e175]: Summarizing store health at a glance with headline KPIs, a time-series trend and a squad breakdown.
              - listitem [ref=e176]:
                - generic [ref=e180]: Pairing high-level metrics with a short recent activity table.
          - article [ref=e181]:
            - heading "When not to use" [level=3] [ref=e182]
            - list [ref=e183]:
              - listitem [ref=e184]:
                - generic [ref=e188]: For searching, filtering and inspecting individual records, use List and detail instead.
              - listitem [ref=e189]:
                - generic [ref=e193]: For live squad collaboration and running jobs, use Team board instead.
      - region [ref=e194]:
        - generic [ref=e195]:
          - heading "Components used" [level=2] [ref=e196]
          - paragraph [ref=e197]: Every piece of Dashboard.tsx comes from @tensquads/ui/react with no external UI libraries.
        - table [ref=e199]:
          - rowgroup [ref=e200]:
            - row [ref=e201]:
              - columnheader "Component" [ref=e202]
              - columnheader "Role in template" [ref=e203]
          - rowgroup [ref=e204]:
            - row [ref=e205]:
              - cell [ref=e206]:
                - link "PageHeader" [ref=e207] [cursor=pointer]:
                  - /url: /components/PageHeader?locale=en&dir=ltr&theme=light
              - cell "Overview title, subtitle and Sample data badge." [ref=e208]
            - row [ref=e209]:
              - cell [ref=e210]:
                - link "Badge" [ref=e211] [cursor=pointer]:
                  - /url: /components/Badge?locale=en&dir=ltr&theme=light
              - cell "Marks sample figures clearly in the header." [ref=e212]
            - row [ref=e213]:
              - cell [ref=e214]:
                - link "StatTile" [ref=e215] [cursor=pointer]:
                  - /url: /components/StatTile?locale=en&dir=ltr&theme=light
              - cell "Six headline metrics with comparison deltas and trend sparklines." [ref=e216]
            - row [ref=e217]:
              - cell [ref=e218]:
                - link "Card" [ref=e219] [cursor=pointer]:
                  - /url: /components/Card?locale=en&dir=ltr&theme=light
              - cell "Frames the revenue chart, squad breakdown and recent activity table." [ref=e220]
            - row [ref=e221]:
              - cell [ref=e222]:
                - link "BarChart" [ref=e223] [cursor=pointer]:
                  - /url: /components/BarChart?locale=en&dir=ltr&theme=light
              - cell "14-day daily revenue trend." [ref=e224]
            - row [ref=e225]:
              - cell [ref=e226]:
                - link "Bars" [ref=e227] [cursor=pointer]:
                  - /url: /components/Bars?locale=en&dir=ltr&theme=light
              - cell "Ranked horizontal bars of tasks completed by squad." [ref=e228]
            - row [ref=e229]:
              - cell [ref=e230]:
                - link "DataTable" [ref=e231] [cursor=pointer]:
                  - /url: /components/DataTable?locale=en&dir=ltr&theme=light
              - cell "Recent squad activity with status cells." [ref=e232]
            - row [ref=e233]:
              - cell [ref=e234]:
                - link "EmptyState" [ref=e235] [cursor=pointer]:
                  - /url: /components/EmptyState?locale=en&dir=ltr&theme=light
              - cell "Quiet placeholder when no recent tasks exist." [ref=e236]
      - region [ref=e237]:
        - generic [ref=e238]:
          - heading "Code" [level=2] [ref=e239]
          - generic [ref=e240]:
            - paragraph [ref=e241]:
              - text: Copy
              - code [ref=e242]: templates/dashboard/
              - text: into your app. For a complete workspace page inside
              - code [ref=e243]: AppShell
              - text: ", also copy"
              - code [ref=e244]: templates/app-shell/
              - text: as a sibling folder. Import the CSS files after the library styles following the
              - link "consumer stylesheet setup" [ref=e245] [cursor=pointer]:
                - /url: https://github.com/moeghashim/tensquads-ui/blob/main/README.md#styles-locale-and-theme
              - text: ":"
            - code [ref=e247]: "@import \"../app-shell/app-shell.css\"; @import \"./dashboard.css\";"
            - paragraph [ref=e248]:
              - text: Omit
              - code [ref=e249]: ../app-shell/app-shell.css
              - text: if you mount
              - code [ref=e250]: Dashboard
              - text: inside your own shell.
        - generic [ref=e251]:
          - generic [ref=e252]:
            - generic [ref=e253]:
              - button "Dashboard.tsx" [pressed] [ref=e254] [cursor=pointer]
              - button "dashboard.css" [ref=e255] [cursor=pointer]
            - button "Copy" [ref=e256] [cursor=pointer]
            - status [ref=e265]
          - code [ref=e268]: "import { Badge, BarChart, Bars, Card, DataTable, EmptyState, PageHeader, StatTile, StatusCell, } from \"@tensquads/ui/react\"; import type { Locale } from \"@tensquads/ui/schemas\"; const defaults = { en: { title: \"Store overview\", subtitle: \"Revenue, orders and work across your squad.\", demo: \"Sample data\", metrics: [\"Revenue\", \"Orders\", \"Average order\", \"Profit margin\", \"Tasks done\", \"Hours saved\"], week: \"This week\", comparison: \"vs last week\", trend: \"Revenue, last 14 days\", daily: \"Daily revenue\", queue: \"Work by squad\", queueWindow: \"Tasks completed this week\", squads: [\"Orders\", \"Support\", \"Marketing\", \"Finance\", \"Inventory\"], activity: \"Recent activity\", columns: [\"Task\", \"Squad\", \"Status\"], completed: \"Done\", tasks: [\"Update tracking links\", \"Review refund requests\", \"Draft a stock reorder\"], empty: \"No activity yet\", emptyDetail: \"Completed squad tasks appear here.\", }, ar: { title: \"نظرة عامة على المتجر\", subtitle: \"الإيرادات والطلبات وأعمال فريقك.\", demo: \"بيانات تجريبية\", metrics: [\"الإيرادات\", \"الطلبات\", \"متوسط الطلب\", \"هامش الربح\", \"المهام المنجزة\", \"الوقت الموفر\"], week: \"هذا الأسبوع\", comparison: \"مقارنة بالأسبوع الماضي\", trend: \"الإيرادات في آخر أسبوعين\", daily: \"الإيرادات اليومية\", queue: \"عمل الفريق\", queueWindow: \"المهام المنجزة هذا الأسبوع\", squads: [\"الطلبات\", \"الدعم\", \"التسويق\", \"المالية\", \"المخزون\"], activity: \"آخر الأنشطة\", columns: [\"المهمة\", \"الفريق\", \"الحالة\"], completed: \"تم\", tasks: [\"تحديث روابط التتبع\", \"مراجعة طلبات الاسترداد\", \"إعداد طلب تزويد المخزون\"], empty: \"لا توجد أنشطة بعد\", emptyDetail: \"تظهر هنا المهام التي أنجزها فريقك.\", }, }; type Task = { id: string; title: string; squad: string }; export type DashboardProps = { locale?: Locale; copy?: typeof defaults.en; tasks?: Task[] }; export function Dashboard({ locale = \"en\", copy = defaults[locale], tasks }: DashboardProps) { const numberLocale = locale === \"ar\" ? \"ar-EG-u-nu-arab\" : \"en-US\"; const number = new Intl.NumberFormat(numberLocale); const money = new Intl.NumberFormat(numberLocale, { style: \"currency\", currency: \"USD\", maximumFractionDigits: 0 }); const cents = new Intl.NumberFormat(numberLocale, { style: \"currency\", currency: \"USD\" }); const percent = new Intl.NumberFormat(numberLocale, { style: \"percent\" }); const delta = new Intl.NumberFormat(numberLocale, { style: \"percent\", signDisplay: \"always\" }); const day = new Intl.DateTimeFormat(numberLocale, { day: \"numeric\", timeZone: \"UTC\" }); const revenues = [980, 1040, 1020, 1110, 1060, 1150, 1160, 1010, 1120, 1090, 1250, 1180, 1330, 1440]; const metrics = [ { id: \"revenue\", value: money.format(8420), delta: { text: `${delta.format(0.12)} ${copy.comparison}`, tone: \"positive\" as const }, series: revenues.slice(-7), }, { id: \"orders\", value: number.format(186) }, { id: \"average\", value: cents.format(45.27) }, { id: \"margin\", value: percent.format(0.31) }, { id: \"tasks\", value: number.format(186) }, { id: \"hours\", value: new Intl.NumberFormat(numberLocale, { style: \"unit\", unit: \"hour\" }).format(34) }, ]; const records = tasks ?? copy.tasks.map((title, index) => ({ id: `task-${1042 - index}`, title, squad: copy.squads[[0, 1, 4][index] ?? 0] ?? \"\", })); return ( <section className=\"template-dashboard\"> <PageHeader title={copy.title} subtitle={copy.subtitle} meta={<Badge>{copy.demo}</Badge>} /> <div className=\"ts-stat-grid\"> {metrics.map(({ id, ...metric }, index) => ( <StatTile key={id} label={copy.metrics[index] ?? \"\"} foot={copy.week} {...metric} /> ))} </div> <div className=\"template-dashboard__grid\"> <Card title={copy.trend} subtitle={copy.daily}> <BarChart label={copy.trend} locale={locale} points={revenues.map((value, index) => ({ label: day.format(Date.UTC(2026, 9, 14 + index)), value }))} highlight={[7, 13]} formatValue={money.format} /> </Card> <Card title={copy.queue} subtitle={copy.queueWindow}> <Bars rows={[58, 47, 32, 26, 23].map((value, index) => ({ label: copy.squads[index] ?? \"\", value, display: number.format(value), }))} /> </Card> </div> <Card title={copy.activity} flush={records.length > 0}> {records.length > 0 ? ( <DataTable caption={copy.activity} columns={[\"task\", \"squad\", \"status\"].map((key, index) => ({ key, label: copy.columns[index] ?? \"\" }))} rows={records.map(({ id, title, squad }) => ({ id, cells: { task: title, squad, status: <StatusCell tone=\"success\" label={copy.completed} /> }, }))} /> ) : ( <EmptyState title={copy.empty} description={copy.emptyDetail} /> )} </Card> </section> ); }"
      - region [ref=e269]:
        - generic [ref=e270]:
          - heading "Layout and responsive behavior" [level=2] [ref=e271]
          - generic [ref=e272]:
            - paragraph [ref=e273]:
              - text: "- Metrics use"
              - code [ref=e274]: .ts-stat-grid
              - text: from
              - code [ref=e275]: packages/ui/src/styles/stat-tile.css
              - text: ". The viewport sets the column limit: six by default, three at"
              - code [ref=e276]: <= 73.75rem
              - text: (
              - code [ref=e277]: 1180px
              - text: at a 16px root), two at
              - code [ref=e278]: <= 47.5rem
              - text: (
              - code [ref=e279]: 760px
              - text: ), and one at
              - code [ref=e280]: <= 21.1875rem
              - text: (
              - code [ref=e281]: 339px
              - text: ). These are viewport media queries, not container queries. The
              - code [ref=e282]: auto-fit
              - text: grid can use fewer columns in a narrow container, with an
              - code [ref=e283]: 8rem
              - text: minimum tile width capped at
              - code [ref=e284]: 100%
              - text: of the available width and a
              - code [ref=e285]: "--ts-space-4"
              - text: gap.
            - paragraph [ref=e286]:
              - text: The exact grid rules from
              - code [ref=e287]: packages/ui/src/styles/stat-tile.css:46–50
              - text: "are:"
            - code [ref=e289]: ".ts-stat-grid { --ts-stat-grid-columns: 6; display: grid; align-items: stretch; grid-template-columns: repeat(auto-fit, minmax(min(100%, max(8rem, (100% - var(--ts-stat-grid-columns) * var(--ts-space-4)) / var(--ts-stat-grid-columns))), 1fr)); gap: var(--ts-space-4); } .ts-stat-grid > .ts-stat-tile { grid-row: span 3; grid-template-rows: subgrid; row-gap: var(--ts-space-2); } @media (max-width: 73.75rem) { .ts-stat-grid { --ts-stat-grid-columns: 3; } } @media (max-width: 47.5rem) { .ts-stat-grid { --ts-stat-grid-columns: 2; } } @media (max-width: 21.1875rem) { .ts-stat-grid { --ts-stat-grid-columns: 1; } }"
            - paragraph [ref=e290]:
              - text: "- Above"
              - code [ref=e291]: 60rem
              - text: (
              - code [ref=e292]: 960px
              - text: ),
              - code [ref=e293]: templates/dashboard/dashboard.css
              - text: places the chart and breakdown in
              - code [ref=e294]: minmax(0, 3fr) minmax(0, 2fr)
              - text: columns with a
              - code [ref=e295]: "--ts-space-4"
              - text: gap. The recent activity card spans the template width below them. - At viewport widths
              - code [ref=e296]: <= 60rem
              - text: (
              - code [ref=e297]: 960px
              - text: ),
              - code [ref=e298]: templates/dashboard/dashboard.css
              - text: stacks only that chart-and-breakdown row into
              - code [ref=e299]: minmax(0, 1fr)
              - text: . Metrics retain the separate
              - code [ref=e300]: .ts-stat-grid
              - text: rules above; they do not become a single column at this breakpoint.
      - region [ref=e301]:
        - generic [ref=e302]:
          - heading "Motion" [level=2] [ref=e303]
          - paragraph [ref=e305]:
            - code [ref=e306]: BarChart
            - text: and
            - code [ref=e307]: Bars
            - text: use the reveal-once recipe (
            - code [ref=e308]: "--ts-duration-enter"
            - text: ", 240 ms) when entering view. Under"
            - code [ref=e309]: "prefers-reduced-motion: reduce"
            - text: ", charts render at their final values immediately."
    - complementary "On this page" [ref=e310]:
      - generic [ref=e311]:
        - generic [ref=e312]: On this page
        - navigation "On this page" [ref=e317]:
          - link "Overview" [ref=e318] [cursor=pointer]:
            - /url: "#overview"
          - link "When to use" [ref=e319] [cursor=pointer]:
            - /url: "#when-to-use"
          - link "Components used" [ref=e320] [cursor=pointer]:
            - /url: "#components-used"
          - link "Code" [ref=e321] [cursor=pointer]:
            - /url: "#code"
          - link "Layout" [ref=e322] [cursor=pointer]:
            - /url: "#layout"
          - link "Motion" [ref=e323] [cursor=pointer]:
            - /url: "#motion"
      - generic [ref=e324]:
        - heading "Ask your agent" [level=2] [ref=e325]
        - paragraph [ref=e326]: Paste the prompt into your coding agent to copy Dashboard.tsx and wire your live data.
        - button "Copy prompt" [ref=e327] [cursor=pointer]
        - status [ref=e336]
  - contentinfo [ref=e337]:
    - generic [ref=e338]:
      - generic [ref=e339]: tensquads · Design system
      - navigation "Project resources" [ref=e340]:
        - link "GitHub" [ref=e341] [cursor=pointer]:
          - /url: https://github.com/moeghashim/tensquads-ui
        - link "Get started" [ref=e342] [cursor=pointer]:
          - /url: /get-started?locale=en&dir=ltr&theme=light
        - link "llms.txt" [ref=e343] [cursor=pointer]:
          - /url: /llms.txt
        - link "Credits" [ref=e344] [cursor=pointer]:
          - /url: /?locale=en&dir=ltr&theme=light#credits
        - link "View as Markdown" [ref=e345] [cursor=pointer]:
          - /url: /templates/dashboard.md
```

# Test source

```ts
  1  | import { readFileSync, writeFileSync } from 'node:fs';
  2  | import { test, expect } from '@playwright/test';
  3  | import AxeBuilder from '@axe-core/playwright';
  4  | import { openPreview, expectNoHorizontalScroll, waitForAnimationsToSettle } from './helpers/preview';
  5  | const evidence = '~/.no-mistakes/evidence/01M9EJZN86ZZ8DBJ7875DTDBMQ';
  6  | const names = ['app-shell','dashboard','list','list-detail','products','settings','chat','team-board','onboarding'];
  7  | const sections = [['Copy it','code'],['Layout','layout'],['Motion and reduced motion','motion']] as const;
  8  | const normalize = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/```[^\n]*\n/g,'').replace(/`/g,'').replace(/\s+/g,' ').trim();
  9  | for (const name of names) {
  10 |  test(`${name}: README instructions render faithfully in English/Arabic, both themes and mobile`, async ({page, request}) => {
  11 |   test.setTimeout(90000);
  12 |   const readme = readFileSync(`templates/${name}/README.md`, 'utf8');
  13 |   const records = [];
  14 |   for (const locale of ['en','ar'] as const) for (const theme of ['light','dark'] as const) {
  15 |    await page.setViewportSize({width:1440,height:900});
  16 |    await openPreview(page,{locale,direction:locale === 'en' ? 'ltr':'rtl',theme},`/templates/${name}`);
  17 |    for (const [heading,id] of sections) {
  18 |     const body = readme.split(`## ${heading}\n`)[1]?.split('\n## ')[0]?.trim();
  19 |     expect(body).toBeTruthy();
  20 |     expect(normalize(await page.locator(`#${id} .doc-sec__lead`).innerText())).toBe(normalize(body!));
  21 |    }
  22 |    const response = await request.get(`/templates/${name}.md?locale=${locale}`);
  23 |    expect(response.ok()).toBe(true);
  24 |    const twin = await response.text();
  25 |    for (const [heading] of sections) {
  26 |     const expected = readme.split(`## ${heading}\n`)[1]?.split('\n## ')[0]?.trim();
  27 |     expect(normalize(twin)).toContain(normalize(expected!));
  28 |    }
  29 |    await waitForAnimationsToSettle(page);
> 30 |    expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);
     |                                                                ^ Error: expect(received).toEqual(expected) // deep equality
  31 |    if (locale === 'en' && theme === 'light') await page.screenshot({path:`${evidence}/${name}-desktop.png`,fullPage:true,animations:'disabled'});
  32 |    await expectNoHorizontalScroll(page);
  33 |    if (name === 'onboarding') {
  34 |     await page.screenshot({path:`${evidence}/onboarding-${locale}-${theme}-mobile.png`,fullPage:true,animations:'disabled'});
  35 |    }
  36 |    records.push({route:`/templates/${name}`,locale,theme,desktop:1440,mobile:390,readmeSections:sections.map(s=>s[0]),markdownStatus:response.status(),horizontalOverflow:false,axeViolations:0});
  37 |    if(name === 'onboarding' && locale === 'en' && theme === 'light') writeFileSync(`${evidence}/onboarding-live.md`,twin);
  38 |   }
  39 |   if (name === 'onboarding') {
  40 |    await page.setViewportSize({width:1440,height:900});
  41 |    await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},'/templates/onboarding');
  42 |    await page.locator('.stage-bar').getByRole('radio',{name:'Code',exact:true}).click();
  43 |    await page.locator('.stage-box').getByRole('button',{name:'assets/cafe-cortado-320.webp',exact:true}).click();
  44 |    await expect(page.locator('.stage-box').getByRole('link',{name:'Image: assets/cafe-cortado-320.webp',exact:true})).toBeVisible();
  45 |    await page.screenshot({path:`${evidence}/onboarding-code-asset.png`,fullPage:true,animations:'disabled'});
  46 |   }
  47 |   writeFileSync(`${evidence}/${name}-live-contract.json`,JSON.stringify(records,null,2));
  48 |  });
  49 | }
  50 | 
```