# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: preview.spec.ts >> Petra’s sample refund returns focus on Undo and forgets the decision on reload
- Location: e2e/preview.spec.ts:472:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('.wall-approval').getByRole('link', { name: 'See how it works' })

```

# Page snapshot

```yaml
- generic [ref=f1e2]:
  - link "Skip to content" [ref=f1e3] [cursor=pointer]:
    - /url: "#main"
  - banner [ref=f1e4]:
    - generic [ref=f1e5]:
      - link "Design system" [ref=f1e7] [cursor=pointer]:
        - /url: /?locale=en&dir=ltr&theme=light
      - navigation "Primary navigation" [ref=f1e9]:
        - link "Foundations" [ref=f1e10] [cursor=pointer]:
          - /url: /foundations?locale=en&dir=ltr&theme=light
        - link "Components" [ref=f1e11] [cursor=pointer]:
          - /url: /components?locale=en&dir=ltr&theme=light
        - link "Templates" [ref=f1e12] [cursor=pointer]:
          - /url: /templates?locale=en&dir=ltr&theme=light
        - link "Nodes" [ref=f1e13] [cursor=pointer]:
          - /url: /nodes?locale=en&dir=ltr&theme=light
        - link "Chat" [ref=f1e14] [cursor=pointer]:
          - /url: /chat?locale=en&dir=ltr&theme=light
        - link "Get started" [ref=f1e15] [cursor=pointer]:
          - /url: /get-started?locale=en&dir=ltr&theme=light
      - generic [ref=f1e16]:
        - button "Search ⌘K" [ref=f1e17] [cursor=pointer]:
          - generic [ref=f1e19]:
            - generic [ref=f1e23]: Search
            - generic [ref=f1e24]: ⌘K
        - button "العربية" [ref=f1e25] [cursor=pointer]
        - radiogroup "Theme" [ref=f1e28]:
          - radio "Light" [checked] [ref=f1e29] [cursor=pointer]
          - radio [checked] [aria-hidden]
          - radio "Dark" [ref=f1e32] [cursor=pointer]
          - radio [aria-hidden]
          - radio "System" [ref=f1e35] [cursor=pointer]
          - radio [aria-hidden]
  - main [ref=f1e38]:
    - generic [ref=f1e39]:
      - link "v0.1.0 · 97 components Explore all" [ref=f1e40] [cursor=pointer]:
        - /url: /components?locale=en&dir=ltr&theme=light
        - generic [ref=f1e41]:
          - generic [ref=f1e42]: v0.1.0
          - text: · 97 components
        - generic [ref=f1e44]: Explore all
      - heading "UI components for people and agents" [level=1] [ref=f1e48]
      - paragraph [ref=f1e49]: Token-based React components and OpenUI streams for tensquads and بنّاء. Built in English and Arabic, light and dark.
      - generic [ref=f1e50]:
        - link "Browse components" [ref=f1e51] [cursor=pointer]:
          - /url: /components?locale=en&dir=ltr&theme=light
        - link "Explore foundations" [ref=f1e54] [cursor=pointer]:
          - /url: /foundations?locale=en&dir=ltr&theme=light
      - generic [ref=f1e57]:
        - generic [ref=f1e58]:
          - generic [aria-hidden] [ref=f1e59]: $
          - code [ref=f1e60]: npm install github:moeghashim/tensquads-ui#07c9bfaf60d87ec2f4b163f01fdd92dff6cd2c5c
          - button "Copy" [ref=f1e61] [cursor=pointer]
        - status [ref=f1e68]
    - region "Live library components showcase" [ref=f1e69]:
      - generic [ref=f1e70]:
        - generic [ref=f1e71]:
          - article [ref=f1e72]:
            - generic [ref=f1e73]:
              - generic [ref=f1e76]:
                - img "Petra, Idle"
              - generic [ref=f1e77]:
                - strong [ref=f1e78]: Petra
                - generic [ref=f1e79]: Store workspace
              - time [ref=f1e80]: 09:41
            - paragraph [ref=f1e84]: "Three orders are ready to ship. I flagged refund #1042 because it exceeds your SAR 75 limit."
            - generic [ref=f1e85]:
              - generic [ref=f1e86]:
                - generic [ref=f1e89]:
                  - img "Petra, Done"
                - generic [ref=f1e90]: Petra
              - generic [ref=f1e91]:
                - generic [ref=f1e94]:
                  - img "Pisa, Running skill"
                - generic [ref=f1e95]: Pisa
              - generic [ref=f1e96]:
                - generic [ref=f1e99]:
                  - img "Kyoto, Waiting"
                - generic [ref=f1e100]: Kyoto
              - generic [ref=f1e101]:
                - generic [ref=f1e104]:
                  - img "Zurich, Idle"
                - generic [ref=f1e105]: Zurich
          - article [ref=f1e106]:
            - generic [ref=f1e107]:
              - generic [ref=f1e108]: Selected range
              - generic [ref=f1e109]: 26 days
            - generic "Selected range" [ref=f1e110]:
              - generic [ref=f1e111]:
                - button "Selected range" [ref=f1e112] [cursor=pointer]
                - generic [ref=f1e116]:
                  - textbox "Start date" [ref=f1e117]: 11/01/2026
                  - generic [aria-hidden]: Nov 1, 2026
                - generic [aria-hidden] [ref=f1e118]: –
                - generic [ref=f1e119]:
                  - textbox "End date" [ref=f1e120]: 11/26/2026
                  - generic [aria-hidden]: Nov 26, 2026
              - generic [ref=f1e121]: Nov 1, 2026 – Nov 26, 2026
          - article [ref=f1e122]:
            - generic [ref=f1e123]:
              - generic [ref=f1e124]: Auto-approve under SAR 75
              - switch "Auto-approve under SAR 75" [checked] [ref=f1e125] [cursor=pointer]
              - checkbox [checked] [aria-hidden]
            - button "Refund policy" [ref=f1e128] [cursor=pointer]
        - generic [ref=f1e133]:
          - generic [ref=f1e136]:
            - heading "Sample refund" [level=2] [ref=f1e140]
            - generic [ref=f1e141]:
              - generic [ref=f1e142]:
                - generic [ref=f1e143]:
                  - generic [ref=f1e146]:
                    - img "Petra, Waiting"
                  - text: Petra
                - generic [ref=f1e147]: "Task: task-1042"
              - paragraph [ref=f1e148]: Refund order 1042 (SAR 160)
              - paragraph [ref=f1e149]:
                - generic [ref=f1e150]: Refund limit SAR 75
              - generic [ref=f1e151]:
                - button "Approve" [active] [ref=f1e152] [cursor=pointer]
                - button "Decline" [ref=f1e155] [cursor=pointer]
          - article [ref=f1e158]:
            - generic [ref=f1e159]:
              - generic [ref=f1e160]: Done
              - generic [ref=f1e161]: task-1041
            - paragraph [ref=f1e162]: Zurich reconciled this week's payouts for Store workspace.
          - article [ref=f1e163]:
            - generic [ref=f1e164]:
              - generic [ref=f1e165]: Order mix
              - generic [ref=f1e166]: This week
            - generic [ref=f1e167]:
              - paragraph [ref=f1e168]: "Order mix: Paid, 52; Active, 30; Pending, 18"
              - list [ref=f1e173]:
                - listitem [ref=f1e174]:
                  - generic [ref=f1e176]: Paid
                  - strong [ref=f1e177]: "52"
                  - generic [ref=f1e178]: of 100
                - listitem [ref=f1e179]:
                  - generic [ref=f1e181]: Active
                  - strong [ref=f1e182]: "30"
                  - generic [ref=f1e183]: of 100
                - listitem [ref=f1e184]:
                  - generic [ref=f1e186]: Pending
                  - strong [ref=f1e187]: "18"
                  - generic [ref=f1e188]: of 100
        - generic [ref=f1e189]:
          - article [ref=f1e190]:
            - generic [ref=f1e191]:
              - generic [ref=f1e192]:
                - generic [ref=f1e195]:
                  - img "Pisa, Running skill"
                - generic [ref=f1e196]:
                  - generic [ref=f1e197]: Pisa · Run 482
                  - heading "Dispatch morning orders" [level=3] [ref=f1e198]
              - generic [ref=f1e199]:
                - generic [ref=f1e200]: Running
                - generic [ref=f1e201]: Step 2 of 3
            - list [ref=f1e202]:
              - listitem [ref=f1e203]:
                - generic [ref=f1e207]:
                  - strong [ref=f1e208]: "Verify payment for #1044"
                  - generic [ref=f1e209]: Yousef Nasser · 1.2s
              - listitem [ref=f1e210]:
                - generic [ref=f1e212]:
                  - strong [ref=f1e213]: Check stock with Giza
                  - generic [ref=f1e214]: 3 SKUs · Store workspace
              - listitem [ref=f1e215]:
                - generic [ref=f1e217]:
                  - strong [ref=f1e218]: Send tracking update
                  - generic [ref=f1e219]: Waiting on dispatch
            - generic [ref=f1e220]:
              - generic [ref=f1e221]: Started 09:42
              - button "Stop" [ref=f1e222] [cursor=pointer]
          - article [ref=f1e225]:
            - generic [ref=f1e226]:
              - generic [ref=f1e227]: Refund triage
              - generic [ref=f1e228]: Active
            - generic [ref=f1e229]:
              - generic [ref=f1e230]:
                - generic [ref=f1e233]:
                  - img "Kyoto, Idle"
                - generic [ref=f1e234]: Kyoto
              - generic [ref=f1e235]: 3 steps · 98%
        - generic [ref=f1e236]:
          - article [ref=f1e237]:
            - generic [ref=f1e238]: Weekly revenue
            - generic [ref=f1e240]:
              - generic [ref=f1e243]:
                - generic [ref=f1e244]: SAR 24,615
                - generic [aria-hidden] [ref=f1e245]:
                  - text: SAR
                  - generic [ref=f1e247]:
                    - generic [ref=f1e249]:
                      - generic [ref=f1e250]: "0"
                      - generic [ref=f1e251]: "1"
                      - generic [ref=f1e252]: "2"
                      - generic [ref=f1e253]: "3"
                      - generic [ref=f1e254]: "4"
                      - generic [ref=f1e255]: "5"
                      - generic [ref=f1e256]: "6"
                      - generic [ref=f1e257]: "7"
                      - generic [ref=f1e258]: "8"
                      - generic [ref=f1e259]: "9"
                    - generic [ref=f1e261]:
                      - generic [ref=f1e262]: "0"
                      - generic [ref=f1e263]: "1"
                      - generic [ref=f1e264]: "2"
                      - generic [ref=f1e265]: "3"
                      - generic [ref=f1e266]: "4"
                      - generic [ref=f1e267]: "5"
                      - generic [ref=f1e268]: "6"
                      - generic [ref=f1e269]: "7"
                      - generic [ref=f1e270]: "8"
                      - generic [ref=f1e271]: "9"
                    - generic [ref=f1e272]: ","
                    - generic [ref=f1e274]:
                      - generic [ref=f1e275]: "0"
                      - generic [ref=f1e276]: "1"
                      - generic [ref=f1e277]: "2"
                      - generic [ref=f1e278]: "3"
                      - generic [ref=f1e279]: "4"
                      - generic [ref=f1e280]: "5"
                      - generic [ref=f1e281]: "6"
                      - generic [ref=f1e282]: "7"
                      - generic [ref=f1e283]: "8"
                      - generic [ref=f1e284]: "9"
                    - generic [ref=f1e286]:
                      - generic [ref=f1e287]: "0"
                      - generic [ref=f1e288]: "1"
                      - generic [ref=f1e289]: "2"
                      - generic [ref=f1e290]: "3"
                      - generic [ref=f1e291]: "4"
                      - generic [ref=f1e292]: "5"
                      - generic [ref=f1e293]: "6"
                      - generic [ref=f1e294]: "7"
                      - generic [ref=f1e295]: "8"
                      - generic [ref=f1e296]: "9"
                    - generic [ref=f1e298]:
                      - generic [ref=f1e299]: "0"
                      - generic [ref=f1e300]: "1"
                      - generic [ref=f1e301]: "2"
                      - generic [ref=f1e302]: "3"
                      - generic [ref=f1e303]: "4"
                      - generic [ref=f1e304]: "5"
                      - generic [ref=f1e305]: "6"
                      - generic [ref=f1e306]: "7"
                      - generic [ref=f1e307]: "8"
                      - generic [ref=f1e308]: "9"
              - img "Weekly revenue" [ref=f1e309]
            - generic [ref=f1e313]:
              - generic [ref=f1e314]: +12.4%
              - generic [ref=f1e315]: vs last week
          - generic [ref=f1e316]:
            - generic [ref=f1e319]:
              - heading "Recent orders" [level=2] [ref=f1e320]
              - generic [ref=f1e321]: "3"
            - generic "Recent orders" [ref=f1e323]:
              - table [ref=f1e324]:
                - caption [ref=f1e325]: Recent orders
                - rowgroup [ref=f1e326]:
                  - row [ref=f1e327]:
                    - columnheader "Order" [ref=f1e328]
                    - columnheader "Total" [ref=f1e329]
                    - columnheader "Status" [ref=f1e330]
                - rowgroup [ref=f1e331]:
                  - row [ref=f1e332]:
                    - cell "#1044" [ref=f1e333]
                    - cell "SAR 780" [ref=f1e334]
                    - cell "Paid" [ref=f1e335]
                  - row [ref=f1e337]:
                    - cell "#1046" [ref=f1e338]
                    - cell "SAR 1,290" [ref=f1e339]
                    - cell "Processing" [ref=f1e340]
                  - row [ref=f1e342]:
                    - cell "#1047" [ref=f1e343]
                    - cell "SAR 420" [ref=f1e344]
                    - cell "Pending" [ref=f1e345]
    - region "Library stats" [ref=f1e347]:
      - generic [ref=f1e348]:
        - strong [ref=f1e349]: "97"
        - generic [ref=f1e350]: React components
      - generic [ref=f1e351]:
        - strong [ref=f1e352]: "2"
        - generic [ref=f1e353]: Languages (EN · AR)
      - generic [ref=f1e354]:
        - strong [ref=f1e355]: "2"
        - generic [ref=f1e356]: Themes (Light · Dark)
      - generic [ref=f1e357]:
        - strong [ref=f1e358]: "79"
        - generic [ref=f1e359]: OpenUI-streamable
    - region [ref=f1e360]:
      - generic [ref=f1e361]:
        - heading "Browse by what you're building" [level=2] [ref=f1e362]
        - paragraph [ref=f1e363]: 97 components in 7 groups. Pick a group to inspect live previews from chat and approvals to charts and workflows.
      - generic [ref=f1e364]:
        - tablist "Component groups" [ref=f1e365]:
          - tab "Actions 10" [ref=f1e366] [cursor=pointer]:
            - generic [ref=f1e367]: Actions
            - generic [ref=f1e368]: "10"
          - tab "Forms 21" [ref=f1e369] [cursor=pointer]:
            - generic [ref=f1e370]: Forms
            - generic [ref=f1e371]: "21"
          - tab "Feedback 13" [ref=f1e372] [cursor=pointer]:
            - generic [ref=f1e373]: Feedback
            - generic [ref=f1e374]: "13"
          - tab "Data and charts 14" [ref=f1e375] [cursor=pointer]:
            - generic [ref=f1e376]: Data and charts
            - generic [ref=f1e377]: "14"
          - tab "Chat and agents 23" [selected] [ref=f1e378] [cursor=pointer]:
            - generic [ref=f1e379]: Chat and agents
            - generic [ref=f1e380]: "23"
          - tab "App shell 10" [ref=f1e381] [cursor=pointer]:
            - generic [ref=f1e382]: App shell
            - generic [ref=f1e383]: "10"
          - tab "Workflow 6" [ref=f1e384] [cursor=pointer]:
            - generic [ref=f1e385]: Workflow
            - generic [ref=f1e386]: "6"
        - tabpanel "Chat and agents 23" [ref=f1e387]:
          - generic [ref=f1e388]:
            - link "ActivityFeed OpenUI Display host-driven live work steps with rolling counts and a matching squadmate." [ref=f1e389] [cursor=pointer]:
              - /url: /components/ActivityFeed?locale=en&dir=ltr&theme=light
              - generic [ref=f1e390]:
                - generic [ref=f1e391]:
                  - strong [ref=f1e392]: ActivityFeed
                  - generic [ref=f1e393]: OpenUI
                - paragraph [ref=f1e394]: Display host-driven live work steps with rolling counts and a matching squadmate.
              - region [ref=f1e397]:
                - generic [ref=f1e398]:
                  - generic [ref=f1e404]:
                    - heading [level=2] [ref=f1e405]: Live research feed
                    - paragraph [ref=f1e406]: Machu · Market researcher
                  - generic [ref=f1e407]: Running
                - list [ref=f1e408]:
                  - listitem [ref=f1e409]:
                    - generic [ref=f1e413]: Mapping nearby competitors
                    - generic [ref=f1e415]:
                      - generic [ref=f1e416]:
                        - generic [ref=f1e417]:
                          - generic [ref=f1e418]: "6"
                          - generic [ref=f1e423]:
                            - generic [ref=f1e424]: "0"
                            - generic [ref=f1e425]: "1"
                            - generic [ref=f1e426]: "2"
                            - generic [ref=f1e427]: "3"
                            - generic [ref=f1e428]: "4"
                            - generic [ref=f1e429]: "5"
                            - generic [ref=f1e430]: "6"
                            - generic [ref=f1e431]: "7"
                            - generic [ref=f1e432]: "8"
                            - generic [ref=f1e433]: "9"
                        - generic [ref=f1e434]: places
                      - generic [ref=f1e435]: Done
                  - listitem [ref=f1e436]:
                    - generic [ref=f1e440]: Reading customer reviews
                    - generic [ref=f1e442]:
                      - generic [ref=f1e443]:
                        - generic [ref=f1e444]:
                          - generic [ref=f1e445]: "840"
                          - generic [ref=f1e448]:
                            - generic [ref=f1e450]:
                              - generic [ref=f1e451]: "0"
                              - generic [ref=f1e452]: "1"
                              - generic [ref=f1e453]: "2"
                              - generic [ref=f1e454]: "3"
                              - generic [ref=f1e455]: "4"
                              - generic [ref=f1e456]: "5"
                              - generic [ref=f1e457]: "6"
                              - generic [ref=f1e458]: "7"
                              - generic [ref=f1e459]: "8"
                              - generic [ref=f1e460]: "9"
                            - generic [ref=f1e462]:
                              - generic [ref=f1e463]: "0"
                              - generic [ref=f1e464]: "1"
                              - generic [ref=f1e465]: "2"
                              - generic [ref=f1e466]: "3"
                              - generic [ref=f1e467]: "4"
                              - generic [ref=f1e468]: "5"
                              - generic [ref=f1e469]: "6"
                              - generic [ref=f1e470]: "7"
                              - generic [ref=f1e471]: "8"
                              - generic [ref=f1e472]: "9"
                            - generic [ref=f1e474]:
                              - generic [ref=f1e475]: "0"
                              - generic [ref=f1e476]: "1"
                              - generic [ref=f1e477]: "2"
                              - generic [ref=f1e478]: "3"
                              - generic [ref=f1e479]: "4"
                              - generic [ref=f1e480]: "5"
                              - generic [ref=f1e481]: "6"
                              - generic [ref=f1e482]: "7"
                              - generic [ref=f1e483]: "8"
                              - generic [ref=f1e484]: "9"
                        - generic [ref=f1e485]: reviews
                      - generic [ref=f1e486]: Running
                - status [ref=f1e487]
            - link "AgentRun OpenUI Show an agent's steps, elapsed time, state, and action." [ref=f1e488] [cursor=pointer]:
              - /url: /components/AgentRun?locale=en&dir=ltr&theme=light
              - generic [ref=f1e489]:
                - generic [ref=f1e490]:
                  - strong [ref=f1e491]: AgentRun
                  - generic [ref=f1e492]: OpenUI
                - paragraph [ref=f1e493]: Show an agent's steps, elapsed time, state, and action.
              - article [ref=f1e496]:
                - generic [ref=f1e497]:
                  - generic [ref=f1e503]:
                    - strong [ref=f1e504]: Draft dispatch confirmation
                    - generic [ref=f1e505]: Kyoto
                  - generic [ref=f1e506]:
                    - time [ref=f1e507]: 00:11
                    - generic [ref=f1e508]: Done
                - list [ref=f1e509]:
                  - listitem [ref=f1e510]:
                    - generic [ref=f1e514]:
                      - generic [ref=f1e515]: "Done:"
                      - text: Read customer thread
                  - listitem [ref=f1e516]:
                    - generic [ref=f1e520]:
                      - generic [ref=f1e521]: "Done:"
                      - text: Prepare receipt
                - button [ref=f1e523]:
                  - generic [ref=f1e524]: Ship
            - link "ApprovalCard OpenUI Ask for approval or rejection." [ref=f1e529] [cursor=pointer]:
              - /url: /components/ApprovalCard?locale=en&dir=ltr&theme=light
              - generic [ref=f1e530]:
                - generic [ref=f1e531]:
                  - strong [ref=f1e532]: ApprovalCard
                  - generic [ref=f1e533]: OpenUI
                - paragraph [ref=f1e534]: Ask for approval or rejection.
              - generic [ref=f1e539]:
                - generic [ref=f1e540]:
                  - heading [level=2] [ref=f1e543]: Refund
                  - generic [ref=f1e544]: Medium risk
                - generic [ref=f1e548]:
                  - generic [ref=f1e549]: "Task: task-1042"
                  - paragraph [ref=f1e551]: Refund order 1042
                  - paragraph [ref=f1e552]:
                    - generic [ref=f1e553]:
                      - generic [ref=f1e554]: Amount
                      - strong [ref=f1e555]: $42.00
                    - generic [ref=f1e556]: Limit $20.00
                  - generic [ref=f1e557]:
                    - button [ref=f1e558]:
                      - generic [ref=f1e559]: Allow once
                    - button [ref=f1e561]:
                      - generic [ref=f1e562]: Always allow
                    - button [ref=f1e564]:
                      - generic [ref=f1e565]: Deny
                  - paragraph [ref=f1e567]: Always allow saves a rule for refunds under $20.00.
            - link "Avatar OpenUI Show a person or squadmate with optional presence." [ref=f1e568] [cursor=pointer]:
              - /url: /components/Avatar?locale=en&dir=ltr&theme=light
              - generic [ref=f1e569]:
                - generic [ref=f1e570]:
                  - strong [ref=f1e571]: Avatar
                  - generic [ref=f1e572]: OpenUI
                - paragraph [ref=f1e573]: Show a person or squadmate with optional presence.
              - generic [ref=f1e576]:
                - img [ref=f1e577]:
                  - generic [aria-hidden] [ref=f1e579]: MG
                  - generic [ref=f1e581]: Online
                - img [ref=f1e582]:
                  - generic [ref=f1e588]: Online
            - link "AvatarStack OpenUI Show overlapping avatars with an overflow count." [ref=f1e589] [cursor=pointer]:
              - /url: /components/AvatarStack?locale=en&dir=ltr&theme=light
              - generic [ref=f1e590]:
                - generic [ref=f1e591]:
                  - strong [ref=f1e592]: AvatarStack
                  - generic [ref=f1e593]: OpenUI
                - paragraph [ref=f1e594]: Show overlapping avatars with an overflow count.
              - generic [ref=f1e597]:
                - img [ref=f1e598]:
                  - generic [aria-hidden] [ref=f1e600]: MG
                  - generic [ref=f1e602]: Online
                - img [ref=f1e603]:
                  - generic [ref=f1e609]: Online
                - img [ref=f1e610]:
                  - generic [ref=f1e616]: Away
                - generic [ref=f1e617]:
                  - generic [aria-hidden] [ref=f1e618]: "+2"
                  - generic [ref=f1e619]: 2 more
            - link [ref=f1e620] [cursor=pointer]:
              - /url: /components/BranchSwitcher?locale=en&dir=ltr&theme=light
              - generic [ref=f1e621]:
                - strong [ref=f1e623]: BranchSwitcher
                - paragraph [ref=f1e624]: Switch between reply versions.
              - group [ref=f1e627]:
                - button [ref=f1e628]
                - generic [ref=f1e631]: 2 of 3
                - button [ref=f1e632]
            - link "BulkGeneration OpenUI Apply one instruction across many rows." [ref=f1e635] [cursor=pointer]:
              - /url: /components/BulkGeneration?locale=en&dir=ltr&theme=light
              - generic [ref=f1e636]:
                - generic [ref=f1e637]:
                  - strong [ref=f1e638]: BulkGeneration
                  - generic [ref=f1e639]: OpenUI
                - paragraph [ref=f1e640]: Apply one instruction across many rows.
              - article [ref=f1e643]:
                - generic [ref=f1e644]:
                  - generic [ref=f1e649]:
                    - heading [level=3] [ref=f1e650]: Product descriptions
                    - paragraph [ref=f1e651]: Two plain sentences per product.
                  - generic [ref=f1e652]: Running
                - generic [ref=f1e653]:
                  - generic [ref=f1e654]:
                    - strong [ref=f1e655]:
                      - generic [ref=f1e656]:
                        - generic [ref=f1e657]: "1"
                        - generic [ref=f1e662]:
                          - generic [ref=f1e663]: "0"
                          - generic [ref=f1e664]: "1"
                          - generic [ref=f1e665]: "2"
                          - generic [ref=f1e666]: "3"
                          - generic [ref=f1e667]: "4"
                          - generic [ref=f1e668]: "5"
                          - generic [ref=f1e669]: "6"
                          - generic [ref=f1e670]: "7"
                          - generic [ref=f1e671]: "8"
                          - generic [ref=f1e672]: "9"
                    - generic [ref=f1e673]: of 2 done
                  - generic [ref=f1e675]:
                    - text: "Cost:"
                    - generic [ref=f1e677]:
                      - generic [ref=f1e678]: SAR 0.22
                      - generic [aria-hidden] [ref=f1e679]:
                        - text: SAR
                        - generic [ref=f1e681]:
                          - generic [ref=f1e683]:
                            - generic [ref=f1e684]: "0"
                            - generic [ref=f1e685]: "1"
                            - generic [ref=f1e686]: "2"
                            - generic [ref=f1e687]: "3"
                            - generic [ref=f1e688]: "4"
                            - generic [ref=f1e689]: "5"
                            - generic [ref=f1e690]: "6"
                            - generic [ref=f1e691]: "7"
                            - generic [ref=f1e692]: "8"
                            - generic [ref=f1e693]: "9"
                          - generic [ref=f1e694]: .
                          - generic [ref=f1e696]:
                            - generic [ref=f1e697]: "0"
                            - generic [ref=f1e698]: "1"
                            - generic [ref=f1e699]: "2"
                            - generic [ref=f1e700]: "3"
                            - generic [ref=f1e701]: "4"
                            - generic [ref=f1e702]: "5"
                            - generic [ref=f1e703]: "6"
                            - generic [ref=f1e704]: "7"
                            - generic [ref=f1e705]: "8"
                            - generic [ref=f1e706]: "9"
                          - generic [ref=f1e708]:
                            - generic [ref=f1e709]: "0"
                            - generic [ref=f1e710]: "1"
                            - generic [ref=f1e711]: "2"
                            - generic [ref=f1e712]: "3"
                            - generic [ref=f1e713]: "4"
                            - generic [ref=f1e714]: "5"
                            - generic [ref=f1e715]: "6"
                            - generic [ref=f1e716]: "7"
                            - generic [ref=f1e717]: "8"
                            - generic [ref=f1e718]: "9"
                - generic [ref=f1e726]:
                  - generic [ref=f1e728]:
                    - generic [ref=f1e729]: Ceramic pour-over kettle
                    - generic [ref=f1e731]: Done
                  - generic [ref=f1e733]:
                    - generic [ref=f1e734]: Linen table runner
                    - generic [ref=f1e736]: Writing
                - generic [ref=f1e737]:
                  - generic [aria-hidden] [ref=f1e738]:
                    - generic [ref=f1e739]: Done
                    - generic [ref=f1e741]: Writing
                    - generic [ref=f1e743]: Failed
                    - generic [ref=f1e745]: Queued
                  - generic [ref=f1e747]:
                    - button [ref=f1e748]:
                      - generic [ref=f1e749]: Pause
                    - button [ref=f1e754]:
                      - generic [ref=f1e755]: Cancel
                - status [ref=f1e757]: "Running: 1 of 2 done"
            - link [ref=f1e758] [cursor=pointer]:
              - /url: /components/Chat?locale=en&dir=ltr&theme=light
              - generic [ref=f1e759]:
                - strong [ref=f1e761]: Chat
                - paragraph [ref=f1e762]: Compose a conversation with an agent.
              - generic [ref=f1e765]:
                - generic [ref=f1e766]: How are today's orders looking?
                - generic [ref=f1e767]: Three orders are ready to ship. Sales are up 12% this week.
            - link "ChatLauncher OpenUI Open the assistant conversation." [ref=f1e772] [cursor=pointer]:
              - /url: /components/ChatLauncher?locale=en&dir=ltr&theme=light
              - generic [ref=f1e773]:
                - generic [ref=f1e774]:
                  - strong [ref=f1e775]: ChatLauncher
                  - generic [ref=f1e776]: OpenUI
                - paragraph [ref=f1e777]: Open the assistant conversation.
              - button [ref=f1e782]:
                - generic [ref=f1e784]:
                  - generic [ref=f1e789]: Ask Petra
                  - generic [aria-hidden] [ref=f1e790]: "4"
                  - generic [ref=f1e791]: ", 4 waiting"
            - link [ref=f1e792] [cursor=pointer]:
              - /url: /components/ChatReply?locale=en&dir=ltr&theme=light
              - generic [ref=f1e793]:
                - strong [ref=f1e795]: ChatReply
                - paragraph [ref=f1e796]: Render Markdown and inline OpenUI.
              - generic [ref=f1e799]:
                - generic [ref=f1e800]:
                  - paragraph [ref=f1e801]:
                    - strong [ref=f1e802]: Weekly summary
                  - paragraph [ref=f1e803]: Sales are up this week.
                - generic [ref=f1e804]: Ready
            - link "Citation OpenUI Link an inline number to a source popover." [ref=f1e808] [cursor=pointer]:
              - /url: /components/Citation?locale=en&dir=ltr&theme=light
              - generic [ref=f1e809]:
                - generic [ref=f1e810]:
                  - strong [ref=f1e811]: Citation
                  - generic [ref=f1e812]: OpenUI
                - paragraph [ref=f1e813]: Link an inline number to a source popover.
              - button [ref=f1e818]: "1"
            - link [ref=f1e819] [cursor=pointer]:
              - /url: /components/Feedback?locale=en&dir=ltr&theme=light
              - generic [ref=f1e820]:
                - strong [ref=f1e822]: Feedback
                - paragraph [ref=f1e823]: Rate a reply with an optional note.
              - generic [ref=f1e827]:
                - group [ref=f1e828]:
                  - button [pressed] [ref=f1e829]
                  - button [ref=f1e834]
                - status [ref=f1e839]: Feedback recorded
            - link "GoalCard OpenUI Track a squadmate goal with sub-goals, next step, and blockers." [ref=f1e842] [cursor=pointer]:
              - /url: /components/GoalCard?locale=en&dir=ltr&theme=light
              - generic [ref=f1e843]:
                - generic [ref=f1e844]:
                  - strong [ref=f1e845]: GoalCard
                  - generic [ref=f1e846]: OpenUI
                - paragraph [ref=f1e847]: Track a squadmate goal with sub-goals, next step, and blockers.
              - article [ref=f1e852]:
                - generic [ref=f1e853]:
                  - generic [ref=f1e854]:
                    - strong [ref=f1e859]: Zurich
                    - generic [ref=f1e860]: · Due Nov 30
                  - generic [ref=f1e861]: 1 blocker
                - generic [ref=f1e862]:
                  - meter [ref=f1e863]:
                    - generic [aria-hidden] [ref=f1e867]: 61%
                  - generic [ref=f1e868]:
                    - heading [level=3] [ref=f1e869]: Close November Mada settlements
                    - paragraph [ref=f1e870]: 2 of 4 sub-goals done
                - list [ref=f1e871]:
                  - listitem [ref=f1e872]:
                    - generic [ref=f1e873]: Match 4 Mada payout batches
                  - listitem [ref=f1e878]:
                    - generic [ref=f1e879]: Verify Aramex COD deposits
                  - listitem [ref=f1e884]:
                    - generic [ref=f1e885]:
                      - generic [ref=f1e887]: Reconcile fee variance on batch MADA-1128
                      - generic [ref=f1e888]: 45%
                    - progressbar [ref=f1e890]
                  - listitem [ref=f1e893]:
                    - generic [ref=f1e894]: Export VAT summary for Moe
                - generic [ref=f1e905]:
                  - strong [ref=f1e906]: Waiting on Moe to approve variance
                  - text: "Approval #APR-208 exceeds Zurich's auto-post limit."
                - generic [ref=f1e908]:
                  - generic [ref=f1e909]: Next step
                  - generic [ref=f1e910]: Post journal adjustment for SAR 1,420.00
            - link "GenerationQueue OpenUI Track image, video and audio generation jobs." [ref=f1e911] [cursor=pointer]:
              - /url: /components/GenerationQueue?locale=en&dir=ltr&theme=light
              - generic [ref=f1e912]:
                - generic [ref=f1e913]:
                  - strong [ref=f1e914]: GenerationQueue
                  - generic [ref=f1e915]: OpenUI
                - paragraph [ref=f1e916]: Track image, video and audio generation jobs.
              - generic [ref=f1e919]:
                - generic [ref=f1e920]:
                  - generic [ref=f1e921]:
                    - heading [level=3] [ref=f1e922]: Catalog studio queue
                    - paragraph [ref=f1e923]: 1 generating
                  - radiogroup [ref=f1e924]:
                    - radio [checked] [ref=f1e925]:
                      - generic [ref=f1e926]: All
                      - generic [ref=f1e927]: "3"
                    - radio [checked] [aria-hidden]
                    - radio [ref=f1e928]:
                      - generic [ref=f1e929]: Images
                      - generic [ref=f1e930]: "1"
                    - radio [aria-hidden]
                    - radio [ref=f1e931]:
                      - generic [ref=f1e932]: Video
                      - generic [ref=f1e933]: "1"
                    - radio [aria-hidden]
                    - radio [ref=f1e934]:
                      - generic [ref=f1e935]: Audio
                      - generic [ref=f1e936]: "1"
                    - radio [aria-hidden]
                - status [ref=f1e937]: 1 generating, 1 queued, 0 failed
                - generic [ref=f1e938]:
                  - article [ref=f1e939]:
                    - generic [ref=f1e940]: Image
                    - generic [ref=f1e949]:
                      - paragraph [ref=f1e950]: Ceramic kettle studio angle
                      - generic [ref=f1e951]:
                        - progressbar [ref=f1e952]
                        - generic [ref=f1e955]:
                          - generic [ref=f1e956]: 64%
                          - button [ref=f1e958]:
                            - generic [ref=f1e959]: Cancel
                  - article [ref=f1e961]:
                    - generic [ref=f1e962]:
                      - generic [ref=f1e963]: Video
                      - generic [ref=f1e970]: "#2 in queue"
                    - generic [ref=f1e975]:
                      - paragraph [ref=f1e976]: Pour-over steam reel
                      - generic [ref=f1e977]:
                        - generic [ref=f1e978]: "#2 in queue"
                        - button [ref=f1e980]:
                          - generic [ref=f1e981]: Cancel
                  - article [ref=f1e983]:
                    - generic [ref=f1e984]: 0:14
                    - generic [ref=f1e1005]:
                      - paragraph [ref=f1e1006]: Product intro voiceover
                      - generic [ref=f1e1007]: Ready
            - link [ref=f1e1010] [cursor=pointer]:
              - /url: /components/OwnerMessageView?locale=en&dir=ltr&theme=light
              - generic [ref=f1e1011]:
                - strong [ref=f1e1013]: OwnerMessageView
                - paragraph [ref=f1e1014]: Show updates from the platform.
              - generic [ref=f1e1017]:
                - status [ref=f1e1018]:
                  - generic [ref=f1e1023]: Packing 6 orders for dispatch
                - generic [ref=f1e1024]:
                  - generic [ref=f1e1025]: Pisa packed 6 orders and sent tracking links.
                  - list [ref=f1e1027]:
                    - listitem [ref=f1e1028]:
                      - generic [ref=f1e1029]: 6 orders dispatched · Store workspace
            - link "RunWaterfall OpenUI Track a long background job across squadmates on a time axis." [ref=f1e1031] [cursor=pointer]:
              - /url: /components/RunWaterfall?locale=en&dir=ltr&theme=light
              - generic [ref=f1e1032]:
                - generic [ref=f1e1033]:
                  - strong [ref=f1e1034]: RunWaterfall
                  - generic [ref=f1e1035]: OpenUI
                - paragraph [ref=f1e1036]: Track a long background job across squadmates on a time axis.
              - region [ref=f1e1040]:
                - generic [ref=f1e1041]:
                  - generic [ref=f1e1042]:
                    - heading [level=3] [ref=f1e1048]: Riyadh market research
                    - generic [ref=f1e1049]: Working
                  - generic [ref=f1e1051]:
                    - generic [ref=f1e1052]:
                      - generic [ref=f1e1053]: Elapsed
                      - strong [ref=f1e1054]: 17m 30s
                    - generic [ref=f1e1055]:
                      - generic [ref=f1e1056]: Steps
                      - strong [ref=f1e1057]: 1 / 2
                    - generic [ref=f1e1058]:
                      - generic [ref=f1e1059]: Outputs
                      - strong [ref=f1e1060]: "0"
                    - generic [ref=f1e1061]:
                      - generic [ref=f1e1062]: Squadmates
                      - strong [ref=f1e1063]: "2"
                - treegrid [ref=f1e1064]:
                  - row [ref=f1e1065]:
                    - columnheader [ref=f1e1066]: Steps
                    - columnheader [ref=f1e1067]:
                      - generic [ref=f1e1068]: 0m
                      - generic [ref=f1e1069]: 10m
                      - generic [ref=f1e1070]: 25m
                      - generic [ref=f1e1071]: Now
                  - generic [ref=f1e1073]:
                    - rowgroup [ref=f1e1074]:
                      - row [level=1] [ref=f1e1075]:
                        - gridcell [ref=f1e1076]:
                          - generic [ref=f1e1081]:
                            - generic [ref=f1e1082]: Plan scope
                            - generic [ref=f1e1083]: Petra
                        - gridcell [ref=f1e1084]:
                          - generic [aria-hidden] [ref=f1e1086]: 4m
                    - rowgroup [ref=f1e1087]:
                      - row [level=1] [ref=f1e1088]:
                        - gridcell [ref=f1e1089]:
                          - generic [ref=f1e1094]:
                            - generic [ref=f1e1095]: Launch plan
                            - generic [ref=f1e1096]: Kyoto
                        - gridcell [ref=f1e1097]:
                          - generic [aria-hidden] [ref=f1e1099]: 7m 30s…
                - generic [ref=f1e1101]:
                  - generic [ref=f1e1102]: Done
                  - generic [ref=f1e1104]: Running
                  - generic [ref=f1e1106]: Paused
                  - generic [ref=f1e1108]: Failed
            - link "Squadmate OpenUI Show a squadmate and its state." [ref=f1e1110] [cursor=pointer]:
              - /url: /components/Squadmate?locale=en&dir=ltr&theme=light
              - generic [ref=f1e1111]:
                - generic [ref=f1e1112]:
                  - strong [ref=f1e1113]: Squadmate
                  - generic [ref=f1e1114]: OpenUI
                - paragraph [ref=f1e1115]: Show a squadmate and its state.
              - heading [level=2] [ref=f1e1124]: Squadmate states
            - link "StageTrack OpenUI Track ordered stages with squadmate owners and an active step." [ref=f1e1132] [cursor=pointer]:
              - /url: /components/StageTrack?locale=en&dir=ltr&theme=light
              - generic [ref=f1e1133]:
                - generic [ref=f1e1134]:
                  - strong [ref=f1e1135]: StageTrack
                  - generic [ref=f1e1136]: OpenUI
                - paragraph [ref=f1e1137]: Track ordered stages with squadmate owners and an active step.
              - region [ref=f1e1142]:
                - generic [ref=f1e1143]:
                  - heading [level=2] [ref=f1e1144]: Researching your market
                  - generic [ref=f1e1145]: Machu · Market researcher
                - list [ref=f1e1146]:
                  - listitem [ref=f1e1147]:
                    - generic [aria-hidden] [ref=f1e1154]: Idea
                  - listitem [ref=f1e1155]:
                    - generic [aria-hidden] [ref=f1e1162]: Market
                  - listitem [ref=f1e1163]:
                    - generic [aria-hidden] [ref=f1e1169]: Website
                  - listitem [ref=f1e1170]:
                    - generic [aria-hidden] [ref=f1e1176]: Menu
                  - listitem [ref=f1e1177]:
                    - generic [aria-hidden] [ref=f1e1183]: Launch
            - link "StarterCards OpenUI Offer starting prompts in an empty chat." [ref=f1e1184] [cursor=pointer]:
              - /url: /components/StarterCards?locale=en&dir=ltr&theme=light
              - generic [ref=f1e1185]:
                - generic [ref=f1e1186]:
                  - strong [ref=f1e1187]: StarterCards
                  - generic [ref=f1e1188]: OpenUI
                - paragraph [ref=f1e1189]: Offer starting prompts in an empty chat.
              - group [ref=f1e1194]:
                - button [ref=f1e1195]:
                  - generic [ref=f1e1199]:
                    - strong [ref=f1e1200]: Review this week's revenue
                    - generic [ref=f1e1201]: Compare daily SAR totals and refund rate against last week.
                - button [ref=f1e1202]:
                  - generic [ref=f1e1206]:
                    - strong [ref=f1e1207]: Triage pending approvals
                    - generic [ref=f1e1208]: Inspect refunds and payouts waiting on your decision.
            - link "Suggestions OpenUI Show follow-up prompts above the composer." [ref=f1e1209] [cursor=pointer]:
              - /url: /components/Suggestions?locale=en&dir=ltr&theme=light
              - generic [ref=f1e1210]:
                - generic [ref=f1e1211]:
                  - strong [ref=f1e1212]: Suggestions
                  - generic [ref=f1e1213]: OpenUI
                - paragraph [ref=f1e1214]: Show follow-up prompts above the composer.
              - group [ref=f1e1219]:
                - button [ref=f1e1220]: Draft the carrier claim
                - button [ref=f1e1221]: List affected orders
                - button [ref=f1e1222]: Lower the auto-refund cap
            - link "LiveRuns OpenUI Track live squadmate runs with filters and timers." [ref=f1e1223] [cursor=pointer]:
              - /url: /components/LiveRuns?locale=en&dir=ltr&theme=light
              - generic [ref=f1e1224]:
                - generic [ref=f1e1225]:
                  - strong [ref=f1e1226]: LiveRuns
                  - generic [ref=f1e1227]: OpenUI
                - paragraph [ref=f1e1228]: Track live squadmate runs with filters and timers.
              - region [ref=f1e1231]:
                - generic [ref=f1e1237]:
                  - heading [level=3] [ref=f1e1238]: Live runs
                  - paragraph [ref=f1e1239]: 1 running
                - radiogroup [ref=f1e1241]:
                  - radio [checked] [ref=f1e1242]:
                    - text: All
                    - generic [ref=f1e1243]: "2"
                  - radio [checked] [aria-hidden]
                  - radio [ref=f1e1244]:
                    - text: Mine
                    - generic [ref=f1e1245]: "2"
                  - radio [aria-hidden]
                  - radio [ref=f1e1246]:
                    - text: Needs you
                    - generic [ref=f1e1247]: "1"
                  - radio [aria-hidden]
                - list [ref=f1e1248]:
                  - listitem [ref=f1e1249]:
                    - paragraph [ref=f1e1255]: Reconcile Mada settlements
                    - generic [ref=f1e1256]:
                      - generic [ref=f1e1257]: Needs you
                      - button [ref=f1e1258]:
                        - generic [ref=f1e1259]: Open
                  - listitem [ref=f1e1261]:
                    - paragraph [ref=f1e1267]: Sync stock
                    - generic [ref=f1e1268]:
                      - generic [ref=f1e1271]:
                        - generic [ref=f1e1272]: 0:42
                        - generic [ref=f1e1275]:
                          - generic [ref=f1e1277]:
                            - generic [ref=f1e1278]: "0"
                            - generic [ref=f1e1279]: "1"
                            - generic [ref=f1e1280]: "2"
                            - generic [ref=f1e1281]: "3"
                            - generic [ref=f1e1282]: "4"
                            - generic [ref=f1e1283]: "5"
                            - generic [ref=f1e1284]: "6"
                            - generic [ref=f1e1285]: "7"
                            - generic [ref=f1e1286]: "8"
                            - generic [ref=f1e1287]: "9"
                          - generic [ref=f1e1288]: ":"
                          - generic [ref=f1e1290]:
                            - generic [ref=f1e1291]: "0"
                            - generic [ref=f1e1292]: "1"
                            - generic [ref=f1e1293]: "2"
                            - generic [ref=f1e1294]: "3"
                            - generic [ref=f1e1295]: "4"
                            - generic [ref=f1e1296]: "5"
                            - generic [ref=f1e1297]: "6"
                            - generic [ref=f1e1298]: "7"
                            - generic [ref=f1e1299]: "8"
                            - generic [ref=f1e1300]: "9"
                          - generic [ref=f1e1302]:
                            - generic [ref=f1e1303]: "0"
                            - generic [ref=f1e1304]: "1"
                            - generic [ref=f1e1305]: "2"
                            - generic [ref=f1e1306]: "3"
                            - generic [ref=f1e1307]: "4"
                            - generic [ref=f1e1308]: "5"
                            - generic [ref=f1e1309]: "6"
                            - generic [ref=f1e1310]: "7"
                            - generic [ref=f1e1311]: "8"
                            - generic [ref=f1e1312]: "9"
                      - generic [ref=f1e1314]: Running
                - status [ref=f1e1315]
            - link "TaskQueue OpenUI Monitor running tasks, reorder the queue and retry failures." [ref=f1e1316] [cursor=pointer]:
              - /url: /components/TaskQueue?locale=en&dir=ltr&theme=light
              - generic [ref=f1e1317]:
                - generic [ref=f1e1318]:
                  - strong [ref=f1e1319]: TaskQueue
                  - generic [ref=f1e1320]: OpenUI
                - paragraph [ref=f1e1321]: Monitor running tasks, reorder the queue and retry failures.
              - region [ref=f1e1324]:
                - generic [ref=f1e1325]:
                  - heading [level=3] [ref=f1e1326]: Agent tasks
                  - generic [ref=f1e1327]: 1 running · 1 queued · 0 done
                - generic [ref=f1e1328]:
                  - generic [ref=f1e1329]:
                    - generic [ref=f1e1330]: Running
                    - generic [ref=f1e1331]: "1"
                  - list [ref=f1e1332]:
                    - listitem [ref=f1e1333]:
                      - generic [ref=f1e1334]:
                        - generic [ref=f1e1339]:
                          - paragraph [ref=f1e1340]: Reconcile settlements
                          - paragraph [ref=f1e1341]: 112 payouts
                        - generic [ref=f1e1342]:
                          - button [ref=f1e1343]
                          - button [ref=f1e1350]
                      - progressbar [ref=f1e1355]:
                        - generic [aria-hidden] [ref=f1e1358]: 68%
                - generic [ref=f1e1359]:
                  - generic [ref=f1e1360]:
                    - generic [ref=f1e1361]: Queued
                    - generic [ref=f1e1362]: "1"
                  - list [ref=f1e1363]:
                    - listitem [ref=f1e1364]:
                      - button [ref=f1e1365]
                      - paragraph [ref=f1e1378]: Product photos
                      - generic [ref=f1e1379]: "#1"
                  - paragraph [ref=f1e1381]: Drag the grip or use Arrow Up / Down, Home, End on the grip button to reorder.
                - status [ref=f1e1382]
            - link "WebsiteBuildFrame OpenUI Preview a generated website assembling section by section with research notes." [ref=f1e1383] [cursor=pointer]:
              - /url: /components/WebsiteBuildFrame?locale=en&dir=ltr&theme=light
              - generic [ref=f1e1384]:
                - generic [ref=f1e1385]:
                  - strong [ref=f1e1386]: WebsiteBuildFrame
                  - generic [ref=f1e1387]: OpenUI
                - paragraph [ref=f1e1388]: Preview a generated website assembling section by section with research notes.
              - generic [ref=f1e1394]:
                - generic [ref=f1e1395]:
                  - generic [ref=f1e1400]: nightgriddle.sa
                  - generic [ref=f1e1401]: Building
                - generic [ref=f1e1403]:
                  - article [ref=f1e1405]:
                    - button [ref=f1e1407]:
                      - generic [ref=f1e1408]: Open till 3 am
                      - generic [ref=f1e1410]: Crisp smash burgers in Olaya
                    - generic [ref=f1e1411]: Double-seared beef on toasted brioche.
                  - article [ref=f1e1414]:
                    - button [ref=f1e1416]:
                      - generic [ref=f1e1417]: Olaya · 18:00 – 03:00
                      - generic [ref=f1e1419]: Location & hours — Queued
      - generic [ref=f1e1424]:
        - link "All 23 Chat and agents components" [ref=f1e1425] [cursor=pointer]:
          - /url: /components?locale=en&dir=ltr&theme=light&group=chat
        - link "Browse all 97 components" [ref=f1e1428] [cursor=pointer]:
          - /url: /components?locale=en&dir=ltr&theme=light
    - region [ref=f1e1431]:
      - generic [ref=f1e1432]:
        - generic [ref=f1e1433]:
          - paragraph [ref=f1e1434]: Stream to screen
          - heading "An agent streams it. The library renders it." [level=2] [ref=f1e1435]
          - paragraph [ref=f1e1436]: Petra sends seven lines of OpenUI. Each line becomes a real component, in English or Arabic, light or dark.
        - generic [ref=f1e1437]:
          - radiogroup "Demo language" [ref=f1e1438]:
            - radio "English" [checked] [ref=f1e1439] [cursor=pointer]
            - radio [checked] [aria-hidden]
            - radio "العربية" [ref=f1e1440] [cursor=pointer]
            - radio [aria-hidden]
          - button "Replay" [ref=f1e1441] [cursor=pointer]
      - generic [ref=f1e1446]:
        - generic [ref=f1e1447]:
          - generic [ref=f1e1448]:
            - strong [ref=f1e1449]: OpenUI stream
            - generic [ref=f1e1450]: Live
          - list [ref=f1e1452]:
            - listitem [ref=f1e1453]:
              - generic [aria-hidden] [ref=f1e1454]: "1"
              - code [ref=f1e1455]:
                - text: root =
                - strong [ref=f1e1456]: Squadmate
                - text: ("petra", "running", 64, "en")
            - listitem [ref=f1e1457]:
              - generic [aria-hidden] [ref=f1e1458]: "2"
              - code [ref=f1e1459]:
                - text: root =
                - strong [ref=f1e1460]: Badge
                - text: ("Checking", "info")
            - listitem [ref=f1e1461]:
              - generic [aria-hidden] [ref=f1e1462]: "3"
              - code [ref=f1e1463]:
                - text: root =
                - strong [ref=f1e1464]: Field
                - text: ("Store name", "storeName", "", "Bannaa Market", "", "", false, false)
            - listitem [ref=f1e1465]:
              - generic [aria-hidden] [ref=f1e1466]: "4"
              - code [ref=f1e1467]:
                - text: root =
                - strong [ref=f1e1468]: Switch
                - text: ("Email me when done", true, false)
            - listitem [ref=f1e1469]:
              - generic [aria-hidden] [ref=f1e1470]: "5"
              - code [ref=f1e1471]:
                - text: root =
                - strong [ref=f1e1472]: SegmentedControl
                - text: ("Billing cadence", ["Weekly", "Monthly"], "Weekly")
            - listitem [ref=f1e1473]:
              - generic [aria-hidden] [ref=f1e1474]: "6"
              - code [ref=f1e1475]:
                - text: root =
                - strong [ref=f1e1476]: Button
                - text: ("Send back", "soft", "md", true, false)
            - listitem [ref=f1e1477]:
              - generic [aria-hidden] [ref=f1e1478]: "7"
              - code [ref=f1e1479]:
                - text: root =
                - strong [ref=f1e1480]: Button
                - text: ("Approve plan", "solid", "md", true, false)
          - generic [ref=f1e1481]: Line 7 of 7
        - generic [ref=f1e1491]:
          - generic [ref=f1e1492]:
            - strong [ref=f1e1493]: Rendered
            - code [ref=f1e1494]: home-demo.fixture.en.txt
          - generic [ref=f1e1495]:
            - generic [ref=f1e1496]:
              - generic [ref=f1e1502]:
                - img "Petra, Running skill"
              - generic [ref=f1e1503]:
                - strong [ref=f1e1504]: Petra is setting up your store
                - generic [ref=f1e1505]: Running skill
              - generic [ref=f1e1506]: Checking
            - generic [ref=f1e1510]:
              - generic [ref=f1e1515]:
                - generic [ref=f1e1516]: Store name
                - textbox "Store name" [ref=f1e1517]:
                  - /placeholder: ""
                  - text: Bannaa Market
              - generic [ref=f1e1522]:
                - generic [ref=f1e1523]: Email me when done
                - switch "Email me when done" [checked] [ref=f1e1524] [cursor=pointer]
                - checkbox [checked] [aria-hidden]
              - generic [ref=f1e1526]:
                - generic [ref=f1e1527]: Billing cadence
                - radiogroup "Billing cadence" [ref=f1e1531]:
                  - radio "Weekly" [checked] [ref=f1e1532] [cursor=pointer]
                  - radio [checked] [aria-hidden]
                  - radio "Monthly" [ref=f1e1533] [cursor=pointer]
                  - radio [aria-hidden]
            - generic [ref=f1e1534]:
              - button "Send back" [ref=f1e1538] [cursor=pointer]
              - button "Approve plan" [ref=f1e1544] [cursor=pointer]
    - region [ref=f1e1547]:
      - heading "Credits" [level=2] [ref=f1e1548]
      - list [ref=f1e1549]:
        - listitem [ref=f1e1550]:
          - link "UI SDK" [ref=f1e1551] [cursor=pointer]:
            - /url: https://github.com/vercel-labs/ui
          - text: · Component behavior, accessibility and the agent bridge.
        - listitem [ref=f1e1552]:
          - link "Agent-UI" [ref=f1e1553] [cursor=pointer]:
            - /url: https://github.com/moeghashim/tensquads-design-system
          - text: · The tensquads design system supplies the tokens, component specs, icons and Squadmates.
        - listitem [ref=f1e1554]:
          - link "OpenUI" [ref=f1e1555] [cursor=pointer]:
            - /url: https://github.com/thesysdev/openui
          - text: · The language agents use to stream components.
        - listitem [ref=f1e1556]:
          - link "UI Stacks" [ref=f1e1557] [cursor=pointer]:
            - /url: https://github.com/nazmijavier/uistacks
          - text: · Motion and component ideas. We build our own implementations from these ideas and copy no code.
        - listitem [ref=f1e1558]:
          - link "Signalt's table" [ref=f1e1559] [cursor=pointer]:
            - /url: https://github.com/Codehagen/Table
          - text: · Source adapted for RecordTable under the MIT licence.
  - contentinfo [ref=f1e1560]:
    - generic [ref=f1e1561]:
      - generic [ref=f1e1562]: tensquads · Design system
      - navigation "Project resources" [ref=f1e1563]:
        - link "GitHub" [ref=f1e1564] [cursor=pointer]:
          - /url: https://github.com/moeghashim/tensquads-ui
        - link "Get started" [ref=f1e1565] [cursor=pointer]:
          - /url: /get-started?locale=en&dir=ltr&theme=light
        - link "llms.txt" [ref=f1e1566] [cursor=pointer]:
          - /url: /llms.txt
        - link "Credits" [ref=f1e1567] [cursor=pointer]:
          - /url: /?locale=en&dir=ltr&theme=light#credits
        - link "View as Markdown" [ref=f1e1568] [cursor=pointer]:
          - /url: /index.md
```

# Test source

```ts
  398 | 		await openPreview(page, state, "/components");
  399 | 		await expect
  400 | 			.poll(() =>
  401 | 				page
  402 | 					.locator(".component-card__specimen")
  403 | 					.evaluateAll(
  404 | 						(elements, expected) =>
  405 | 							elements.length === expected &&
  406 | 							elements.every((element) => element.getAttribute("data-scaled") === "true"),
  407 | 						totalComponents,
  408 | 					),
  409 | 			)
  410 | 			.toBe(true);
  411 | 
  412 | 		await expect(page.locator("[data-component='Dialog'] .catalog-dialog [data-slot='dialog-title']")).toBeVisible();
  413 | 		await expect(
  414 | 			page.locator("[data-component='Dialog'] .catalog-dialog [data-slot='dialog-actions'] button"),
  415 | 		).toHaveCount(2);
  416 | 		await expect(
  417 | 			page.locator("[data-component='Tooltip'] .catalog-tooltip [data-slot='tooltip-content']"),
  418 | 		).toBeVisible();
  419 | 		await expect(page.locator("[data-component='Tooltip'] .catalog-tooltip button")).toBeVisible();
  420 | 
  421 | 		const previewCopy = await page.locator(".component-card__stage").evaluateAll((stages) =>
  422 | 			stages.map((stage) => {
  423 | 				const inputs = Array.from(stage.querySelectorAll("input"), (input) => input.value).join(" ");
  424 | 				return `${stage.textContent ?? ""} ${inputs}`;
  425 | 			}),
  426 | 		);
  427 | 		expect(previewCopy.join(" ")).not.toMatch(/Northstar|Acme/i);
  428 | 
  429 | 		const key = `${state.locale}-${state.theme}`;
  430 | 		scalesByState[key] = await page
  431 | 			.locator(".component-card__specimen")
  432 | 			.evaluateAll((elements) =>
  433 | 				Object.fromEntries(
  434 | 					elements.map((element) => [
  435 | 						element.parentElement?.dataset.component ?? "",
  436 | 						Number.parseFloat(getComputedStyle(element).getPropertyValue("--specimen-scale").trim()),
  437 | 					]),
  438 | 				),
  439 | 			);
  440 | 	}
  441 | 
  442 | 	const enLightScales = scalesByState["en-light"]!;
  443 | 	const enDarkScales = scalesByState["en-dark"]!;
  444 | 	const arDarkScales = scalesByState["ar-dark"]!;
  445 | 	expect(Object.keys(enDarkScales).sort()).toEqual(Object.keys(enLightScales).sort());
  446 | 	expect(Object.keys(arDarkScales).sort()).toEqual(Object.keys(enLightScales).sort());
  447 | 	for (const [component, enScale] of Object.entries(enLightScales)) {
  448 | 		const enDarkScale = enDarkScales[component]!;
  449 | 		const arScale = arDarkScales[component]!;
  450 | 		expect(enScale, `${component} scale in en-light`).toBeGreaterThan(0.3);
  451 | 		expect(enDarkScale, `${component} scale in en-dark`).toBeGreaterThan(0.3);
  452 | 		expect(arScale, `${component} scale in ar-dark`).toBeGreaterThan(0.3);
  453 | 		expect(Math.abs(enScale - enDarkScale), `${component} light vs dark scale in en`).toBeLessThanOrEqual(0.02);
  454 | 		const ratio = Math.min(enScale, arScale) / Math.max(enScale, arScale);
  455 | 		expect(
  456 | 			ratio,
  457 | 			`${component} specimen scale diverged between en-light (${enScale}) and ar-dark (${arScale})`,
  458 | 		).toBeGreaterThanOrEqual(0.75);
  459 | 	}
  460 | });
  461 | 
  462 | test("catalog sidebar mirrors to the inline-start edge in RTL", async ({ page }) => {
  463 | 	test.skip(!isRouteSelected("/components"), "Route /components not in E2E_ROUTES");
  464 | 	await page.setViewportSize({ width: 1440, height: 900 });
  465 | 	await openPreview(page, { locale: "ar", direction: "rtl", theme: "light" }, "/components");
  466 | 	const sidebarBox = await page.locator(".sl-sidebar").boundingBox();
  467 | 	expect(Math.round((sidebarBox?.x ?? 0) + (sidebarBox?.width ?? 0))).toBe(1440);
  468 | 	expect(Math.round(sidebarBox?.width ?? 0)).toBe(248);
  469 | 	await expect(page.locator(".sl-rail")).toHaveCount(0);
  470 | });
  471 | 
  472 | test("Petra’s sample refund returns focus on Undo and forgets the decision on reload", async ({ page }) => {
  473 | 	test.skip(!isRouteSelected("/"), "Route / not in E2E_ROUTES");
  474 | 	await openPreview(page, enLight);
  475 | 	const url = page.url();
  476 | 	const sample = page.locator(".wall-approval");
  477 | 	for (const [action, result] of [
  478 | 		["Approve", "Refund approved"],
  479 | 		["Decline", "Refund declined"],
  480 | 	] as const) {
  481 | 		const button = sample.getByRole("button", { name: action, exact: true });
  482 | 		await button.press("Enter");
  483 | 		const receipt = sample.getByRole("article", { name: result });
  484 | 		await expect(receipt).toBeFocused();
  485 | 		await expect(receipt).toContainText("No money moved");
  486 | 		await expect(page).toHaveURL(url);
  487 | 		await page.keyboard.press("Tab");
  488 | 		const undo = receipt.getByRole("button", { name: "Undo" });
  489 | 		await expect(undo).toBeFocused();
  490 | 		await undo.press("Space");
  491 | 		await expect(button).toBeFocused();
  492 | 		await expect(receipt).toBeHidden();
  493 | 	}
  494 | 	await sample.getByRole("button", { name: "Decline" }).click();
  495 | 	await page.reload();
  496 | 	await expect(sample.getByRole("button", { name: "Decline" })).toBeEnabled();
  497 | 	await sample.getByRole("button", { name: "Approve" }).click();
> 498 | 	await sample.getByRole("link", { name: "See how it works" }).click();
      |                                                               ^ Error: locator.click: Test timeout of 30000ms exceeded.
  499 | 	await expect(page).toHaveURL(/\/components\/ApprovalCard(?:\?|$)/);
  500 | });
  501 | 
```