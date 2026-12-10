import { readFile, writeFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { openPreview, expectAccessible } from './helpers/preview';
const evidence = '~/.no-mistakes/evidence/01M9ESX7210A0A4CKH685TATAB';
for (const locale of ['en', 'ar'] as const) {
 test(`live reserved-name editing, targets and commands in ${locale}`, async ({ page }) => {
  const ar = locale === 'ar';
  const labels = ar ? {add:'إضافة خطوة',end:'خطوة النهاية',inspector:'لوحة الخصائص',title:'العنوان',start:'البداية',connect:'+ ربط بخطوة',transform:'تحويل',search:'بحث ⌘K',dialog:'البحث في مسار العمل'} : {add:'Add a step',end:'End step',inspector:'Inspector',title:'Title',start:'Start',connect:'+ Connect to a step',transform:'Transform',search:'Search ⌘K',dialog:'Search workflow'};
  const ends = ar ? ['النهاية (٢)','النهاية (٣)','النهاية (١)'] : ['End (2)','End (3)','End (1)'];
  await page.setViewportSize({width:390,height:844});
  await openPreview(page,{locale,direction:ar?'rtl':'ltr',theme:'light'},'/nodes/support');
  for(let i=0;i<2;i++) {
   await page.getByRole('button',{name:labels.add,exact:true}).click();
   await page.locator('#builder-palette').getByRole('button',{name:labels.end,exact:true}).click();
  }
  await page.getByRole('button',{name:labels.inspector,exact:true}).click();
  await page.getByRole('textbox',{name:labels.title,exact:true}).fill(ends[2]);
  for(const name of ends) await expect(page.locator('.builder-phone-flow').getByRole('button',{name,exact:true})).toHaveCount(1);
  await expectAccessible(page);
  await page.screenshot({path:`${evidence}/collision-${locale}-phone.png`,fullPage:true,animations:'disabled'});
  await page.getByRole('button',{name:labels.inspector,exact:true}).click();
  await page.locator('.builder-phone-flow').getByRole('button',{name:labels.start,exact:true}).click();
  await page.getByRole('button',{name:labels.inspector,exact:true}).click();
  await page.getByRole('combobox',{name:labels.connect,exact:true}).click();
  const targets = page.locator('[data-slot="select-content"]');
  for(const name of ends) await expect(targets.getByRole('option',{name,exact:true})).toHaveCount(1);
  const targetTree = await targets.ariaSnapshot();
  await page.keyboard.press('Escape');
  await page.setViewportSize({width:1440,height:900});
  const canvas = page.locator('[data-slot="workflow-canvas-world"]');
  for(const name of [ends[0],ends[1],`${ar?'النهاية':'End'}: ${ends[2]}`]) await expect(canvas.getByRole('option',{name,exact:true})).toHaveCount(1);
  await expect(page.locator('[data-node-id="end"] .ts-node__title')).toHaveText(ar?'النهاية':'End');
  await page.locator('#builder-palette').getByRole('button',{name:labels.transform,exact:true}).click();
  await page.getByRole('button',{name:labels.search,exact:true}).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  for(const name of ends) await expect(dialog.getByRole('option',{name:`${ar?'انتقل إلى':'Go to'} ${name}`,exact:true})).toHaveCount(1);
  for(const name of [`${ar?'أضف':'Add'} ${labels.transform}`,`${ar?'انتقل إلى':'Go to'} ${labels.transform}`]) await expect(dialog.getByRole('option',{name,exact:true})).toHaveCount(1);
  const commands = await dialog.ariaSnapshot();
  await page.screenshot({path:`${evidence}/collision-${locale}-commands.png`,fullPage:true,animations:'disabled'});
  await page.keyboard.press('Escape');
  await page.screenshot({path:`${evidence}/collision-${locale}-desktop.png`,fullPage:true,animations:'disabled'});
  await writeFile(`${evidence}/collision-${locale}.txt`, `Live localhost Support graph: inserted two End steps, reserved literal title ${ends[2]}, retained visible original title, checked distinct phone, Canvas, targets, Add and Go to commands.\n\nTargets:\n${targetTree}\n\nCommands:\n${commands}\n\nCanvas:\n${await canvas.ariaSnapshot()}`);
 });
}

test('served workflow Markdown publishes README contract for all IDs and locales',async ({request})=>{
 const observations=[];
 for(const locale of ['en','ar']) {
  const index=await request.get(`/llms.txt?locale=${locale}`);
  expect(index.ok()).toBe(true);
  const indexText=await index.text();
  for(const route of ['/nodes','/nodes/support','/nodes/orders','/nodes/onboarding','/workflows']) {
   expect(indexText).toContain(`${route}.md`);
   const response=await request.get(`${route}.md?locale=${locale}`);
   expect(response.ok()).toBe(true);
   expect(response.headers()['content-type']).toContain('text/markdown');
   const body=await response.text();
   const readme=await readFile(route==='/workflows'?'templates/workflows/README.md':'templates/workflow-builder/README.md','utf8');
   // The README is the independent public copy contract required by D61.
   for(const heading of ['Copy it','Files','Accessibility','Right to left']) {
    const section=readme.split(`\n## ${heading}\n`)[1]?.split('\n## ')[0]?.trim();
    expect(section,heading).toBeTruthy();
    expect(body).toContain(section!);
   }
   for(const file of route==='/workflows'?['Workflows.tsx','workflows.css']:['WorkflowBuilder.tsx','StepInspector.tsx','copy.ts','demo-workflows.ts','history.ts','viewport.ts','workflow-builder.css','node-accessible-names.ts']) expect(body).toContain(`### ${file}`);
   if(route==='/nodes') expect(body).toContain(locale==='en'?'Undo `⌘Z`':'تراجع `⌘Z`');
   if(route==='/workflows') expect(body).toContain(locale==='en'?'96%':'٩٦٪');
   await writeFile(`${evidence}/served-${route.slice(1).replaceAll('/','-')}-${locale}.md`,body);
   observations.push({route,locale,status:response.status(),contentType:response.headers()['content-type'],readmeSections:'Copy it, Files, Accessibility, Right to left',files:'complete listed template file headings'});
  }
 }
 await writeFile(`${evidence}/markdown-contract.json`,JSON.stringify(observations,null,2));
});
