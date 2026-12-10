# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase-workflow-validation.spec.ts >> live reserved-name editing, targets and commands in ar
- Location: e2e/phase-workflow-validation.spec.ts:6:2

# Error details

```
Test timeout of 30000ms exceeded.
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - link "انتقل إلى المحتوى" [ref=e3] [cursor=pointer]:
    - /url: "#main"
  - banner [ref=e4]:
    - generic [ref=e5]:
      - generic [ref=e6]:
        - button "القائمة" [ref=e7] [cursor=pointer]
        - link "نظام التصميم" [ref=e12] [cursor=pointer]:
          - /url: /?locale=ar&dir=rtl&theme=light
      - generic [ref=e14]:
        - button "بحث ⌘K" [ref=e15] [cursor=pointer]:
          - generic [ref=e17]:
            - generic [ref=e21]: بحث
            - generic [ref=e22]: ⌘K
        - button "English" [ref=e23] [cursor=pointer]
        - radiogroup "السمة" [ref=e26]:
          - radio "فاتحة" [checked] [ref=e27] [cursor=pointer]
          - radio [checked] [aria-hidden]
          - radio "داكنة" [ref=e30] [cursor=pointer]
          - radio [aria-hidden]
          - radio "النظام" [ref=e33] [cursor=pointer]
          - radio [aria-hidden]
  - main [ref=e36]:
    - region "فرز طلبات الدعم" [ref=e37]:
      - generic [ref=e38]:
        - navigation "مسار التنقّل" [ref=e39]:
          - link "العُقَد" [ref=e40] [cursor=pointer]:
            - /url: /workflows?locale=ar&dir=rtl&theme=light
          - generic [aria-hidden] [ref=e41]: /
          - heading "فرز طلبات الدعم" [level=1] [ref=e42]
        - generic [ref=e43]: قيد التشغيل
      - button "إجراءات مسار العمل" [ref=e46]
    - generic [ref=e51]:
      - region "خطوات سير العمل" [ref=e52]:
        - button "البداية" [ref=e54] [cursor=pointer]:
          - strong [ref=e62]: البداية
        - button "تصنيف الطلب منطق · تصنيف" [ref=e65] [cursor=pointer]:
          - generic [ref=e72]:
            - strong [ref=e73]: تصنيف الطلب
            - generic [aria-hidden] [ref=e74]: منطق · تصنيف
        - button "وكيل الاسترداد وكيل · بيزا" [ref=e77] [cursor=pointer]:
          - generic [ref=e80]:
            - generic [ref=e83]:
              - img "بيزا، قيد العمل"
            - generic [ref=e84]:
              - strong [ref=e85]: وكيل الاسترداد
              - generic [aria-hidden] [ref=e86]: وكيل · بيزا
        - button "إجابة من الأسئلة الشائعة وكيل · دلفي" [ref=e89] [cursor=pointer]:
          - generic [ref=e92]:
            - generic [ref=e95]:
              - img "دلفي، قيد العمل"
            - generic [ref=e96]:
              - strong [ref=e97]: إجابة من الأسئلة الشائعة
              - generic [aria-hidden] [ref=e98]: وكيل · دلفي
        - button "طلب قرار بشري منطق · موافقة المستخدم بانتظارك" [ref=e101] [cursor=pointer]:
          - generic [ref=e103]:
            - generic [ref=e108]:
              - strong [ref=e109]: طلب قرار بشري
              - generic [aria-hidden] [ref=e110]: منطق · موافقة المستخدم
            - generic [aria-hidden] [ref=e111]: بانتظارك
        - button "النهاية (٢)" [ref=e114] [cursor=pointer]:
          - strong [ref=e122]: النهاية
        - button "النهاية (٣)" [ref=e125] [cursor=pointer]:
          - strong [ref=e133]: النهاية
        - button "النهاية (١)" [pressed] [ref=e136] [cursor=pointer]:
          - strong [ref=e144]: النهاية (١)
      - generic [ref=e145]:
        - button "إضافة خطوة" [ref=e146] [cursor=pointer]
        - button "لوحة الخصائص" [expanded] [ref=e149] [cursor=pointer]
      - complementary [ref=e153]:
        - generic [ref=e154]:
          - heading "كيفية بناء مسار عمل" [level=2] [ref=e155]
          - button "إخفاء الدليل" [ref=e156] [cursor=pointer]
        - list [ref=e161]:
          - listitem [ref=e162]:
            - generic [ref=e163]:
              - strong [ref=e164]: تحديد
              - generic [ref=e165]: ضغطة
            - paragraph [ref=e166]: يمكن الضغط على خطوة في القائمة لتحديدها
          - listitem [ref=e167]:
            - generic [ref=e168]:
              - strong [ref=e169]: فتح
              - generic [ref=e170]: لوحة الخصائص
            - paragraph [ref=e171]: يمكن فتح لوحة الخصائص لتعديل الإعدادات والروابط أو الحذف
          - listitem [ref=e172]:
            - generic [ref=e173]:
              - strong [ref=e174]: الانتقال
              - generic [ref=e175]: بحث
            - paragraph [ref=e176]: يمكن استخدام بحث للانتقال إلى أي خطوة في المسار
          - listitem [ref=e177]:
            - generic [ref=e178]:
              - strong [ref=e179]: إضافة
              - generic [ref=e180]: A
            - paragraph [ref=e181]: يمكن استخدام إضافة خطوة أو أوامر الإضافة في بحث
      - region [ref=e182]:
        - generic [ref=e184]:
          - heading "النهاية (١)" [level=2] [ref=e185]
          - paragraph [ref=e186]: النهاية · محدّدة
        - generic [ref=e187]:
          - generic [ref=e188]:
            - generic [ref=e189]: العنوان
            - textbox "العنوان" [active] [ref=e190]: النهاية (١)
          - generic [ref=e191]:
            - generic [ref=e192]: التعليمات
            - textbox "التعليمات" [ref=e194]
        - generic [ref=e195]:
          - region "الروابط" [ref=e196]:
            - heading "الروابط" [level=3] [ref=e197]
          - generic [ref=e198]:
            - button "نسخ الخطوة ⌘D" [ref=e199] [cursor=pointer]:
              - generic [ref=e201]:
                - text: نسخ الخطوة
                - generic [ref=e202]: ⌘D
            - button "حذف الخطوة ⌫" [ref=e203] [cursor=pointer]:
              - generic [ref=e205]:
                - text: حذف الخطوة
                - generic [ref=e206]: ⌫
```