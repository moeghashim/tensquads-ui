import {expect,test} from '@playwright/test';
import {capturePreviewScreenshots,openPreview} from './helpers/preview';
const evidence='~/.no-mistakes/evidence/01M8RGQKYWKQTFGDMVX4TXS1P1';
test('consumer: failed image fallback, default stack dots, max zero and progress endpoints',async({page})=>{
 await page.goto('http://127.0.0.1:5197');
 const avatar=page.locator('[data-slot="avatar"]').first();
 await expect(avatar.locator('[data-slot="avatar-fallback"]')).toContainText('AB');
 await expect(avatar.locator('[data-slot="avatar-fallback"]')).toBeVisible();
 await expect(avatar).toContainText('Alex Boundary');
 const stack=page.locator('[data-slot="avatar-stack"]');
 await expect(stack.locator('[data-slot="avatar"]')).toHaveCount(1);
 await expect(stack.locator('.ts-avatar__presence')).toHaveAttribute('data-presence','online');
 await expect(stack.locator('[data-slot="avatar-stack-overflow"]')).toContainText('+3');
 await page.screenshot({path:`${evidence}/consumer-boundaries.png`,fullPage:true});
 await page.getByRole('button',{name:'Hide all members'}).click();
 await expect(stack.locator('[data-slot="avatar"]')).toHaveCount(0);
 await expect(stack.locator('[data-slot="avatar-stack-overflow"]')).toContainText('+4');
 await page.getByRole('button',{name:'Complete progress'}).click();
 await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow','100');
 await page.getByRole('button',{name:'Reset progress'}).click();
 await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow','0');
});
for(const queue of ['Global','Isolated'])test(`consumer: ${queue} toast async cancel and dismiss callback separation`,async({page})=>{
 await page.goto('http://127.0.0.1:5197');
 const region=page.getByRole('region',{name:queue==='Global'?'Notifications':'Isolated notifications',exact:true});
 await page.getByRole('button',{name:`${queue} archive`,exact:true}).click();
 await expect(region.getByRole('button',{name:'Keep archived'})).toBeVisible();
 await expect(region.locator('[data-slot="toast"]')).not.toHaveAttribute('data-starting-style');
 await expect(region.locator('[data-slot="toast"]')).toHaveCSS('opacity','1');
 await page.screenshot({path:`${evidence}/${queue.toLowerCase()}-cancel.png`,fullPage:true});
 await region.getByRole('button',{name:'Keep archived'}).click();
 await expect(page.getByRole('status',{name:'Callback result'})).toHaveText('Cancel pending');
 await expect(region.getByText(`${queue} archive`,{exact:true})).toBeVisible();
 await expect(page.getByRole('status',{name:'Callback result'})).toHaveText('Cancel completed');
 await expect(region.locator('[data-slot="toast"]')).toHaveCount(0);
 await page.getByRole('button',{name:`${queue} archive`,exact:true}).click();
 await region.getByRole('button',{name:'Dismiss notice'}).click();
 await expect(region.locator('[data-slot="toast"]')).toHaveCount(0);
 await expect(page.getByRole('status',{name:'Callback result'})).toHaveText('Cancel completed');
});
test('consumer: toast timeout, screen-reader announcements, keyboard dismissal',async({page})=>{
 await page.goto('http://127.0.0.1:5197?isolated-only');
 await page.bringToFront();
 await page.getByRole('button',{name:'Timed notice'}).click();
 await expect(page.getByText('Short notice',{exact:true})).toBeVisible();
 await expect(page.locator('[aria-live="polite"]')).toContainText('Short notice');
 await page.mouse.move(0,0);
 await expect(page.locator('[data-slot="toast"]')).toHaveCount(0,{timeout:6000});
 await page.getByRole('button',{name:'Error notice'}).click();
 await expect(page.locator('[aria-live="assertive"]')).toContainText('Failed operation');
 await page.keyboard.press('F6');
 await expect(page.locator('[data-slot="toast"]')).toBeFocused();
 await page.keyboard.press('Escape');
 await expect(page.locator('[data-slot="toast"]')).toHaveCount(0);
});
for(const locale of ['en','ar'] as const)test(`reduced-motion, OpenUI rendering and timeline focus ${locale}`,async({page},info)=>{
 const ar=locale==='ar';
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const name of ['Avatar','AvatarStack','Progress','Timeline']){
  await openPreview(page,{locale,direction:ar?'rtl':'ltr',theme:ar?'dark':'light'},`/components/${name}`);
  const fixture=page.getByRole('region',{name:ar?'عينة OpenUI':'OpenUI fixture'});
  await expect(fixture).toBeVisible();
  if(name==='Avatar') await expect(fixture.getByRole('img',{name:ar?'بترا، قيد العمل':'Petra, Running skill'})).toBeVisible();
  if(name==='AvatarStack'){
   await expect(fixture.locator('.ts-avatar__presence')).toHaveCount(3);
   await expect(fixture.locator('[data-slot="avatar-stack-overflow"]')).toContainText(ar?'+٢':'+2');
   await expect(fixture.locator('[data-slot="avatar"]').first()).toHaveCSS('transition-duration','0s');
  }
  if(name==='Progress'){
   await expect(fixture.getByRole('progressbar')).toHaveAttribute('aria-valuenow','60');
   await expect(page.locator('[data-slot="progress-indicator"][data-indeterminate]')).toHaveCSS('animation-name','none');
  }
  if(name==='Timeline'){
   await expect(fixture.getByRole('listitem')).toHaveCount(3);
   const list=page.getByRole('list',{name:ar?'الخط الزمني للمهمة':'Run timeline',exact:true}).first();
   const items=list.getByRole('listitem');
   await expect(items.nth(3)).toHaveAttribute('aria-current','step');
   await items.nth(0).focus();await page.keyboard.press('End');await expect(items.nth(3)).toBeFocused();
   await page.keyboard.press('ArrowUp');await expect(items.nth(2)).toBeFocused();
   const trigger=page.getByRole('button',{name:ar?'فتح في لوحة سفلية':'Open in sheet'});
   await page.setViewportSize({width:390,height:844});await trigger.click();
   await expect(page.getByRole('dialog')).toBeVisible();
   await page.screenshot({path:`${evidence}/timeline-sheet-${locale}.png`,fullPage:true});
   await page.getByRole('button',{name:ar?'إغلاق':'Close',exact:true}).click();await expect(trigger).toBeFocused();
  }
 }
});
