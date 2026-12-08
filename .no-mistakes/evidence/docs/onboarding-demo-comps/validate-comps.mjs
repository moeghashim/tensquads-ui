import { createRequire } from 'node:module';
import {writeFile} from 'node:fs/promises';
const require=createRequire(process.cwd()+'/package.json');
const {chromium,expect}=require('@playwright/test');
const evidence='~/.no-mistakes/evidence/01M9AY82CA9G8TGWHFJ6C0TXBF';
const base='http://127.0.0.1:8764/apps/preview/.impeccable/mocks/onboarding-demo/';
const browser=await chromium.launch();const results=[]; const network=[];
try{
 const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 context.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:8764/')&&!r.url().startsWith('data:'))network.push(r.url());});
 const page=await context.newPage();let errors=[];page.on('pageerror',e=>errors.push(e.message));
 const shot=async name=>{await page.screenshot({path:evidence+'/'+name+'.png',fullPage:true});};
 async function scenario(name,fn){try{await fn();results.push({name,result:'pass'});}catch(e){results.push({name,result:'fail',error:e.message});await shot('failure-'+results.length);} }
 await scenario('Reviewer opens all approved comps from the index; screens, labels and local images render without external requests',async()=>{
  await page.goto(base);const links=await page.locator('a[href$=".html"]').evaluateAll(a=>[...new Set(a.map(x=>x.getAttribute('href')).filter(h=>h!=='index.html'))]);
  expect(links.length).toBe(21);const pages=[];
  for(const href of links){errors=[];const response=await page.goto(base+href);expect(response.status()).toBe(200);await expect(page.locator('body')).toContainText(/Demo data|بيانات تجريبية/);await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));const broken=await page.locator('img').evaluateAll(a=>a.filter(i=>!i.naturalWidth).map(i=>i.src));expect(broken).toEqual([]);expect(errors).toEqual([]);pages.push({href,title:await page.title(),images:await page.locator('img').count()});}
  expect(network).toEqual([]);results.push({pageInventory:pages});
 });
 await scenario('Reviewer exercises the comp controls: squad panel, competitor selection and gap, website device and why, menu quantities and checkout link',async()=>{
  await page.goto(base+'interview-en-light.html');const trigger=page.locator('[data-squad-trigger]');await trigger.click();await expect(trigger).toHaveAttribute('aria-expanded','true');await trigger.click();await expect(trigger).toHaveAttribute('aria-expanded','false');
  await page.goto(base+'research-en-light.html');const pins=page.locator('button[data-select-comp]');const selected=await pins.nth(1).getAttribute('data-select-comp');await pins.nth(1).click();await expect(pins.nth(1)).toHaveAttribute('aria-pressed','true');await expect(page.locator('tr[data-select-comp="'+selected+'"]')).toHaveAttribute('aria-selected','true');await page.locator('tr[data-select-comp]').nth(2).click();await expect(pins.nth(2)).toHaveAttribute('aria-pressed','true');const gap=page.locator('[data-gap-card]').first();const applied=await gap.getAttribute('data-applied');await page.locator('[data-gap-btn]').first().click();await expect(gap).toHaveAttribute('data-applied',String(applied!=='true')); await shot('research-interaction');
  await page.goto(base+'website-done-en-light.html');await page.locator('[data-device-btn="desktop"]').click();await expect(page.locator('#ob-browser-frame')).toHaveAttribute('data-device','desktop');await page.locator('[data-device-btn="mobile"]').click();await expect(page.locator('#ob-browser-frame')).toHaveAttribute('data-device','mobile');await page.locator('[data-focus-sec="story"]').click();await expect(page.locator('[data-site-sec="story"] [data-why-box]')).toBeVisible();await expect(page.locator('[data-site-sec="hero"] [data-why-box]')).toBeHidden();await shot('website-why');
  await page.goto(base+'menu-burgers-en-light.html');const qty=page.locator('[data-qty-val]').first();const before=Number(await qty.innerText());await page.locator('[data-qty-delta="1"]').first().click();await expect(qty).toHaveText(String(before+1));await page.locator('[data-qty-delta="-1"]').first().click();await expect(qty).toHaveText(String(before));await shot('menu-order');const checkout=page.locator('a[href="menu-burgers-checkout-en-light.html"]').first();await checkout.click();await expect(page.locator('body')).toContainText(/104/);await shot('checkout');
 });
 await scenario('Reviewer opens Arabic, dark, fallback and phone comps; Arabic direction and phone layouts remain usable',async()=>{
  await page.goto(base+'interview-fallback-en-light.html');await expect(page.locator('body')).toContainText(/three complete sample menus/);await shot('fallback');
  await page.goto(base+'research-ar-light.html');await expect(page.locator('html')).toHaveAttribute('dir','rtl');await shot('research-arabic');
  await page.goto(base+'research-en-dark.html');await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await shot('research-dark');
  await page.setViewportSize({width:390,height:844});
  for(const href of ['research-390-en-light.html','menu-burgers-390-en-light.html']){await page.goto(base+href);await page.evaluate(()=>document.fonts.ready);const sizes=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));expect(sizes.scroll).toBeLessThanOrEqual(sizes.width);await shot(href.replace('.html',''));}
 });
 await scenario('Reviewer regenerates comps in a disposable workspace and opens generated interview with working squad toggle',async()=>{
  await page.setViewportSize({width:1440,height:1000});errors=[];await page.goto('http://127.0.0.1:8764/.onboarding-validation/interview-en-light.html');await page.locator('[data-squad-trigger]').click();await expect(page.locator('[data-squad-trigger]')).toHaveAttribute('aria-expanded','true');expect(errors).toEqual([]);await shot('regenerated-interview');
 });
 await context.close();
}finally{await browser.close();await writeFile(evidence+'/results.json',JSON.stringify({oracle:'Task 001 approved HTML comps and generator; D58 is the visual reference. This validates comp reviewability, not future production onboarding implementation.',results,externalRequests:network},null,2));}
console.log(JSON.stringify(results,null,2));if(results.some(r=>r.result==='fail'))process.exitCode=1;
