import {test,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M9JQV31HDGS6GJZ4YWYGH9SG';
test.use({javaScriptEnabled:false,viewport:{width:1440,height:1000}});
test('host display rule cannot expose a closed SSR tooltip; negative control can',async({page})=>{
 await page.goto('/components/Tooltip?locale=en&dir=ltr&theme=light');
 const hidden=page.locator('[data-slot="tooltip-content"][hidden]');
 expect(await hidden.count()).toBeGreaterThan(0);
 await page.evaluate(() => { const style=document.createElement('style'); style.textContent='[data-slot="tooltip-content"][hidden] { display: block; }'; document.head.append(style); });
 for(const part of await hidden.all()) await expect(part).toBeHidden();
 await page.screenshot({path:`${evidence}/host-display-guard.png`,fullPage:true,animations:'disabled'});
 const removed=await page.evaluate(()=>{
  let removed=0;
  const visit=(sheet:any)=>{
   for(let i=sheet.cssRules.length-1;i>=0;i--){const r=sheet.cssRules[i];
    if(r.constructor.name==='CSSLayerBlockRule'&&r.name==='ui-sdk'){sheet.deleteRule(i);removed++;}
    else if(r.styleSheet) visit(r.styleSheet);else if(r.cssRules)visit(r);
   }
  }; Array.from(document.styleSheets).forEach(visit);return removed;
 });
 expect(removed).toBeGreaterThan(0);
 for(const part of await hidden.all()) await expect(part).toBeVisible();
 await page.screenshot({path:`${evidence}/host-display-without-guard.png`,fullPage:true,animations:'disabled'});
 await writeFile(`${evidence}/host-display-guard.json`,JSON.stringify({javaScriptEnabled:false,route:'/components/Tooltip',hostCSS:'[data-slot="tooltip-content"][hidden] { display: block; }',tooltipCount:await hidden.count(),withLayer:'all hidden',withoutLayer:'all visible'},null,2));
});
