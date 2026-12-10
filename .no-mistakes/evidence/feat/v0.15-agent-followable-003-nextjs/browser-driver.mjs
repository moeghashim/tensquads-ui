import { chromium, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const evidence = '~/.no-mistakes/evidence/01M9F6F4VXD17PQEX1P56NG2FD';
export async function drive(baseUrl, html, expectedNames) {
 const results=[];
 const record=async(name,fn)=>{try{const detail=await fn();results.push({name,result:'pass',detail});}catch(error){results.push({name,result:'fail',error:String(error)});}await writeFile(`${evidence}/live-results.json`, JSON.stringify(results,null,2));};
 await writeFile(`${evidence}/server-page.html`,html);
 const browser=await chromium.launch({headless:true});
 try {
 const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce',colorScheme:'dark'});
 const page=await context.newPage(); const errors=[];
 page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await record('RTL dark Dashboard and direct server-page components hydrate and squad panel responds',async()=>{
  await page.goto(baseUrl); await expect(page.getByRole('heading',{name:'نظرة عامة على المتجر'})).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('dir','rtl');await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  for(const slot of ['distribution','stat-tile','workflow-card']) await expect(page.locator(`[data-slot="${slot}"]`).last()).toBeVisible();
  const trigger=page.locator('[data-onboarding-topbar] button').first();await trigger.click();await expect(trigger).toHaveAttribute('aria-expanded','true');await page.keyboard.press('Escape');await expect(trigger).toHaveAttribute('aria-expanded','false');
  await page.screenshot({path:`${evidence}/next-dashboard-rtl-dark.png`,fullPage:true,animations:"disabled"});
  expect(errors).toEqual([]);return 'Arabic Dashboard, portraits and three direct components rendered; squad popover opens and closes; no hydration errors.';
 });
 await record('Local Next.js OpenUI route streams a synthetic Arabic turn, includes the client catalogue, and rejects invalid requests',async()=>{
  const response=await fetch(`${baseUrl}/api/chat`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({locale:'ar',turns:[{role:'user',content:'اختبار'}]})});
  expect(response.status).toBe(200);expect(JSON.parse(response.headers.get('x-openui-components')).sort()).toEqual(expectedNames);
  const stream=await response.text();expect(stream).toContain('root = Badge("جاهز", "success")');
  const invalid=[];for(const body of [{locale:'en',turns:[]},{locale:'en',turns:[{role:'assistant',content:'invalid'}]}]){const r=await fetch(`${baseUrl}/api/chat`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});invalid.push({status:r.status,body:await r.text()});expect(r.status).toBe(400);}
  const output={status:response.status,components:expectedNames,stream,invalid};await writeFile(`${evidence}/openui-route.json`,JSON.stringify(output,null,2));return output;
 });
 await record('Copied Next.js onboarding menu loads food images, customisation and checkout',async()=>{
  errors.length=0;await page.goto(`${baseUrl}/probe?stage=menu`);
  await expect(page.getByRole('heading',{name:'Night Griddle',exact:true})).toBeVisible();
  const photos=page.locator('.mk-item-card img');
  
  const images=await page.locator('img').evaluateAll(nodes=>nodes.map(n=>({src:n.currentSrc,alt:n.alt,complete:n.complete,width:n.naturalWidth})));
  
  await page.waitForFunction(()=>Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0));
  const customise=page.getByRole('button',{name:/Customise/i}).first();await customise.click();
  await expect(page.getByRole('dialog')).toBeVisible();await expect(page.getByRole('dialog')).toBeInViewport();await page.waitForFunction(()=>Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0));
  await page.screenshot({path:`${evidence}/menu-customisation.png`,fullPage:true,animations:"disabled"});
  await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toBeHidden();
  await page.getByRole('button',{name:'Place order',exact:true}).click();await expect(page.getByText('Order confirmed',{exact:true})).toBeVisible();
  await page.screenshot({path:`${evidence}/menu-confirmation.png`,fullPage:true,animations:"disabled"});expect(errors).toEqual([]);return {images,confirmation:'Order confirmed',errors};
 });
 await record('Reduced-motion initial Market and Website stages hydrate without mismatches and retain interactions',async()=>{
  errors.length=0;await page.goto(`${baseUrl}/probe?stage=market`);
  await expect(page.getByRole('heading',{name:/^Olaya District burger market research/})).toBeVisible();
  const pin=page.getByRole('button',{name:'2, Olaya Smash House',exact:true});await pin.click();await expect(pin).toHaveAttribute('aria-pressed','true');
  await page.screenshot({path:`${evidence}/market-reduced-motion.png`,fullPage:true,animations:"disabled"});
  await page.goto(`${baseUrl}/probe?stage=website`);await expect(page.getByRole('heading',{name:'Your website is ready',exact:true})).toBeVisible();
  const frame=page.locator('[data-slot="website-build-frame"]');await page.getByRole('radio',{name:'Mobile',exact:true}).click();await expect(frame).toHaveAttribute('data-device','mobile');
  await page.waitForFunction(()=>Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0));
  await page.screenshot({path:`${evidence}/website-reduced-motion.png`,fullPage:true,animations:"disabled"});expect(errors).toEqual([]);return {errors,market:'Result visible; map pin selected',website:'Build complete; mobile switch responds; photos load'};
 });
 await context.close();
 }finally{await browser.close();}
 console.log(JSON.stringify(results,null,2));
 if(results.some(r=>r.result==='fail'))throw new Error('Live browser scenario failed');
}
