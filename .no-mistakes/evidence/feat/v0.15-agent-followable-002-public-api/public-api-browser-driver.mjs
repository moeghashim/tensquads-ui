import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
const browser=await chromium.launch();
const context=await browser.newContext();
let page;
const openTab=async(url)=>{page=await context.newPage();await page.goto(url);await page.locator('img').evaluateAll(async images=>await Promise.all(images.map(i=>i.decode())));};
const closeTab=async(p)=>p.close();
const snapshot=async(p)=>({tree:await p.locator('body').ariaSnapshot()});
try {
const evidence = '~/.no-mistakes/evidence/01M9E3HH7NS1TST0TB22CC3G9N';
const records = [];
for (const locale of ['en','ar']) {
 for (const theme of ['light','dark']) {
  await openTab(`http://127.0.0.1:5198/?locale=${locale}&theme=${theme}`);
  const state = await snapshot(page); console.log(state.tree);
  await page.setViewportSize({width:1100,height:900});
  await page.locator('button').press('Tab');
  await page.locator('button').focus();
  const result = await page.evaluate(() => {
   const root=getComputedStyle(document.documentElement), body=getComputedStyle(document.body), button=getComputedStyle(document.querySelector('button'));
   return {locale:document.documentElement.lang,direction:root.direction,theme:document.documentElement.dataset.theme,font:root.fontFamily,fontSize:root.fontSize,lineHeight:root.lineHeight,margin:body.margin,background:root.backgroundColor,color:root.color,buttonFont:button.fontFamily,buttonSize:button.fontSize,focus:document.querySelector('button').matches(':focus-visible'),outline:button.outlineStyle,outlineWidth:button.outlineWidth,outlineOffset:button.outlineOffset,icons:document.querySelectorAll('section[aria-label="All public icons"] svg').length,decorative:[...document.querySelectorAll('p svg')].map(e=>({hidden:e.getAttribute('aria-hidden'),role:e.getAttribute('role'),label:e.getAttribute('aria-label')})),images:[...document.querySelectorAll('img')].map(e=>({src:e.getAttribute('src'),loaded:e.complete&&e.naturalWidth>0}))};
  });
  if(result.margin!=='0px'||result.fontSize!=='16px'||result.icons!==44||result.buttonFont!==result.font||result.buttonSize!==result.fontSize||!result.focus||result.outline!=='solid'||result.outlineWidth!=='2px'||result.outlineOffset!=='2px')throw new Error(JSON.stringify(result));
  if(result.decorative[0].hidden!=='true'||result.decorative[1].role!=='img'||result.decorative[1].label!=='Guardrails'||result.decorative[2].hidden!=='true')throw new Error('Icon accessibility failed');
  if(result.images.length!==2||result.images.some(i=>!i.loaded||!i.src.startsWith('/squadmates/portraits/')))throw new Error('Copied portrait URL failed '+JSON.stringify(result.images));
  records.push(result);console.log(JSON.stringify(result));
  await page.screenshot({path:`${evidence}/public-consumer-${locale}-${theme}.png`,fullPage:true});
  await closeTab(page);
 }
}
if(records[0].background===records[1].background)throw new Error('Theme did not change');
await fs.writeFile(`${evidence}/browser-runtime.json`,JSON.stringify(records,null,2));
console.log('All local consumer visual and accessibility contracts passed');

} finally { await context.close();await browser.close(); }
