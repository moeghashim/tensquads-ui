import { chromium } from 'playwright';
import { expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M8RGQKYWKQTFGDMVX4TXS1P1';
const browser=await chromium.launch();
const results=[];
async function run(name, fn) {
 if(process.env.ONLY && !name.startsWith(process.env.ONLY)) return;
 const context=await browser.newContext({viewport:{width:1440,height:900}});
 const page=await context.newPage();
 try {await fn(page);results.push({name,result:'pass'});console.log('PASS '+name)}
 catch(e){results.push({name,result:'fail',error:String(e)});console.log('FAIL '+name+' '+e);await page.screenshot({path:`${evidence}/failure-${name}.png`,fullPage:true}).catch(()=>{});}
 finally {await context.close();await writeFile(`${evidence}/live-results${process.env.ONLY ?? ''}.json`,JSON.stringify(results,null,2));}
}
async function open(page,component,locale,theme) {
 await page.goto(`http://127.0.0.1:5197/components/${component}?locale=${locale}&dir=${locale==='ar'?'rtl':'ltr'}&theme=${theme}`);
 await page.evaluate(()=>document.fonts.ready);
 await expect(page.locator('html')).toHaveAttribute('lang',locale);
 await expect(page.locator('html')).toHaveAttribute('dir',locale==='ar'?'rtl':'ltr');
 await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
 await page.waitForLoadState('networkidle');
}
async function capture(page,name) {
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:900});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  await page.screenshot({path:`${evidence}/${name}-${width}.png`,fullPage:true,animations:'disabled'});
 }
 for(const row of await page.locator('.markdown-document tbody tr').all()) await expect(row.getByRole('cell')).toHaveCount(3);
 const a=await new AxeBuilder({page}).analyze();
 expect(a.violations).toEqual([]);
}
try {
for(const locale of ['en','ar'])for(const theme of ['light','dark']){
 const ar=locale==='ar', suffix=`${locale}-${theme}`;
 const fixture=page=>page.getByRole('region',{name:ar?'عينة OpenUI':'OpenUI fixture'});
 await run(`Avatar-${suffix}`,async page=>{
  await open(page,'Avatar',locale,theme);
  const avatars=page.locator('[data-slot="avatar"]');
  await expect(avatars.nth(0).locator('img')).toBeVisible();
  expect(await avatars.nth(0).locator('img').evaluate(el=>el.complete&&el.naturalWidth>0)).toBe(true);
  await expect(avatars.nth(1).getByRole('img')).toBeVisible();
  await expect(avatars.nth(2)).toContainText(ar?'مو':'MG');
  const cycle=page.getByRole('button',{name:ar?'تغيير الحضور':'Cycle presence'});
  for(const state of ['away','offline','online']){
   await cycle.click();
   await expect(avatars.nth(6)).toHaveAttribute('data-presence',state);
  }
  await expect(fixture(page).getByRole('img',{name:ar?'بترا، قيد العمل':'Petra, Running skill'})).toBeVisible();
  await capture(page,`Avatar-${suffix}`);
 });
 await run(`AvatarStack-${suffix}`,async page=>{
  await open(page,'AvatarStack',locale,theme);
  const stack=page.locator('[data-slot="avatar-stack"]').first();
  await expect(stack.locator('[data-slot="avatar"]')).toHaveCount(4);
  await expect(stack.locator('.ts-avatar__presence')).toHaveCount(4);
  await expect(stack.locator('[data-slot="avatar-stack-overflow"]')).toContainText(ar?'+٢':'+2');
  await expect(fixture(page).locator('[data-slot="avatar"]')).toHaveCount(3);
  await expect(fixture(page).locator('.ts-avatar__presence')).toHaveCount(3);
  await expect(fixture(page).locator('[data-slot="avatar-stack-overflow"]')).toContainText(ar?'+٢':'+2');
  await stack.hover();
  await capture(page,`AvatarStack-${suffix}`);
 });
 await run(`Progress-${suffix}`,async page=>{
  await open(page,'Progress',locale,theme);
  const progress=page.getByRole('progressbar',{name:ar?'تجهيز الشحن السريع':'Prepare express dispatch'}).first();
  await expect(progress).toHaveAttribute('aria-valuenow','60');
  const advance=page.getByRole('button',{name:ar?'تقدم ٢٠٪':'Advance 20%'});
  for(const value of ['80','100','100']){await advance.click();await expect(progress).toHaveAttribute('aria-valuenow',value)}
  await page.getByRole('button',{name:ar?'إعادة ضبط':'Reset'}).click();
  await expect(progress).toHaveAttribute('aria-valuenow','20');
  const loading=page.getByRole('progressbar',{name:ar?'جارٍ الاتصال بالخادم':'Connecting to server'});
  await expect(loading).not.toHaveAttribute('aria-valuenow');
  await expect(fixture(page).getByRole('progressbar')).toHaveAttribute('aria-valuenow','60');
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(loading.locator('[data-slot="progress-indicator"]')).toHaveCSS('animation-name','none');
  await capture(page,`Progress-${suffix}`);
 });
 await run(`Timeline-${suffix}`,async page=>{
  await open(page,'Timeline',locale,theme);
  const list=page.getByRole('list',{name:ar?'الخط الزمني للمهمة':'Run timeline'}).first();
  const items=list.getByRole('listitem');
  await expect(items).toHaveCount(4);
  await expect(list.locator('time')).toHaveCount(4);
  await expect(items.nth(3)).toHaveAttribute('aria-current','step');
  await items.nth(3).focus();
  for(const [key,index] of [['Home',0],['ArrowDown',1],['ArrowUp',0],['End',3]]){await page.keyboard.press(key);await expect(items.nth(index)).toBeFocused()}
  await expect(fixture(page).getByRole('listitem')).toHaveCount(3);
  await capture(page,`Timeline-${suffix}`);
  await page.getByRole('button',{name:ar?'فتح في لوحة سفلية':'Open in sheet'}).click();
  const dialog=page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('listitem')).toHaveCount(4);
  await page.screenshot({path:`${evidence}/Timeline-sheet-${suffix}.png`,fullPage:true,animations:'disabled'});
  expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);
  await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('button',{name:ar?'فتح في لوحة سفلية':'Open in sheet'})).toBeFocused();
 });
 await run(`Toast-${suffix}`,async page=>{
  await open(page,'Toast',locale,theme);
  const region=page.getByRole('region',{name:ar?'الإشعارات':'Notifications'});
  const success=page.getByRole('button',{name:ar?'نجاح':'Success',exact:true});
  await success.click();
  await expect(region.getByText(ar?'تم إرسال التأكيد':'Confirmation shipped')).toBeVisible();
  await expect(page.locator('[aria-live="polite"]')).toContainText(ar?'تم إرسال التأكيد':'Confirmation shipped');
  await capture(page,`Toast-${suffix}`);
  await region.getByRole('button',{name:ar?'تراجع':'Undo'}).click();
  await expect(page.getByText(ar?'تم التراجع عن الإرسال.':'Shipment undone.',{exact:true})).toBeVisible();
  await expect(region.locator('[data-slot="toast"]')).toHaveCount(0);
  await success.click();await page.keyboard.press('F6');
  await expect.poll(()=>region.evaluate(el=>el.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');await expect(region.locator('[data-slot="toast"]')).toHaveCount(0);
  await page.getByRole('button',{name:ar?'خطأ':'Error',exact:true}).click();
  await expect(page.locator('[aria-live="assertive"]')).toContainText(ar?'فشلت مزامنة المخزون':'Stock sync failed');
  await region.getByRole('button',{name:ar?'إغلاق الإشعار':'Dismiss notice'}).click();
  await expect(region.locator('[data-slot="toast"]')).toHaveCount(0);
  await success.click();await page.mouse.move(0,0);await success.focus();
  await expect(region.locator('[data-slot="toast"]')).toHaveCount(0,{timeout:10000});
 });
}
}finally{await browser.close()}
if(results.some(x=>x.result==='fail'))process.exitCode=1;
