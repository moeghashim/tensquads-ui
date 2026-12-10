import { chromium, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M9F6F4VXD17PQEX1P56NG2FD';
export async function drive(baseUrl, workdir) {
 const browser=await chromium.launch({headless:true});
 const results=[];
 try {
 const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce',colorScheme:'dark'});
 const page=await context.newPage();
 const errors=[]; page.on('pageerror',e=>errors.push(e.message)); page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 async function scenario(name,fn){const start=errors.length;try{await fn();expect(errors.slice(start)).toEqual([]);results.push({name,result:'pass',errors:errors.slice(start)});}catch(e){results.push({name,result:'fail',error:String(e),errors:errors.slice(start)});}}
 await scenario('Arabic dark RTL SSR Dashboard, portraits and directly rendered Distribution, StatTile and WorkflowCard hydrate',async()=>{
 await page.goto(baseUrl);await expect(page.getByRole('heading',{name:'نظرة عامة على المتجر'})).toBeVisible();
 await expect(page.locator('html')).toHaveAttribute('dir','rtl');await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 for(const slot of ['distribution','stat-tile','workflow-card'])await expect(page.locator(`[data-slot="${slot}"]`).last()).toBeVisible();
 const portrait=page.locator('img[src^="/squadmates/portraits/"]').first();await expect(portrait).toBeVisible();await expect.poll(()=>portrait.evaluate(i=>i.complete&&i.naturalWidth>0)).toBe(true);
 await page.screenshot({path:evidence+'/next-dashboard-rtl.png',fullPage:true});
 const workflow=page.locator('[data-slot="workflow-card"]').last(); console.log('WORKFLOW',await workflow.innerText());
 const trigger=workflow.getByRole('button');if(await trigger.count()){await trigger.first().click();await expect(page.getByRole('menu')).toBeVisible();await page.keyboard.press('Escape');}
 });
 await scenario('Copied onboarding menu resolves Next static images, opens customization and checks out',async()=>{
 await page.goto(baseUrl+'/menu');await expect(page.getByRole('heading',{name:'Night Griddle',exact:true})).toBeVisible();
 const cards=page.locator('.ob-kiosk img');expect(await cards.count()).toBeGreaterThan(0);
 for(const img of await cards.all()){await img.scrollIntoViewIfNeeded();await expect.poll(()=>img.evaluate(i=>i.complete&&i.naturalWidth>0)).toBe(true);expect(await img.getAttribute('srcset')).not.toContain('[object Object]');}
 console.log('MENU_IMAGES',await cards.evaluateAll(is=>is.map(i=>({src:i.currentSrc,width:i.naturalWidth}))));
 await page.getByRole('button',{name:/^Customise / }).first().click();await expect(page.getByRole('dialog')).toBeVisible();
 const sheetImg=page.getByRole('dialog').locator('img');await expect.poll(()=>sheetImg.evaluate(i=>i.complete&&i.naturalWidth>0)).toBe(true);
 await page.screenshot({path:evidence+'/next-menu-customize.png',fullPage:true});
 await page.getByRole('button',{name:/^Add to order/}).click();await expect(page.getByRole('dialog')).not.toBeVisible();
 await page.getByRole('button',{name:'Place order',exact:true}).click();await expect(page.getByText('Order confirmed',{exact:true})).toBeVisible();
 await page.screenshot({path:evidence+'/next-order-confirmed.png',fullPage:true});
 });
 await scenario('Reduced-motion market deep link hydrates and reaches completed research',async()=>{
 await page.goto(baseUrl+'/market');await expect(page.getByRole('heading',{name:/^Olaya District burger market research/})).toBeVisible();
 await expect(page.getByRole('button',{name:'Build website with these insights'})).toBeVisible();await page.screenshot({path:evidence+'/next-market-reduced.png',fullPage:true});
 });
 await scenario('Reduced-motion website deep link hydrates, loads preview photos and switches device and locale',async()=>{
 await page.goto(baseUrl+'/website');await expect(page.getByRole('heading',{name:'Your website is ready',exact:true})).toBeVisible();
 const frame=page.locator('[data-slot="website-build-frame"]');const imgs=frame.locator('img');expect(await imgs.count()).toBeGreaterThan(0);for(const img of await imgs.all()){await img.scrollIntoViewIfNeeded();await expect.poll(()=>img.evaluate(i=>i.complete&&i.naturalWidth>0)).toBe(true);}
 await page.getByRole('radio',{name:'Mobile',exact:true}).click();await expect(frame).toHaveAttribute('data-device','mobile');await page.getByRole('radio',{name:'العربية',exact:true}).click();await expect(frame).toHaveAttribute('data-frame-locale','ar');
 await page.screenshot({path:evidence+'/next-website-reduced.png',fullPage:true});
 });
 await scenario('Route handler streams synthetic OpenUI, matches executable client catalogue and rejects invalid input',async()=>{
 const {execFileSync}=await import('node:child_process');const expected=JSON.parse(execFileSync(process.execPath,['--input-type=module','--eval','const {getRegisteredComponents}=await import("@tensquads/ui/openui");console.log(JSON.stringify(getRegisteredComponents().map(c=>c.name).sort()))'],{cwd:workdir,encoding:'utf8'}));
 const outcomes=[];for(const locale of ['ar','en']){const res=await fetch(baseUrl+'/api/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({locale,turns:[{role:'user',content:'Synthetic status request'}]})});expect(res.status).toBe(200);const names=JSON.parse(res.headers.get('x-openui-components'));expect(names).toEqual(expected);const body=await res.text();expect(body).toContain('root = Badge("جاهز", "success")');outcomes.push({locale,status:res.status,names,body});}
 for(const payload of [{locale:'ar',turns:[]},{locale:'en',turns:[{role:'assistant',content:'No user'}]}]){const res=await fetch(baseUrl+'/api/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});expect(res.status).toBe(400);outcomes.push({payload,status:res.status,body:await res.text()});}
 await writeFile(evidence+'/next-route-responses.json',JSON.stringify(outcomes,null,2));
 });
 await scenario('Client OpenUI renderer displays route-produced program in a production Next page',async()=>{
 await page.goto(baseUrl+'/generated');await expect(page.getByText('جاهز',{exact:true})).toBeVisible();await page.screenshot({path:evidence+'/next-openui-rendered.png',fullPage:true});
 });
 console.log(JSON.stringify(results,null,2));await writeFile(evidence+'/next-browser-results.json',JSON.stringify({results,allBrowserErrors:errors},null,2));
 if(results.some(r=>r.result!=='pass'))throw new Error('One or more live browser scenarios failed');
 } finally {await browser.close();}
}
