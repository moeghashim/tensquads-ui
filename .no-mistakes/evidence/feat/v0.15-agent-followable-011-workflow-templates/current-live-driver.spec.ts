import { readFile, writeFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { openPreview, expectAccessible } from './helpers/preview';
const evidence = '~/.no-mistakes/evidence/01M9ESX7210A0A4CKH685TATAB';
for (const locale of ['en', 'ar'] as const) {
 test(`live edited control names and action commands in ${locale}`, async ({page}) => {
  const ar = locale === 'ar';
  await page.setViewportSize({width:390,height:844});
  await openPreview(page, {locale,direction: ar?'rtl':'ltr',theme:'light'}, '/nodes/support');
  const add = page.getByRole('button',{name:ar?'إضافة خطوة':'Add a step',exact:true});
  for(let i=0;i<2;i++) {
   await add.click();
   await page.locator('#builder-palette').getByRole('button',{name:ar?'خطوة النهاية':'End step',exact:true}).click();
  }
  await page.getByRole('button',{name:ar?'لوحة الخصائص':'Inspector',exact:true}).click();
  const reserved = ar?'النهاية (١)':'End (1)';
  await page.getByRole('textbox',{name:ar?'العنوان':'Title',exact:true}).fill(reserved);
  const names = ar?['النهاية (٢)','النهاية (٣)',reserved]:['End (2)','End (3)',reserved];
  for(const name of names) await expect(page.locator('.builder-phone-flow').getByRole('button',{name,exact:true})).toHaveCount(1);
  await expectAccessible(page);
  await page.screenshot({path:`${evidence}/collision-phone-${locale}.png`,fullPage:true,animations:'disabled'});
  await page.getByRole('button',{name:ar?'لوحة الخصائص':'Inspector',exact:true}).click();
  await page.locator('.builder-phone-flow [data-node-id="start"]').click();
  await page.getByRole('button',{name:ar?'لوحة الخصائص':'Inspector',exact:true}).click();
  await page.getByRole('combobox',{name:ar?'+ ربط بخطوة':'+ Connect to a step',exact:true}).click();
  for(const name of names) await expect(page.getByRole('option',{name,exact:true})).toHaveCount(1);
  await writeFile(`${evidence}/connection-targets-${locale}.txt`,await page.getByRole('listbox').ariaSnapshot());
  await page.keyboard.press('Escape');
  await add.click();
  await page.locator('#builder-palette').getByRole('button',{name:ar?'تحويل':'Transform',exact:true}).click();
  await page.locator('.builder-phone-flow [data-node-id="start"]').focus();
  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog',{name:ar?'البحث في مسار العمل':'Search workflow'});
  await expect(dialog).toBeVisible();
  for(const name of names) await expect(dialog.getByRole('option',{name:ar?`انتقل إلى ${name}`:`Go to ${name}`,exact:true})).toHaveCount(1);
  await expect(dialog.getByRole('option',{name:ar?'أضف تحويل':'Add Transform',exact:true})).toHaveCount(1);
  await expect(dialog.getByRole('option',{name:ar?'انتقل إلى تحويل':'Go to Transform',exact:true})).toHaveCount(1);
  await writeFile(`${evidence}/commands-${locale}.txt`,await dialog.ariaSnapshot());
  await page.screenshot({path:`${evidence}/commands-${locale}.png`,fullPage:true,animations:'disabled'});
  await page.keyboard.press('Escape');
  await page.setViewportSize({width:1440,height:900});
  const world=page.locator('[data-slot="workflow-canvas-world"]');
  for(const name of names.slice(0,2)) await expect(world.getByRole('option',{name,exact:true})).toHaveCount(1);
  await expect(world.locator('[data-node-id="step-2"]')).toHaveAccessibleName(new RegExp(reserved.replace(/[()]/g,'\\$&')));
  await expect(world.locator('[data-node-id="end"] .ts-node__title')).toHaveText(ar?'النهاية':'End');
  await writeFile(`${evidence}/desktop-names-${locale}.txt`,await world.ariaSnapshot());
  await expectAccessible(page);
  await page.screenshot({path:`${evidence}/collision-desktop-${locale}.png`,fullPage:true,animations:'disabled'});
 });
}

test('live agent index exposes complete template README contracts for every builder and locale',async({request})=>{
 const index=await request.get('/llms.txt');
 expect(index.ok()).toBe(true);
 const text=await index.text();
 const builderReadme=(await readFile('templates/workflow-builder/README.md','utf8')).trim();
 const workflowsReadme=(await readFile('templates/workflows/README.md','utf8')).trim();
 for(const locale of ['en','ar']) for(const route of ['/nodes','/nodes/support','/nodes/orders','/nodes/onboarding','/workflows']) {
  expect(text).toContain(`${route}.md`);
  const response=await request.get(`${route}.md?locale=${locale}`);
  expect(response.ok()).toBe(true);
  expect(response.headers()['content-type']).toContain('text/markdown');
  const body=await response.text();
  const readme=route==='/workflows'?workflowsReadme:builderReadme;
  for(const section of ['Copy it','Layout','Motion and reduced motion','Right to left','Accessibility']) {
   const content=readme.split(`## ${section}\n`)[1]?.split('\n## ')[0].trim();
   expect(content).toBeTruthy();
   expect(body).toContain(content);
  }
  for(const [,file] of readme.matchAll(/^- `([^`]+)` —/gm)) expect(body).toContain(`### ${file}`);
  await writeFile(`${evidence}/${route.slice(1).replaceAll('/','-')}.${locale}.md`,body);
 }
});
