import { test, expect } from '@playwright/test';
import { openPreview, expectNoHorizontalScroll, expectAccessible } from './helpers/preview';
const evidence='~/.no-mistakes/evidence/01M9JQV31HDGS6GJZ4YWYGH9SG';
for (const name of ['AgentRun','Menu','Select','Toolbar','Slider','OtpInput','Checkbox']) test(`changed layer smoke ${name} en/ar light/dark`,async({page})=>{
 for (const locale of ['en','ar'] as const) for (const theme of ['light','dark'] as const) {
  await page.setViewportSize({width:1440,height:900});
  await openPreview(page,{locale,direction:locale==='ar'?'rtl':'ltr',theme},`/components/${name}`);
  await expect(page.getByRole('heading',{level:1})).toHaveText(name);
  await expectAccessible(page);
  await expectNoHorizontalScroll(page);
  if (locale==='ar' && theme==='dark') await page.screenshot({path:`${evidence}/${name}-ar-dark-mobile.png`,fullPage:true,animations:'disabled'});
 }
});
