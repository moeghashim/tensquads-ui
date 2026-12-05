import { writeFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { openPreview } from './helpers/preview';
const evidence = '~/.no-mistakes/evidence/01M93CVV0SJ8PFADJW391Z5WXW';
// Oracle: pre-cleanup user-facing wording, preserved by the authorized copy-only extraction.
for (const locale of ['en', 'ar'] as const) {
 test(`extracted ${locale} copy renders and copies the preserved prompt`, async ({page, context}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({width:1440,height:900});
  const state = {locale, direction:locale==='ar'?'rtl':'ltr', theme:'light'} as const;
  const cases = [
   ['/foundations/motion', 'Use the motion tokens and recipes from /foundations/motion and packages/ui/src/styles/motion.css. Replace movement with fades under prefers-reduced-motion.', locale==='ar'?'انسخ هذا الأمر لوكيل البرمجة لاستخدام رموز وأنماط الحركة مع دعم تقليل الحركة.':'Paste this prompt into your coding agent to use motion tokens and reduced-motion fallbacks.'],
   ['/reference/screens/main', 'Match the layout, spacing, surfaces and tokens of the "Overview" reference screen (/design/screens/Main.dc.html) using @tensquads/ui components and DESIGN.md.', locale==='ar'?'انسخ هذا الأمر لوكيل البرمجة لمقارنة شاشتك مع هذه الشاشة المرجعية.':'Paste this prompt into your coding agent to compare your screen against this reference.'],
   ['/reference/pages/squadmates-sidebar', `Match the structure, spacing and tokens of the "${locale==='ar'?'الشخصيات في الشريط الجانبي':'Squadmates in the sidebar'}" reference page (/design/pages/squadmates-sidebar/sidebar.html) using @tensquads/ui components and DESIGN.md.`, locale==='ar'?'انسخ هذا الأمر لوكيل البرمجة لمقارنة التنفيذ مع تصميم الصفحة المرجعي.':'Paste this prompt into your coding agent to compare your implementation with this page design.'],
   ['/components/Button', locale==='ar'?'استخدم مكوّن Button من @tensquads/ui/react وفق عقد packages/ui/src/react/Button/Button.md مع الحفاظ على رموز --ts-* ودعم RTL.':'Use Button from @tensquads/ui/react following packages/ui/src/react/Button/Button.md, keeping all --ts-* tokens and RTL support.', null],
  ] as const;
  const outputs = [];
  for (const [route,prompt,lead] of cases) {
   await openPreview(page,state,route);
   const rail=page.locator('.sl-rail');
   await expect(rail.getByRole('heading',{name:locale==='ar'?'اطلب من وكيلك':'Ask your agent'})).toBeVisible();
   if (lead) await expect(rail.locator('.doc-agent-card p')).toHaveText(lead);
   await rail.getByRole('button').click();
   await expect(rail.getByRole('button')).toHaveAccessibleName(locale==='ar'?'تم النسخ':'Copied');
   const actual=await page.evaluate(()=>navigator.clipboard.readText());
   expect(actual).toBe(prompt);
   outputs.push({route,locale,clipboard:actual,lead});
   await page.screenshot({path:`${evidence}/copy-${route.split('/').filter(Boolean).join('-')}-${locale}.png`,animations:'disabled'});
  }
  await writeFile(`${evidence}/clipboard-${locale}.json`,JSON.stringify(outputs,null,2));
 });
}
