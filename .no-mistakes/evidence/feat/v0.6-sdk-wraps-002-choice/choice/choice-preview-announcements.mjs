import { chromium, expect } from '@playwright/test';
import fs from 'node:fs/promises';
const dir='~/.no-mistakes/evidence/01M8RG7ZFSAF3G9G1N8MKBAZA1/choice';
const browser=await chromium.launch();const records=[];
try {
 const page=await browser.newPage({viewport:{width:1000,height:1000},reducedMotion:'reduce'});
 for(const name of ['Combobox','Autocomplete']) {
  await page.goto(`http://127.0.0.1:5198/components/${name}?locale=ar&dir=rtl&theme=dark`);
  const region=page.getByRole('region',{name:name==='Combobox'?'حالات قائمة البحث والاختيار':'حالات الإكمال التلقائي'});
  const input=region.getByRole('combobox').first();await input.fill('zzzz');
  const announcer=page.locator('[data-ui-sdk-announcer]');await expect(announcer).toHaveText('لا توجد نتائج.');
  await expect(region.getByRole('option')).toHaveCount(0);
  if(name==='Combobox')await expect(region.getByText('لا توجد مدن مطابقة.')).toBeVisible();
  await page.screenshot({path:`${dir}/preview-${name.toLowerCase()}-ar-empty-dark.png`,fullPage:true});
  const empty=await announcer.innerText();await input.fill(name==='Combobox'?'الرياض':'كتان');
  const count=name==='Combobox'?2:3;await expect(region.getByRole('option')).toHaveCount(count);await expect(announcer).toHaveText(`عدد النتائج: ${count===2?'٢':'٣'}`);
  records.push({control:name,locale:'ar',reducedMotion:true,empty,countAnnouncement:await announcer.innerText()});
 }
} catch(error){records.push({failure:error.stack});process.exitCode=1;}finally{await fs.writeFile(`${dir}/preview-announcements.json`,JSON.stringify(records,null,2));console.log(records);await browser.close();}
