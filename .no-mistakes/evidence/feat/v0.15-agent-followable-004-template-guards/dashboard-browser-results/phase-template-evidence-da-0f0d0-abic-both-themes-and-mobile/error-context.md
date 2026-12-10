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
- generic [ref=f6e2]:
  - link "انتقل إلى المحتوى" [ref=f6e3] [cursor=pointer]:
    - /url: "#main"
  - banner [ref=f6e4]:
    - generic [ref=f6e5]:
      - generic [ref=f6e6]:
        - button "القائمة" [ref=f6e7] [cursor=pointer]
        - link "نظام التصميم" [ref=f6e12] [cursor=pointer]:
          - /url: /?locale=ar&dir=rtl&theme=dark
      - generic [ref=f6e14]:
        - button "بحث ⌘K" [ref=f6e15] [cursor=pointer]:
          - generic [ref=f6e17]:
            - generic [ref=f6e21]: بحث
            - generic [ref=f6e22]: ⌘K
        - button "English" [ref=f6e23] [cursor=pointer]
        - radiogroup "السمة" [ref=f6e26]:
          - radio "فاتحة" [ref=f6e27] [cursor=pointer]
          - radio [aria-hidden]
          - radio "داكنة" [checked] [ref=f6e30] [cursor=pointer]
          - radio [checked] [aria-hidden]
          - radio "النظام" [ref=f6e33] [cursor=pointer]
          - radio [aria-hidden]
  - main "لوحة المؤشرات" [ref=f6e37]:
    - generic [ref=f6e38]:
      - navigation "مسار التنقل" [ref=f6e39]:
        - link "القوالب" [ref=f6e40] [cursor=pointer]:
          - /url: /templates?locale=ar&dir=rtl&theme=dark
        - link "البيانات" [ref=f6e44] [cursor=pointer]:
          - /url: /templates?locale=ar&dir=rtl&theme=dark&group=data
        - generic [ref=f6e48]: لوحة المؤشرات
      - region "نظرة عامة" [ref=f6e49]:
        - generic [ref=f6e50]:
          - heading "لوحة المؤشرات" [level=1] [ref=f6e51]
          - generic [ref=f6e52]: ٨ مكوّنات
        - paragraph [ref=f6e53]: اعرض المؤشرات الرئيسية والاتجاهات وتوزيع العمل وآخر الأنشطة.
        - generic [ref=f6e54]:
          - button "نسخ المصدر" [ref=f6e55] [cursor=pointer]
          - status [ref=f6e64]
          - button "نسخ الأنماط" [ref=f6e65] [cursor=pointer]
          - status [ref=f6e74]
          - button "نسخ الصفحة" [ref=f6e75] [cursor=pointer]
          - status [ref=f6e84]
          - link "عرض على GitHub" [ref=f6e85] [cursor=pointer]:
            - /url: https://github.com/moeghashim/tensquads-ui/tree/main/templates/dashboard
      - group [ref=f6e88]:
        - generic "في هذه الصفحة" [ref=f6e89] [cursor=pointer]
    - generic [ref=f6e97]:
      - region "معاينة" [ref=f6e98]:
        - radiogroup "معاينة" [ref=f6e99]:
          - radio "معاينة" [checked] [ref=f6e100] [cursor=pointer]
          - radio [checked] [aria-hidden]
          - radio "الشيفرة" [ref=f6e101] [cursor=pointer]
          - radio [aria-hidden]
          - radio "المكوّنات المستخدمة" [ref=f6e102] [cursor=pointer]
          - radio [aria-hidden]
        - generic [ref=f6e103]:
          - radiogroup "لغة المعاينة" [ref=f6e104]:
            - radio "English" [ref=f6e105] [cursor=pointer]
            - radio [aria-hidden]
            - radio "العربية" [checked] [ref=f6e106] [cursor=pointer]
            - radio [checked] [aria-hidden]
          - radiogroup "مظهر المعاينة" [ref=f6e107]:
            - radio "فاتح" [ref=f6e108] [cursor=pointer]
            - radio [aria-hidden]
            - radio "داكن" [checked] [ref=f6e112] [cursor=pointer]
            - radio [checked] [aria-hidden]
          - radiogroup "عرض المعاينة" [ref=f6e115]:
            - radio "ملاءمة" [ref=f6e116] [cursor=pointer]
            - radio [aria-hidden]
            - radio "٣٩٠ بكسل" [checked] [ref=f6e121] [cursor=pointer]
            - radio [checked] [aria-hidden]
          - button "توسيع" [ref=f6e125] [cursor=pointer]
      - iframe [ref=f6e133]:
        - generic [ref=f7e2]:
          - complementary "مساحة عمل المتجر" [ref=f7e3]:
            - generic [ref=f7e5]:
              - button "فتح قائمة مساحة العمل" [ref=f7e6]
              - generic [ref=f7e9]: تنقّل مساحة العمل
          - main [ref=f7e10]:
            - generic [ref=f7e11]:
              - generic [ref=f7e12]:
                - generic [ref=f7e14]:
                  - heading "نظرة عامة على المتجر" [level=1] [ref=f7e15]
                  - paragraph [ref=f7e16]: الإيرادات والطلبات وأعمال فريقك.
                - generic [ref=f7e17]: بيانات تجريبية
              - generic [ref=f7e19]:
                - article [ref=f7e20]:
                  - generic [ref=f7e21]: الإيرادات
                  - generic [ref=f7e23]:
                    - generic [ref=f7e26]:
                      - generic [ref=f7e27]: ‏٨٬٤٢٠ US$
                      - generic [aria-hidden] [ref=f7e28]:
                        - generic [ref=f7e30]:
                          - generic [ref=f7e32]:
                            - generic [ref=f7e33]: ٠
                            - generic [ref=f7e34]: ١
                            - generic [ref=f7e35]: ٢
                            - generic [ref=f7e36]: ٣
                            - generic [ref=f7e37]: ٤
                            - generic [ref=f7e38]: ٥
                            - generic [ref=f7e39]: ٦
                            - generic [ref=f7e40]: ٧
                            - generic [ref=f7e41]: ٨
                            - generic [ref=f7e42]: ٩
                          - generic [ref=f7e43]: ٬
                          - generic [ref=f7e45]:
                            - generic [ref=f7e46]: ٠
                            - generic [ref=f7e47]: ١
                            - generic [ref=f7e48]: ٢
                            - generic [ref=f7e49]: ٣
                            - generic [ref=f7e50]: ٤
                            - generic [ref=f7e51]: ٥
                            - generic [ref=f7e52]: ٦
                            - generic [ref=f7e53]: ٧
                            - generic [ref=f7e54]: ٨
                            - generic [ref=f7e55]: ٩
                          - generic [ref=f7e57]:
                            - generic [ref=f7e58]: ٠
                            - generic [ref=f7e59]: ١
                            - generic [ref=f7e60]: ٢
                            - generic [ref=f7e61]: ٣
                            - generic [ref=f7e62]: ٤
                            - generic [ref=f7e63]: ٥
                            - generic [ref=f7e64]: ٦
                            - generic [ref=f7e65]: ٧
                            - generic [ref=f7e66]: ٨
                            - generic [ref=f7e67]: ٩
                          - generic [ref=f7e69]:
                            - generic [ref=f7e70]: ٠
                            - generic [ref=f7e71]: ١
                            - generic [ref=f7e72]: ٢
                            - generic [ref=f7e73]: ٣
                            - generic [ref=f7e74]: ٤
                            - generic [ref=f7e75]: ٥
                            - generic [ref=f7e76]: ٦
                            - generic [ref=f7e77]: ٧
                            - generic [ref=f7e78]: ٨
                            - generic [ref=f7e79]: ٩
                        - text: US$
                    - img "الإيرادات" [ref=f7e80]
                  - generic [ref=f7e84]:
                    - generic [ref=f7e85]: ؜+١٢٪؜ مقارنة بالأسبوع الماضي
                    - generic [ref=f7e86]: هذا الأسبوع
                - article [ref=f7e87]:
                  - generic [ref=f7e88]: الطلبات
                  - generic [ref=f7e93]:
                    - generic [ref=f7e94]: ١٨٦
                    - generic [ref=f7e97]:
                      - generic [ref=f7e99]:
                        - generic [ref=f7e100]: ٠
                        - generic [ref=f7e101]: ١
                        - generic [ref=f7e102]: ٢
                        - generic [ref=f7e103]: ٣
                        - generic [ref=f7e104]: ٤
                        - generic [ref=f7e105]: ٥
                        - generic [ref=f7e106]: ٦
                        - generic [ref=f7e107]: ٧
                        - generic [ref=f7e108]: ٨
                        - generic [ref=f7e109]: ٩
                      - generic [ref=f7e111]:
                        - generic [ref=f7e112]: ٠
                        - generic [ref=f7e113]: ١
                        - generic [ref=f7e114]: ٢
                        - generic [ref=f7e115]: ٣
                        - generic [ref=f7e116]: ٤
                        - generic [ref=f7e117]: ٥
                        - generic [ref=f7e118]: ٦
                        - generic [ref=f7e119]: ٧
                        - generic [ref=f7e120]: ٨
                        - generic [ref=f7e121]: ٩
                      - generic [ref=f7e123]:
                        - generic [ref=f7e124]: ٠
                        - generic [ref=f7e125]: ١
                        - generic [ref=f7e126]: ٢
                        - generic [ref=f7e127]: ٣
                        - generic [ref=f7e128]: ٤
                        - generic [ref=f7e129]: ٥
                        - generic [ref=f7e130]: ٦
                        - generic [ref=f7e131]: ٧
                        - generic [ref=f7e132]: ٨
                        - generic [ref=f7e133]: ٩
                  - generic [ref=f7e134]: هذا الأسبوع
                - article [ref=f7e136]:
                  - generic [ref=f7e137]: متوسط الطلب
                  - generic [ref=f7e142]:
                    - generic [ref=f7e143]: ‏٤٥٫٢٧ US$
                    - generic [aria-hidden] [ref=f7e144]:
                      - generic [ref=f7e146]:
                        - generic [ref=f7e148]:
                          - generic [ref=f7e149]: ٠
                          - generic [ref=f7e150]: ١
                          - generic [ref=f7e151]: ٢
                          - generic [ref=f7e152]: ٣
                          - generic [ref=f7e153]: ٤
                          - generic [ref=f7e154]: ٥
                          - generic [ref=f7e155]: ٦
                          - generic [ref=f7e156]: ٧
                          - generic [ref=f7e157]: ٨
                          - generic [ref=f7e158]: ٩
                        - generic [ref=f7e160]:
                          - generic [ref=f7e161]: ٠
                          - generic [ref=f7e162]: ١
                          - generic [ref=f7e163]: ٢
                          - generic [ref=f7e164]: ٣
                          - generic [ref=f7e165]: ٤
                          - generic [ref=f7e166]: ٥
                          - generic [ref=f7e167]: ٦
                          - generic [ref=f7e168]: ٧
                          - generic [ref=f7e169]: ٨
                          - generic [ref=f7e170]: ٩
                        - generic [ref=f7e171]: ٫
                        - generic [ref=f7e173]:
                          - generic [ref=f7e174]: ٠
                          - generic [ref=f7e175]: ١
                          - generic [ref=f7e176]: ٢
                          - generic [ref=f7e177]: ٣
                          - generic [ref=f7e178]: ٤
                          - generic [ref=f7e179]: ٥
                          - generic [ref=f7e180]: ٦
                          - generic [ref=f7e181]: ٧
                          - generic [ref=f7e182]: ٨
                          - generic [ref=f7e183]: ٩
                        - generic [ref=f7e185]:
                          - generic [ref=f7e186]: ٠
                          - generic [ref=f7e187]: ١
                          - generic [ref=f7e188]: ٢
                          - generic [ref=f7e189]: ٣
                          - generic [ref=f7e190]: ٤
                          - generic [ref=f7e191]: ٥
                          - generic [ref=f7e192]: ٦
                          - generic [ref=f7e193]: ٧
                          - generic [ref=f7e194]: ٨
                          - generic [ref=f7e195]: ٩
                      - text: US$
                  - generic [ref=f7e196]: هذا الأسبوع
                - article [ref=f7e198]:
                  - generic [ref=f7e199]: هامش الربح
                  - generic [ref=f7e204]:
                    - generic [ref=f7e205]: ٣١٪؜
                    - generic [aria-hidden] [ref=f7e206]:
                      - generic [ref=f7e208]:
                        - generic [ref=f7e210]:
                          - generic [ref=f7e211]: ٠
                          - generic [ref=f7e212]: ١
                          - generic [ref=f7e213]: ٢
                          - generic [ref=f7e214]: ٣
                          - generic [ref=f7e215]: ٤
                          - generic [ref=f7e216]: ٥
                          - generic [ref=f7e217]: ٦
                          - generic [ref=f7e218]: ٧
                          - generic [ref=f7e219]: ٨
                          - generic [ref=f7e220]: ٩
                        - generic [ref=f7e222]:
                          - generic [ref=f7e223]: ٠
                          - generic [ref=f7e224]: ١
                          - generic [ref=f7e225]: ٢
                          - generic [ref=f7e226]: ٣
                          - generic [ref=f7e227]: ٤
                          - generic [ref=f7e228]: ٥
                          - generic [ref=f7e229]: ٦
                          - generic [ref=f7e230]: ٧
                          - generic [ref=f7e231]: ٨
                          - generic [ref=f7e232]: ٩
                      - text: ٪؜
                  - generic [ref=f7e233]: هذا الأسبوع
                - article [ref=f7e235]:
                  - generic [ref=f7e236]: المهام المنجزة
                  - generic [ref=f7e241]:
                    - generic [ref=f7e242]: ١٨٦
                    - generic [ref=f7e245]:
                      - generic [ref=f7e247]:
                        - generic [ref=f7e248]: ٠
                        - generic [ref=f7e249]: ١
                        - generic [ref=f7e250]: ٢
                        - generic [ref=f7e251]: ٣
                        - generic [ref=f7e252]: ٤
                        - generic [ref=f7e253]: ٥
                        - generic [ref=f7e254]: ٦
                        - generic [ref=f7e255]: ٧
                        - generic [ref=f7e256]: ٨
                        - generic [ref=f7e257]: ٩
                      - generic [ref=f7e259]:
                        - generic [ref=f7e260]: ٠
                        - generic [ref=f7e261]: ١
                        - generic [ref=f7e262]: ٢
                        - generic [ref=f7e263]: ٣
                        - generic [ref=f7e264]: ٤
                        - generic [ref=f7e265]: ٥
                        - generic [ref=f7e266]: ٦
                        - generic [ref=f7e267]: ٧
                        - generic [ref=f7e268]: ٨
                        - generic [ref=f7e269]: ٩
                      - generic [ref=f7e271]:
                        - generic [ref=f7e272]: ٠
                        - generic [ref=f7e273]: ١
                        - generic [ref=f7e274]: ٢
                        - generic [ref=f7e275]: ٣
                        - generic [ref=f7e276]: ٤
                        - generic [ref=f7e277]: ٥
                        - generic [ref=f7e278]: ٦
                        - generic [ref=f7e279]: ٧
                        - generic [ref=f7e280]: ٨
                        - generic [ref=f7e281]: ٩
                  - generic [ref=f7e282]: هذا الأسبوع
                - article [ref=f7e284]:
                  - generic [ref=f7e285]: الوقت الموفر
                  - generic [ref=f7e290]:
                    - generic [ref=f7e291]: ٣٤ س
                    - generic [aria-hidden] [ref=f7e292]:
                      - generic [ref=f7e294]:
                        - generic [ref=f7e296]:
                          - generic [ref=f7e297]: ٠
                          - generic [ref=f7e298]: ١
                          - generic [ref=f7e299]: ٢
                          - generic [ref=f7e300]: ٣
                          - generic [ref=f7e301]: ٤
                          - generic [ref=f7e302]: ٥
                          - generic [ref=f7e303]: ٦
                          - generic [ref=f7e304]: ٧
                          - generic [ref=f7e305]: ٨
                          - generic [ref=f7e306]: ٩
                        - generic [ref=f7e308]:
                          - generic [ref=f7e309]: ٠
                          - generic [ref=f7e310]: ١
                          - generic [ref=f7e311]: ٢
                          - generic [ref=f7e312]: ٣
                          - generic [ref=f7e313]: ٤
                          - generic [ref=f7e314]: ٥
                          - generic [ref=f7e315]: ٦
                          - generic [ref=f7e316]: ٧
                          - generic [ref=f7e317]: ٨
                          - generic [ref=f7e318]: ٩
                      - text: س
                  - generic [ref=f7e319]: هذا الأسبوع
              - generic [ref=f7e321]:
                - generic [ref=f7e322]:
                  - generic [ref=f7e324]:
                    - heading "الإيرادات في آخر أسبوعين" [level=2] [ref=f7e326]
                    - paragraph [ref=f7e327]: الإيرادات اليومية
                  - generic [ref=f7e329]:
                    - paragraph [ref=f7e330]: "الإيرادات في آخر أسبوعين: ١٤: ‏٩٨٠ US$, ١٥: ‏١٬٠٤٠ US$, ١٦: ‏١٬٠٢٠ US$, ١٧: ‏١٬١١٠ US$, ١٨: ‏١٬٠٦٠ US$, ١٩: ‏١٬١٥٠ US$, ٢٠: ‏١٬١٦٠ US$, ٢١: ‏١٬٠١٠ US$, ٢٢: ‏١٬١٢٠ US$, ٢٣: ‏١٬٠٩٠ US$, ٢٤: ‏١٬٢٥٠ US$, ٢٥: ‏١٬١٨٠ US$, ٢٦: ‏١٬٣٣٠ US$, ٢٧: ‏١٬٤٤٠ US$"
                    - generic [ref=f7e331]:
                      - generic [aria-hidden] [ref=f7e332]:
                        - generic [ref=f7e333]: ‏١٬٥٠٠ US$
                        - generic [ref=f7e334]: ‏٧٥٠ US$
                        - generic [ref=f7e335]: ‏٠ US$
                      - region "الإيرادات في آخر أسبوعين" [ref=f7e336]:
                        - generic [ref=f7e337]:
                          - generic [ref=f7e342]:
                            - 'button "١٤: ‏٩٨٠ US$" [ref=f7e343] [cursor=pointer]'
                            - 'button "١٥: ‏١٬٠٤٠ US$" [ref=f7e346] [cursor=pointer]'
                            - 'button "١٦: ‏١٬٠٢٠ US$" [ref=f7e349] [cursor=pointer]'
                            - 'button "١٧: ‏١٬١١٠ US$" [ref=f7e352] [cursor=pointer]'
                            - 'button "١٨: ‏١٬٠٦٠ US$" [ref=f7e355] [cursor=pointer]'
                            - 'button "١٩: ‏١٬١٥٠ US$" [ref=f7e358] [cursor=pointer]'
                            - 'button "٢٠: ‏١٬١٦٠ US$" [ref=f7e361] [cursor=pointer]'
                            - 'button "٢١: ‏١٬٠١٠ US$" [ref=f7e364] [cursor=pointer]'
                            - 'button "٢٢: ‏١٬١٢٠ US$" [ref=f7e367] [cursor=pointer]'
                            - 'button "٢٣: ‏١٬٠٩٠ US$" [ref=f7e370] [cursor=pointer]'
                            - 'button "٢٤: ‏١٬٢٥٠ US$" [ref=f7e373] [cursor=pointer]'
                            - 'button "٢٥: ‏١٬١٨٠ US$" [ref=f7e376] [cursor=pointer]'
                            - 'button "٢٦: ‏١٬٣٣٠ US$" [ref=f7e379] [cursor=pointer]'
                            - 'button "٢٧: ‏١٬٤٤٠ US$" [ref=f7e382] [cursor=pointer]'
                          - generic [aria-hidden] [ref=f7e385]:
                            - generic [ref=f7e386]: ١٤
                            - generic [ref=f7e388]: ١٥
                            - generic [ref=f7e390]: ١٦
                            - generic [ref=f7e392]: ١٧
                            - generic [ref=f7e394]: ١٨
                            - generic [ref=f7e396]: ١٩
                            - generic [ref=f7e398]: ٢٠
                            - generic [ref=f7e400]: ٢١
                            - generic [ref=f7e402]: ٢٢
                            - generic [ref=f7e404]: ٢٣
                            - generic [ref=f7e406]: ٢٤
                            - generic [ref=f7e408]: ٢٥
                            - generic [ref=f7e410]: ٢٦
                            - generic [ref=f7e412]: ٢٧
                - generic [ref=f7e414]:
                  - generic [ref=f7e416]:
                    - heading "عمل الفريق" [level=2] [ref=f7e418]
                    - paragraph [ref=f7e419]: المهام المنجزة هذا الأسبوع
                  - list [ref=f7e422]:
                    - listitem [ref=f7e423]:
                      - generic [ref=f7e424]:
                        - generic [ref=f7e425]: الطلبات
                        - generic [ref=f7e426]: ٥٨
                      - 'button "الطلبات: ٥٨" [ref=f7e427] [cursor=pointer]'
                    - listitem [ref=f7e429]:
                      - generic [ref=f7e430]:
                        - generic [ref=f7e431]: الدعم
                        - generic [ref=f7e432]: ٤٧
                      - 'button "الدعم: ٤٧" [ref=f7e433] [cursor=pointer]'
                    - listitem [ref=f7e435]:
                      - generic [ref=f7e436]:
                        - generic [ref=f7e437]: التسويق
                        - generic [ref=f7e438]: ٣٢
                      - 'button "التسويق: ٣٢" [ref=f7e439] [cursor=pointer]'
                    - listitem [ref=f7e441]:
                      - generic [ref=f7e442]:
                        - generic [ref=f7e443]: المالية
                        - generic [ref=f7e444]: ٢٦
                      - 'button "المالية: ٢٦" [ref=f7e445] [cursor=pointer]'
                    - listitem [ref=f7e447]:
                      - generic [ref=f7e448]:
                        - generic [ref=f7e449]: المخزون
                        - generic [ref=f7e450]: ٢٣
                      - 'button "المخزون: ٢٣" [ref=f7e451] [cursor=pointer]'
              - generic [ref=f7e453]:
                - heading "آخر الأنشطة" [level=2] [ref=f7e457]
                - generic "آخر الأنشطة" [ref=f7e459]:
                  - table [ref=f7e460]:
                    - caption [ref=f7e461]: آخر الأنشطة
                    - rowgroup [ref=f7e462]:
                      - row [ref=f7e463]:
                        - columnheader "المهمة" [ref=f7e464]
                        - columnheader "الفريق" [ref=f7e465]
                        - columnheader "الحالة" [ref=f7e466]
                    - rowgroup [ref=f7e467]:
                      - row [ref=f7e468]:
                        - cell "تحديث روابط التتبع" [ref=f7e469]
                        - cell "الطلبات" [ref=f7e470]
                        - cell "تم" [ref=f7e471]
                      - row [ref=f7e473]:
                        - cell "مراجعة طلبات الاسترداد" [ref=f7e474]
                        - cell "الدعم" [ref=f7e475]
                        - cell "تم" [ref=f7e476]
                      - row [ref=f7e478]:
                        - cell "إعداد طلب تزويد المخزون" [ref=f7e479]
                        - cell "المخزون" [ref=f7e480]
                        - cell "تم" [ref=f7e481]
            - link "اسأل بيترا" [ref=f7e484] [cursor=pointer]:
              - /url: /templates/chat?locale=ar&theme=dark&dir=rtl
    - region [ref=f6e134]:
      - generic [ref=f6e135]:
        - heading "متى تستخدمه" [level=2] [ref=f6e136]
        - paragraph [ref=f6e137]: الحالات التي صُمّم لها قالب لوحة المؤشرات، ومتى يناسب قالب آخر.
      - generic [ref=f6e138]:
        - article [ref=f6e139]:
          - heading "استخدمه عندما" [level=3] [ref=f6e140]
          - list [ref=f6e141]:
            - listitem [ref=f6e142]:
              - generic [ref=f6e146]: لتلخيص أداء المتجر بنظرة سريعة عبر المؤشرات الرئيسية ومخطط الاتجاه وتوزيع المهام.
            - listitem [ref=f6e147]:
              - generic [ref=f6e151]: لربط المؤشرات العامة بجدول مختصر لأحدث الأنشطة.
        - article [ref=f6e152]:
          - heading "متى لا تستخدمه" [level=3] [ref=f6e153]
          - list [ref=f6e154]:
            - listitem [ref=f6e155]:
              - generic [ref=f6e159]: للبحث والتصفية ومعاينة تفاصيل كل سجل، استخدم القائمة والتفاصيل بدلًا منها.
            - listitem [ref=f6e160]:
              - generic [ref=f6e164]: للتعاون الحي مع الفريق ومتابعة المهام الجارية، استخدم لوحة الفريق بدلًا منها.
    - region [ref=f6e165]:
      - generic [ref=f6e166]:
        - heading "المكوّنات المستخدمة" [level=2] [ref=f6e167]
        - paragraph [ref=f6e168]: كل جزء في Dashboard.tsx مبني من @tensquads/ui/react دون مكتبات واجهة خارجية.
      - table [ref=f6e170]:
        - rowgroup [ref=f6e171]:
          - row [ref=f6e172]:
            - columnheader "المكوّن" [ref=f6e173]
            - columnheader "الدور في القالب" [ref=f6e174]
        - rowgroup [ref=f6e175]:
          - row [ref=f6e176]:
            - cell [ref=f6e177]:
              - link "PageHeader" [ref=f6e178] [cursor=pointer]:
                - /url: /components/PageHeader?locale=ar&dir=rtl&theme=dark
            - cell "عنوان النظرة العامة والوصف وشارة البيانات التجريبية." [ref=f6e179]
          - row [ref=f6e180]:
            - cell [ref=f6e181]:
              - link "Badge" [ref=f6e182] [cursor=pointer]:
                - /url: /components/Badge?locale=ar&dir=rtl&theme=dark
            - cell "توضّح أن الأرقام المعروضة تجريبية في الترويسة." [ref=f6e183]
          - row [ref=f6e184]:
            - cell [ref=f6e185]:
              - link "StatTile" [ref=f6e186] [cursor=pointer]:
                - /url: /components/StatTile?locale=ar&dir=rtl&theme=dark
            - cell "ست بطاقات مؤشرات رئيسية مع نسب التغيير وخطوط الاتجاه." [ref=f6e187]
          - row [ref=f6e188]:
            - cell [ref=f6e189]:
              - link "Card" [ref=f6e190] [cursor=pointer]:
                - /url: /components/Card?locale=ar&dir=rtl&theme=dark
            - cell "تؤطّر مخطط الإيرادات وتوزيع العمل وجدول الأنشطة الأخيرة." [ref=f6e191]
          - row [ref=f6e192]:
            - cell [ref=f6e193]:
              - link "BarChart" [ref=f6e194] [cursor=pointer]:
                - /url: /components/BarChart?locale=ar&dir=rtl&theme=dark
            - cell "اتجاه الإيرادات اليومية لآخر ١٤ يومًا." [ref=f6e195]
          - row [ref=f6e196]:
            - cell [ref=f6e197]:
              - link "Bars" [ref=f6e198] [cursor=pointer]:
                - /url: /components/Bars?locale=ar&dir=rtl&theme=dark
            - cell "أشرطة أفقية مرتّبة للمهام المنجزة حسب كل فريق." [ref=f6e199]
          - row [ref=f6e200]:
            - cell [ref=f6e201]:
              - link "DataTable" [ref=f6e202] [cursor=pointer]:
                - /url: /components/DataTable?locale=ar&dir=rtl&theme=dark
            - cell "جدول أحدث أنشطة الفريق مع خلايا الحالة." [ref=f6e203]
          - row [ref=f6e204]:
            - cell [ref=f6e205]:
              - link "EmptyState" [ref=f6e206] [cursor=pointer]:
                - /url: /components/EmptyState?locale=ar&dir=rtl&theme=dark
            - cell "حالة فارغة هادئة عند عدم وجود مهام حديثة." [ref=f6e207]
    - region [ref=f6e208]:
      - generic [ref=f6e209]:
        - heading "الشيفرة" [level=2] [ref=f6e210]
        - generic [ref=f6e211]:
          - paragraph [ref=f6e212]:
            - text: Copy
            - code [ref=f6e213]: templates/dashboard/
            - text: into your app. For a complete workspace page inside
            - code [ref=f6e214]: AppShell
            - text: ", also copy"
            - code [ref=f6e215]: templates/app-shell/
            - text: as a sibling folder. Import the CSS files after the library styles following the
            - link "consumer stylesheet setup" [ref=f6e216] [cursor=pointer]:
              - /url: https://github.com/moeghashim/tensquads-ui/blob/main/README.md#styles-locale-and-theme
            - text: ":"
          - code [ref=f6e218]: "@import \"../app-shell/app-shell.css\"; @import \"./dashboard.css\";"
          - paragraph [ref=f6e219]:
            - text: Omit
            - code [ref=f6e220]: ../app-shell/app-shell.css
            - text: if you mount
            - code [ref=f6e221]: Dashboard
            - text: inside your own shell.
      - generic [ref=f6e222]:
        - generic [ref=f6e223]:
          - generic [ref=f6e224]:
            - button "Dashboard.tsx" [pressed] [ref=f6e225] [cursor=pointer]
            - button "dashboard.css" [ref=f6e226] [cursor=pointer]
          - button "نسخ" [ref=f6e227] [cursor=pointer]
          - status [ref=f6e236]
        - code [ref=f6e239]: "import { Badge, BarChart, Bars, Card, DataTable, EmptyState, PageHeader, StatTile, StatusCell, } from \"@tensquads/ui/react\"; import type { Locale } from \"@tensquads/ui/schemas\"; const defaults = { en: { title: \"Store overview\", subtitle: \"Revenue, orders and work across your squad.\", demo: \"Sample data\", metrics: [\"Revenue\", \"Orders\", \"Average order\", \"Profit margin\", \"Tasks done\", \"Hours saved\"], week: \"This week\", comparison: \"vs last week\", trend: \"Revenue, last 14 days\", daily: \"Daily revenue\", queue: \"Work by squad\", queueWindow: \"Tasks completed this week\", squads: [\"Orders\", \"Support\", \"Marketing\", \"Finance\", \"Inventory\"], activity: \"Recent activity\", columns: [\"Task\", \"Squad\", \"Status\"], completed: \"Done\", tasks: [\"Update tracking links\", \"Review refund requests\", \"Draft a stock reorder\"], empty: \"No activity yet\", emptyDetail: \"Completed squad tasks appear here.\", }, ar: { title: \"نظرة عامة على المتجر\", subtitle: \"الإيرادات والطلبات وأعمال فريقك.\", demo: \"بيانات تجريبية\", metrics: [\"الإيرادات\", \"الطلبات\", \"متوسط الطلب\", \"هامش الربح\", \"المهام المنجزة\", \"الوقت الموفر\"], week: \"هذا الأسبوع\", comparison: \"مقارنة بالأسبوع الماضي\", trend: \"الإيرادات في آخر أسبوعين\", daily: \"الإيرادات اليومية\", queue: \"عمل الفريق\", queueWindow: \"المهام المنجزة هذا الأسبوع\", squads: [\"الطلبات\", \"الدعم\", \"التسويق\", \"المالية\", \"المخزون\"], activity: \"آخر الأنشطة\", columns: [\"المهمة\", \"الفريق\", \"الحالة\"], completed: \"تم\", tasks: [\"تحديث روابط التتبع\", \"مراجعة طلبات الاسترداد\", \"إعداد طلب تزويد المخزون\"], empty: \"لا توجد أنشطة بعد\", emptyDetail: \"تظهر هنا المهام التي أنجزها فريقك.\", }, }; type Task = { id: string; title: string; squad: string }; export type DashboardProps = { locale?: Locale; copy?: typeof defaults.en; tasks?: Task[] }; export function Dashboard({ locale = \"en\", copy = defaults[locale], tasks }: DashboardProps) { const numberLocale = locale === \"ar\" ? \"ar-EG-u-nu-arab\" : \"en-US\"; const number = new Intl.NumberFormat(numberLocale); const money = new Intl.NumberFormat(numberLocale, { style: \"currency\", currency: \"USD\", maximumFractionDigits: 0 }); const cents = new Intl.NumberFormat(numberLocale, { style: \"currency\", currency: \"USD\" }); const percent = new Intl.NumberFormat(numberLocale, { style: \"percent\" }); const delta = new Intl.NumberFormat(numberLocale, { style: \"percent\", signDisplay: \"always\" }); const day = new Intl.DateTimeFormat(numberLocale, { day: \"numeric\", timeZone: \"UTC\" }); const revenues = [980, 1040, 1020, 1110, 1060, 1150, 1160, 1010, 1120, 1090, 1250, 1180, 1330, 1440]; const metrics = [ { id: \"revenue\", value: money.format(8420), delta: { text: `${delta.format(0.12)} ${copy.comparison}`, tone: \"positive\" as const }, series: revenues.slice(-7), }, { id: \"orders\", value: number.format(186) }, { id: \"average\", value: cents.format(45.27) }, { id: \"margin\", value: percent.format(0.31) }, { id: \"tasks\", value: number.format(186) }, { id: \"hours\", value: new Intl.NumberFormat(numberLocale, { style: \"unit\", unit: \"hour\" }).format(34) }, ]; const records = tasks ?? copy.tasks.map((title, index) => ({ id: `task-${1042 - index}`, title, squad: copy.squads[[0, 1, 4][index] ?? 0] ?? \"\", })); return ( <section className=\"template-dashboard\"> <PageHeader title={copy.title} subtitle={copy.subtitle} meta={<Badge>{copy.demo}</Badge>} /> <div className=\"ts-stat-grid\"> {metrics.map(({ id, ...metric }, index) => ( <StatTile key={id} label={copy.metrics[index] ?? \"\"} foot={copy.week} {...metric} /> ))} </div> <div className=\"template-dashboard__grid\"> <Card title={copy.trend} subtitle={copy.daily}> <BarChart label={copy.trend} locale={locale} points={revenues.map((value, index) => ({ label: day.format(Date.UTC(2026, 9, 14 + index)), value }))} highlight={[7, 13]} formatValue={money.format} /> </Card> <Card title={copy.queue} subtitle={copy.queueWindow}> <Bars rows={[58, 47, 32, 26, 23].map((value, index) => ({ label: copy.squads[index] ?? \"\", value, display: number.format(value), }))} /> </Card> </div> <Card title={copy.activity} flush={records.length > 0}> {records.length > 0 ? ( <DataTable caption={copy.activity} columns={[\"task\", \"squad\", \"status\"].map((key, index) => ({ key, label: copy.columns[index] ?? \"\" }))} rows={records.map(({ id, title, squad }) => ({ id, cells: { task: title, squad, status: <StatusCell tone=\"success\" label={copy.completed} /> }, }))} /> ) : ( <EmptyState title={copy.empty} description={copy.emptyDetail} /> )} </Card> </section> ); }"
    - region [ref=f6e240]:
      - generic [ref=f6e241]:
        - heading "التخطيط والاستجابة" [level=2] [ref=f6e242]
        - generic [ref=f6e243]:
          - paragraph [ref=f6e244]:
            - text: "- Metrics use"
            - code [ref=f6e245]: .ts-stat-grid
            - text: from
            - code [ref=f6e246]: packages/ui/src/styles/stat-tile.css
            - text: ". The viewport sets the column limit: six by default, three at"
            - code [ref=f6e247]: <= 73.75rem
            - text: (
            - code [ref=f6e248]: 1180px
            - text: at a 16px root), two at
            - code [ref=f6e249]: <= 47.5rem
            - text: (
            - code [ref=f6e250]: 760px
            - text: ), and one at
            - code [ref=f6e251]: <= 21.1875rem
            - text: (
            - code [ref=f6e252]: 339px
            - text: ). These are viewport media queries, not container queries. The
            - code [ref=f6e253]: auto-fit
            - text: grid can use fewer columns in a narrow container, with an
            - code [ref=f6e254]: 8rem
            - text: minimum tile width capped at
            - code [ref=f6e255]: 100%
            - text: of the available width and a
            - code [ref=f6e256]: "--ts-space-4"
            - text: gap.
          - paragraph [ref=f6e257]:
            - text: The exact grid rules from
            - code [ref=f6e258]: packages/ui/src/styles/stat-tile.css:46–50
            - text: "are:"
          - code [ref=f6e260]: ".ts-stat-grid { --ts-stat-grid-columns: 6; display: grid; align-items: stretch; grid-template-columns: repeat(auto-fit, minmax(min(100%, max(8rem, (100% - var(--ts-stat-grid-columns) * var(--ts-space-4)) / var(--ts-stat-grid-columns))), 1fr)); gap: var(--ts-space-4); } .ts-stat-grid > .ts-stat-tile { grid-row: span 3; grid-template-rows: subgrid; row-gap: var(--ts-space-2); } @media (max-width: 73.75rem) { .ts-stat-grid { --ts-stat-grid-columns: 3; } } @media (max-width: 47.5rem) { .ts-stat-grid { --ts-stat-grid-columns: 2; } } @media (max-width: 21.1875rem) { .ts-stat-grid { --ts-stat-grid-columns: 1; } }"
          - paragraph [ref=f6e261]:
            - text: "- Above"
            - code [ref=f6e262]: 60rem
            - text: (
            - code [ref=f6e263]: 960px
            - text: ),
            - code [ref=f6e264]: templates/dashboard/dashboard.css
            - text: places the chart and breakdown in
            - code [ref=f6e265]: minmax(0, 3fr) minmax(0, 2fr)
            - text: columns with a
            - code [ref=f6e266]: "--ts-space-4"
            - text: gap. The recent activity card spans the template width below them. - At viewport widths
            - code [ref=f6e267]: <= 60rem
            - text: (
            - code [ref=f6e268]: 960px
            - text: ),
            - code [ref=f6e269]: templates/dashboard/dashboard.css
            - text: stacks only that chart-and-breakdown row into
            - code [ref=f6e270]: minmax(0, 1fr)
            - text: . Metrics retain the separate
            - code [ref=f6e271]: .ts-stat-grid
            - text: rules above; they do not become a single column at this breakpoint.
    - region [ref=f6e272]:
      - generic [ref=f6e273]:
        - heading "الحركة" [level=2] [ref=f6e274]
        - paragraph [ref=f6e276]:
          - code [ref=f6e277]: BarChart
          - text: and
          - code [ref=f6e278]: Bars
          - text: use the reveal-once recipe (
          - code [ref=f6e279]: "--ts-duration-enter"
          - text: ", 240 ms) when entering view. Under"
          - code [ref=f6e280]: "prefers-reduced-motion: reduce"
          - text: ", charts render at their final values immediately."
  - contentinfo [ref=f6e281]:
    - generic [ref=f6e282]:
      - generic [ref=f6e283]: tensquads · نظام التصميم
      - navigation "موارد المشروع" [ref=f6e284]:
        - link "GitHub" [ref=f6e285] [cursor=pointer]:
          - /url: https://github.com/moeghashim/tensquads-ui
        - link "البدء" [ref=f6e286] [cursor=pointer]:
          - /url: /get-started?locale=ar&dir=rtl&theme=dark
        - link "llms.txt" [ref=f6e287] [cursor=pointer]:
          - /url: /llms.txt
        - link "شكر وتقدير" [ref=f6e288] [cursor=pointer]:
          - /url: /?locale=ar&dir=rtl&theme=dark#credits
        - link "عرض بصيغة Markdown" [ref=f6e289] [cursor=pointer]:
          - /url: /templates/dashboard.md?locale=ar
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
  30 |    const violations = (await new AxeBuilder({page}).analyze()).violations;
  31 |    writeFileSync(`${evidence}/${name}-${locale}-${theme}-axe.json`, JSON.stringify(violations,null,2));
> 32 |    expect.soft(violations).toEqual([]);
     |                            ^ Error: expect(received).toEqual(expected) // deep equality
  33 |    if (locale === 'en' && theme === 'light') await page.screenshot({path:`${evidence}/${name}-desktop.png`,fullPage:true,animations:'disabled'});
  34 |    await expectNoHorizontalScroll(page);
  35 |    if (name === 'onboarding') {
  36 |     await page.screenshot({path:`${evidence}/onboarding-${locale}-${theme}-mobile.png`,fullPage:true,animations:'disabled'});
  37 |    }
  38 |    records.push({route:`/templates/${name}`,locale,theme,desktop:1440,mobile:390,readmeSections:sections.map(s=>s[0]),markdownStatus:response.status(),horizontalOverflow:false,axeViolations:violations.length});
  39 |    if(name === 'onboarding' && locale === 'en' && theme === 'light') writeFileSync(`${evidence}/onboarding-live.md`,twin);
  40 |   }
  41 |   if (name === 'onboarding') {
  42 |    await page.setViewportSize({width:1440,height:900});
  43 |    await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},'/templates/onboarding');
  44 |    await page.locator('.stage-bar').getByRole('radio',{name:'Code',exact:true}).click();
  45 |    await page.locator('.stage-box').getByRole('button',{name:'assets/cafe-cortado-320.webp',exact:true}).click();
  46 |    await expect(page.locator('.stage-box').getByRole('link',{name:'Image: assets/cafe-cortado-320.webp',exact:true})).toBeVisible();
  47 |    await page.screenshot({path:`${evidence}/onboarding-code-asset.png`,fullPage:true,animations:'disabled'});
  48 |   }
  49 |   writeFileSync(`${evidence}/${name}-live-contract.json`,JSON.stringify(records,null,2));
  50 |  });
  51 | }
  52 | 
```