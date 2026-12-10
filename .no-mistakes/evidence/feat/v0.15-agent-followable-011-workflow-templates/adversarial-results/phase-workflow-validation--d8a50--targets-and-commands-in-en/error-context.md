# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase-workflow-validation.spec.ts >> live reserved-name editing, targets and commands in en
- Location: e2e/phase-workflow-validation.spec.ts:6:2

# Error details

```
Test timeout of 30000ms exceeded.
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - link "Skip to content" [ref=e3] [cursor=pointer]:
    - /url: "#main"
  - banner [ref=e4]:
    - generic [ref=e5]:
      - generic [ref=e6]:
        - button "Menu" [ref=e7] [cursor=pointer]
        - link "Design system" [ref=e12] [cursor=pointer]:
          - /url: /?locale=en&dir=ltr&theme=light
      - generic [ref=e14]:
        - button "Search ⌘K" [ref=e15] [cursor=pointer]:
          - generic [ref=e17]:
            - generic [ref=e21]: Search
            - generic [ref=e22]: ⌘K
        - button "العربية" [ref=e23] [cursor=pointer]
        - radiogroup "Theme" [ref=e26]:
          - radio "Light" [checked] [ref=e27] [cursor=pointer]
          - radio [checked] [aria-hidden]
          - radio "Dark" [ref=e30] [cursor=pointer]
          - radio [aria-hidden]
          - radio "System" [ref=e33] [cursor=pointer]
          - radio [aria-hidden]
  - main [ref=e36]:
    - region "Support triage" [ref=e37]:
      - generic [ref=e38]:
        - navigation "Breadcrumb" [ref=e39]:
          - link "Nodes" [ref=e40] [cursor=pointer]:
            - /url: /workflows?locale=en&dir=ltr&theme=light
          - generic [aria-hidden] [ref=e41]: /
          - heading "Support triage" [level=1] [ref=e42]
        - generic [ref=e43]: Running
      - button "Workflow actions" [ref=e46]
    - generic [ref=e51]:
      - region "Workflow steps" [ref=e52]:
        - button "Start" [ref=e54] [cursor=pointer]:
          - strong [ref=e62]: Start
        - button "Classify request Logic · classify" [ref=e65] [cursor=pointer]:
          - generic [ref=e72]:
            - strong [ref=e73]: Classify request
            - generic [aria-hidden] [ref=e74]: Logic · classify
        - button "Refund agent Agent · Pisa" [ref=e77] [cursor=pointer]:
          - generic [ref=e80]:
            - generic [ref=e83]:
              - img "Pisa, Running skill"
            - generic [ref=e84]:
              - strong [ref=e85]: Refund agent
              - generic [aria-hidden] [ref=e86]: Agent · Pisa
        - button "Answer from FAQ Agent · Delphi" [ref=e89] [cursor=pointer]:
          - generic [ref=e92]:
            - generic [ref=e95]:
              - img "Delphi, Running skill"
            - generic [ref=e96]:
              - strong [ref=e97]: Answer from FAQ
              - generic [aria-hidden] [ref=e98]: Agent · Delphi
        - button "Ask a person Logic · user approval Needs you" [ref=e101] [cursor=pointer]:
          - generic [ref=e103]:
            - generic [ref=e108]:
              - strong [ref=e109]: Ask a person
              - generic [aria-hidden] [ref=e110]: Logic · user approval
            - generic [aria-hidden] [ref=e111]: Needs you
        - button "End (2)" [ref=e114] [cursor=pointer]:
          - strong [ref=e122]: End
        - button "End (3)" [ref=e125] [cursor=pointer]:
          - strong [ref=e133]: End
        - button "End (1)" [pressed] [ref=e136] [cursor=pointer]:
          - strong [ref=e144]: End (1)
      - generic [ref=e145]:
        - button "Add a step" [ref=e146] [cursor=pointer]
        - button "Inspector" [expanded] [ref=e149] [cursor=pointer]
      - complementary [ref=e153]:
        - generic [ref=e154]:
          - heading "How to build a workflow" [level=2] [ref=e155]
          - button "Hide guide" [ref=e156] [cursor=pointer]
        - list [ref=e161]:
          - listitem [ref=e162]:
            - generic [ref=e163]:
              - strong [ref=e164]: Select
              - generic [ref=e165]: Tap
            - paragraph [ref=e166]: Tap a step in the list to select it
          - listitem [ref=e167]:
            - generic [ref=e168]:
              - strong [ref=e169]: Open
              - generic [ref=e170]: Inspector
            - paragraph [ref=e171]: Open Inspector to edit settings, connections, or delete
          - listitem [ref=e172]:
            - generic [ref=e173]:
              - strong [ref=e174]: Jump
              - generic [ref=e175]: Search
            - paragraph [ref=e176]: Use Search to jump to any step in the workflow
          - listitem [ref=e177]:
            - generic [ref=e178]:
              - strong [ref=e179]: Add
              - generic [ref=e180]: A
            - paragraph [ref=e181]: Use Add a step or Search commands to add a step
      - region [ref=e182]:
        - generic [ref=e184]:
          - heading "End (1)" [level=2] [ref=e185]
          - paragraph [ref=e186]: End · selected
        - generic [ref=e187]:
          - generic [ref=e188]:
            - generic [ref=e189]: Title
            - textbox "Title" [active] [ref=e190]: End (1)
          - generic [ref=e191]:
            - generic [ref=e192]: Instructions
            - textbox "Instructions" [ref=e194]
        - generic [ref=e195]:
          - region "Connections" [ref=e196]:
            - heading "Connections" [level=3] [ref=e197]
          - generic [ref=e198]:
            - button "Duplicate step ⌘D" [ref=e199] [cursor=pointer]:
              - generic [ref=e201]:
                - text: Duplicate step
                - generic [ref=e202]: ⌘D
            - button "Delete step ⌫" [ref=e203] [cursor=pointer]:
              - generic [ref=e205]:
                - text: Delete step
                - generic [ref=e206]: ⌫
```