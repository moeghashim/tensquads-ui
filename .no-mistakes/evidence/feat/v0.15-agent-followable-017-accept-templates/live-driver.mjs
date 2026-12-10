import { chromium, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M9FHVEFGQ9TNASSNYA5SXN33';
const browser=await chromium.launch();
const results=[];
const page=await browser.newPage({viewport:{width:1440,height:900}});
const base='http://127.0.0.1:5187';
async function open(path){await page.goto(base+path);await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');}
async function shot(name){await page.screenshot({path:`${evidence}/${name}.png`,fullPage:true});}
async function scenario(name,fn){try{const detail=await fn();results.push({name,result:'pass',detail});console.log('PASS',name);}catch(e){results.push({name,result:'fail',error:String(e)});console.log('FAIL',name,String(e));await shot('failure-'+results.length);}}
const prompts={en:[['Set status','Set status of 1 selected product to Live','Set status of 2 selected products to Live'],['Change price','Add SAR 10 to the price of 1 selected product','Add SAR 10 to the price of 2 selected products'],['Delete','Delete 1 selected product from the catalog','Delete 2 selected products from the catalog']],ar:[['تعيين الحالة','تعيين حالة منتج واحد إلى نشط','تعيين حالة ٢ منتجات إلى نشط'],['تغيير السعر','إضافة ١٠ ر.س. إلى سعر منتج واحد','إضافة ١٠ ر.س. إلى سعر ٢ منتجات'],['حذف','حذف منتج واحد من الكتالوج','حذف ٢ منتجات من الكتالوج']]};
try{
await scenario('Localized agent bulk actions refuse without approval and preserve catalog',async()=>{
 const records=[];
 for(const locale of ['en','ar']){
  await open(`/templates/products?locale=${locale}&theme=${locale==='ar'?'dark':'light'}&frame=true`);
  const grid=page.getByRole('grid',{name:locale==='ar'?'المنتجات':'Products',exact:true});await expect(grid).toBeVisible();
  const rows=grid.locator('tbody tr[data-row-id]');
  await grid.locator('[data-row-id="p-01"] [role="checkbox"]').first().click();
  const bar=page.locator('[data-slot="record-table-selection-bar"]');
  for(const [label,one]of prompts[locale])await expect(bar.getByRole('button',{name:label,exact:true})).toHaveAttribute('data-agent-confirm',one);
  await grid.locator('[data-row-id="p-04"] [role="checkbox"]').first().click();
  for(const [label,,two]of prompts[locale])await expect(bar.getByRole('button',{name:label,exact:true})).toHaveAttribute('data-agent-confirm',two);
  const before=await rows.allTextContents();
  await page.evaluate(async()=>{const{createAgent}=await import('/phase-agent.js');window.phaseAgent=createAgent();});
  await expect.poll(()=>page.evaluate(()=>window.phaseAgent.snapshot().length)).toBeGreaterThan(0);
  for(const[label,,confirmation]of prompts[locale]){
   const result=await page.evaluate(label=>window.phaseAgent.act({steps:[{ref:label,action:'press'}]}),label);
   expect(result.ok).toBe(false);expect(result.error.message).toMatch(/needs a person/i);
   expect(await rows.allTextContents()).toEqual(before);
   records.push({locale,label,confirmation,result,rowsUnchanged:true});
  }
  await shot(`products-${locale}-guarded`);
 }
 return records;
});
await scenario('Approved bulk price and status affect selected rows only; human clicks remain usable',async()=>{
 await open('/templates/products?locale=en&theme=light&frame=true');
 const grid=page.getByRole('grid',{name:'Products',exact:true});await expect(grid).toBeVisible();
 const row=id=>grid.locator(`[data-row-id="${id}"]`);
 await row('p-01').getByRole('checkbox').first().click();await row('p-04').getByRole('checkbox').first().click();
 const unaffected=await row('p-02').textContent();
 await expect(row('p-01').locator('[data-col="price"]')).toContainText('890.00');
 await expect(row('p-04').locator('[data-col="price"]')).toContainText('480.00');
 await expect(row('p-04').locator('[data-col="status"]')).toContainText('Out of stock');
 await page.evaluate(async()=>{const{createAgent}=await import('/phase-agent.js');window.approvals=[];window.phaseAgent=createAgent({allow:step=>{window.approvals.push(step.confirm);return true;}});});
 const outcome=await page.evaluate(async()=>({price:await window.phaseAgent.act({steps:[{ref:'Change price',action:'press'}]}),status:await window.phaseAgent.act({steps:[{ref:'Set status',action:'press'}]})}));
 expect(outcome.price.ok).toBe(true);expect(outcome.status.ok).toBe(true);
 await expect(row('p-01').locator('[data-col="price"]')).toContainText('900.00');
 await expect(row('p-04').locator('[data-col="price"]')).toContainText('490.00');
 await expect(row('p-04').locator('[data-col="status"]')).toContainText('Live');
 expect(await row('p-02').textContent()).toBe(unaffected);
 const approvals=await page.evaluate(()=>window.approvals);expect(approvals).toEqual([prompts.en[1][2],prompts.en[0][2]]);
 await page.getByRole('button',{name:'Change price',exact:true}).click();
 await expect(row('p-01').locator('[data-col="price"]')).toContainText('910.00');
 await expect(row('p-04').locator('[data-col="price"]')).toContainText('500.00');
 expect(await row('p-02').textContent()).toBe(unaffected);
 await shot('products-approved');return{outcome,approvals,selectedPrices:[910,500],unselectedPrice:640,unselectedUnchanged:true};
});
await scenario('Team board reply and phone timeline close controls render and dismiss',async()=>{
 await page.setViewportSize({width:1440,height:900});await open('/templates/team-board?locale=en&theme=light&frame=true');
 const reply=page.getByRole('button',{name:'Reply',exact:true}).first();await reply.click();
 const cancel=page.getByRole('button',{name:'Cancel reply',exact:true});await expect(cancel).toBeVisible();
 await expect(cancel.locator('svg')).toBeVisible();await shot('team-board-reply');await cancel.click();await expect(cancel).toHaveCount(0);
 await page.setViewportSize({width:390,height:844});
 await page.getByRole('radio',{name:/Live work/}).click();
 await page.getByRole('button',{name:/Timeline: Reconcile Mada settlement batch/}).click();
 const dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();
 const close=dialog.getByRole('button',{name:'Close run timeline',exact:true});await expect(close.locator('svg')).toBeVisible();
 await shot('team-board-phone-timeline');await close.click();await expect(dialog).toHaveCount(0);
 return{replyDismissed:true,timelineDismissed:true};
});
await scenario('Workflow builder public more icon opens keyboard-operable actions',async()=>{
 await page.setViewportSize({width:1000,height:900});await page.goto('http://127.0.0.1:5188/nodes?locale=en&theme=light');await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
 const trigger=page.getByRole('button',{name:'Workflow actions',exact:true});await expect(trigger.locator('svg')).toBeVisible();
 await trigger.focus();await page.keyboard.press('Enter');await expect(page.getByRole('menu')).toBeVisible();
 await expect(page.getByRole('menuitem',{name:'Watch Petra build',exact:true})).toBeVisible();await expect(page.getByRole('menuitem',{name:'Watch Petra build',exact:true})).toBeFocused();await shot('workflow-actions');
 await page.keyboard.press('Escape');await expect(page.getByRole('menu')).toHaveCount(0);await expect(trigger).toBeFocused();return{menuOpened:true,escapeRestoredFocus:true};
});
await scenario('Public Markdown twins expose amended template and component contracts',async()=>{
 const contracts={
 '/templates/products.md':['initialProducts','draftDescription','descState','data-agent-confirm','Change price'],
 '/templates/team-board.md':['threadTitle','Hand-built local glyphs','surface-elevated'],
 '/nodes.md':['Hand-built local glyphs','pause','more'],
 '/templates/chat.md':['ChatUserMessage','ChatAssistantMessage','ChatWorking','ChatError','useChat'],
 '/templates/onboarding.md':['View completed research','aria-live="off"','ob-petra-dock'],
 '/components/AgentRun.md':['AgentRunAction','retry'],
 '/components/AvatarStack.md':['AvatarStackItem','--ts-avatar-stack-ring'],
 '/components/CompetitorMap.md':['empty','places','min(1)'],
 '/components/ScatterPlot.md':['empty','points','[0, 10]'],
 '/components/RunWaterfall.md':['From 400 px to below 704 px','At 704 px and above','RunWaterfallStepDetail'],
 '/components/Squadmate.md':['characterName(imageId)','shownRoleTag(imageId)','Market researcher']};
 const outputs=[];
 for(const[path,terms]of Object.entries(contracts)){const response=await page.request.get(base+path);expect(response.status()).toBe(200);expect(response.headers()['content-type']).toContain('text/markdown');const body=await response.text();for(const term of terms)expect(body,`${path}: ${term}`).toContain(term);const file='published-'+path.slice(1).replaceAll('/','-');await writeFile(`${evidence}/${file}`,body);outputs.push({path,status:response.status(),contentType:response.headers()['content-type'],file});}
 await open('/components/RunWaterfall?locale=en&theme=light');await page.getByRole('heading',{name:'Layout and responsive behaviour',exact:true}).scrollIntoViewIfNeeded();await shot('runwaterfall-documentation');return outputs;
});
await scenario('RunWaterfall selected detail preserves selection across 399/400/703/704 px boundaries',async()=>{
 await page.setViewportSize({width:1440,height:900});await open('/components/RunWaterfall?locale=en&theme=light');
 const host=page.locator('.ts-waterfall-host').first();const seen=[];
 for(const[width,mode]of [[399,'bottom-sheet'],[400,'side-sheet'],[703,'side-sheet'],[704,'inline']]){
  await host.evaluate((el,width)=>{el.style.width=`${width}px`;el.style.maxWidth='none';},width);
  await expect(host).toHaveAttribute('data-detail-mode',mode);
  const selected=host.locator('[aria-selected="true"]');await expect(selected).toHaveCount(1);
  const title=await selected.textContent();
  if(mode==='inline')await expect(host.locator('[data-slot="run-waterfall-detail"]')).toBeVisible();else await expect(page.locator(`[data-sheet-kind="${mode}"]`)).toBeVisible();
  seen.push({width,mode,selected:title});await shot(`runwaterfall-${width}`);
 }
 expect(new Set(seen.map(x=>x.selected)).size).toBe(1);return seen;
});
}finally{await browser.close();await writeFile(`${evidence}/live-results.json`,JSON.stringify(results,null,2));}
if(results.some(x=>x.result==='fail'))process.exitCode=1;
