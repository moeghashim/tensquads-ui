import { chromium, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {writeFile,readFile} from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M9E6JAE75MZYN9JXE1AADE1Y';
const browser=await chromium.launch();
const context=await browser.newContext({viewport:{width:1440,height:1000}});
const page=await context.newPage();
const results=[];
const errors=[];page.on('pageerror',e=>errors.push(e.message));
async function scenario(name,run){if(process.env.SCENARIO && name!==process.env.SCENARIO)return;try{const detail=await run();results.push({name,result:'pass',detail});console.log(name,JSON.stringify(detail));}catch(e){results.push({name,result:'fail',error:e.stack});console.log(name,e.stack);}}
const feed=()=>page.locator('[data-slot="activity-feed"]').first();
async function render(props){await page.evaluate(p=>window.renderFeed(p),props);await expect(feed()).toHaveAttribute('aria-label',props.heading);}
async function shot(name){await page.screenshot({path:`${evidence}/${name}.png`,fullPage:true});}
const steps=[{id:'map',label:'Mapping nearby competitors',state:'done',count:6,countLabel:'places',detail:'Synthetic district, 2 km radius'},{id:'reviews',label:'Reading customer reviews',state:'running',count:840,countLabel:'reviews'},{id:'hours',label:'Checking opening hours',state:'queued'}];
try{
await scenario('gallery-progression-reset',async()=>{
 await page.goto('http://127.0.0.1:5196/components/ActivityFeed?locale=en&dir=ltr&theme=light');
 await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
 const f=page.getByRole('region',{name:'Interactive activity feed',exact:true});const live=f.getByRole('status');
 await expect(f.locator('[data-slot="activity-feed-state"]')).toHaveText(['Done','Running','Queued']);
 await expect(live).toHaveText('');await expect(f.locator('[aria-live="polite"]')).toHaveCount(1);
 await expect(f.getByRole('img',{name:/Machu/})).toBeVisible();
 const advance=page.getByRole('button',{name:'Advance next step',exact:true});
 await advance.focus();await page.keyboard.press('Enter');await expect(live).toHaveText('Reading customer reviews: Done');
 const completed=await live.textContent();await page.getByRole('button',{name:'Reset',exact:true}).click();await expect(live).toHaveText('');
 await advance.click();await expect(live).toHaveText('Reading customer reviews: Done');
 await advance.click();await expect(f).toHaveAttribute('data-state','done');await expect(live).toHaveText('Checking opening hours: Done');
 await shot('gallery-completed-en');
 return {initialStates:['Done','Running','Queued'],completion:completed,afterReset:'',repeatCompletion:completed,finalAnnouncement:await live.textContent(),finalState:await f.getAttribute('data-state')};
});
await page.goto('http://127.0.0.1:5197');await page.waitForFunction(()=>window.ready===true);
await scenario('host-counts-silent',async()=>{
 await render({heading:'Synthetic host feed',steps,squadmate:'machu'});
 const live=feed().getByRole('status');await expect(live).toHaveText('');
 await page.evaluate(()=>{window.liveMutations=[];new MutationObserver(m=>window.liveMutations.push(...m.map(x=>x.target.textContent))).observe(document.querySelector('[data-slot="activity-feed-live"]'),{childList:true,subtree:true,characterData:true});});
 const updated=steps.map(s=>s.id==='reviews'?{...s,count:1240}:s);
 await render({heading:'Synthetic host feed',steps:updated,squadmate:'machu'});
 await expect(feed().locator('.ts-motion-rolling-text').nth(1)).toHaveText('1,240');
 await expect(live).toHaveText('');await expect(feed().locator('[aria-live="polite"]')).toHaveCount(1);
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 expect(await page.evaluate(()=>window.liveMutations)).toEqual([]);
 await shot('host-count-only');
 await render({heading:'Synthetic queued feed',steps:[{id:'single',label:'No optional data',state:'queued'}]});
 await expect(feed()).toHaveAttribute('data-state','queued');await expect(feed().locator('[data-slot="activity-feed-count"]')).toHaveCount(0);await expect(feed().locator('[data-slot="activity-feed-squadmate"]')).toHaveCount(0);
 return {countBefore:'840',countAfter:'1,240',countUpdateLiveRegionMutations:[],politeRegions:1,optionalFieldsOmitted:'readable queued step, no count or portrait'};
});
await scenario('reduced-motion',async()=>{
 await render({heading:'Reduced motion feed',steps,squadmate:'machu'});
 const active=await feed().evaluate(e=>e.getAnimations({subtree:true}).filter(a=>a.playState==='running').length);expect(active).toBeGreaterThan(0);
 await page.emulateMedia({reducedMotion:'reduce'});
 await expect.poll(()=>feed().evaluate(e=>e.getAnimations({subtree:true}).filter(a=>a.playState==='running').length)).toBe(0);
 await render({heading:'Reduced motion feed',steps:steps.map(s=>({...s,count:1240})),squadmate:'machu'});
 await expect(feed().locator('[data-slot="activity-feed-state"]')).toHaveText(['Done','Running','Queued']);
 await expect.poll(()=>feed().evaluate(e=>e.getAnimations({subtree:true}).filter(a=>a.playState==='running').length)).toBe(0);
 await shot('reduced-motion');await page.emulateMedia({reducedMotion:'no-preference'});
 return {runningAnimationsBefore:active,runningAnimationsWithPreference:0,labels:['Done','Running','Queued'],countsReadable:true};
});
await scenario('localized-mobile-layout',async()=>{
 const checks=[];
 for(const locale of ['en','ar'])for(const theme of ['light','dark']){
 await page.setViewportSize({width:390,height:1000});
 await page.goto(`http://127.0.0.1:5196/components/ActivityFeed?locale=${locale}&dir=${locale==='ar'?'rtl':'ltr'}&theme=${theme}`);
 await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
 await expect(page.locator('html')).toHaveAttribute('dir',locale==='ar'?'rtl':'ltr');
 const f=feed();await expect(f.locator('.ts-motion-rolling-text').nth(1)).toHaveText(locale==='ar'?'٨٤٠':'840');
 const violations=(await new AxeBuilder({page}).analyze()).violations;expect(violations).toEqual([]);
 const size=await page.evaluate(()=>({content:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth}));expect(size.content).toBeLessThanOrEqual(size.viewport);
 await shot(`gallery-${locale}-${theme}-390`);checks.push({locale,theme,...size,axeViolations:violations.length});
 }
 await page.goto('http://127.0.0.1:5197');await page.waitForFunction(()=>window.ready===true);
 await page.evaluate(()=>{document.documentElement.lang='ar';document.documentElement.dir='rtl';document.documentElement.dataset.theme='dark';});
 await render({heading:'سجل البحث المباشر',locale:'ar',steps:[{id:'long',label:'قراءةالتقييمات'.repeat(18),state:'running',detail:'تفاصيل طويلة عن المنافسين وتقييمات العملاء وساعات العمل في الحي '.repeat(5),count:1240,countLabel:'تقييمًا'}]});
 await expect(feed().locator('.ts-motion-rolling-text')).toHaveText('١٬٢٤٠');
 const bounds=await feed().evaluate(e=>({content:e.scrollWidth,viewport:e.clientWidth,document:document.documentElement.scrollWidth}));expect(bounds.content).toBeLessThanOrEqual(bounds.viewport);expect(bounds.document).toBeLessThanOrEqual(390);
 await shot('host-long-arabic-390');return {gallery:checks,longUnbrokenArabic:bounds,formattedCount:'١٬٢٤٠'};
});
await scenario('openui-partial-stream',async()=>{
 await page.setViewportSize({width:800,height:1000});
 const snapshots=[];
 for(const locale of ['en','ar']){
 await page.evaluate(l=>{document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr';},locale);
 const fixture=await readFile(`packages/ui/src/react/ActivityFeed/ActivityFeed.fixture.${locale}.txt`,'utf8');
 await page.evaluate(({s,l})=>window.renderStream(s,l,true),{s:fixture,l:locale});
 await expect(feed().locator('[data-slot="activity-feed-step"]')).toHaveCount(3);
 const labels=await feed().locator('[data-slot="activity-feed-label"]').allTextContents();
 const partial=`root = ActivityFeed(${JSON.stringify(locale==='en'?'Live research feed':'سجل البحث المباشر')}, [{"id":"map","label":"unfinished replacement","state":"done"},{"id":"reviews"`;
 await page.evaluate(({s,l})=>window.renderStream(s,l,true),{s:partial,l:locale});
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 await expect(feed().locator('[data-slot="activity-feed-label"]')).toHaveText(labels);
 const complete=`root = ActivityFeed(${JSON.stringify(locale==='en'?'Live research feed':'سجل البحث المباشر')}, [{"id":"map","label":${JSON.stringify(labels[0])},"state":"done"},{"id":"reviews","label":${JSON.stringify(labels[1])},"state":"done","count":1240},{"id":"hours","label":${JSON.stringify(labels[2])},"state":"running"}], "machu")`;
 await page.evaluate(({s,l})=>window.renderStream(s,l,false),{s:complete,l:locale});
 await expect(feed().locator('[data-slot="activity-feed-state"]')).toHaveText(locale==='en'?['Done','Done','Running']:['تم','تم','قيد العمل']);
 await expect(feed().getByRole('status')).toHaveText(`${labels[1]}: ${locale==='en'?'Done':'تم'}`);
 await shot(`openui-${locale}-updated`);snapshots.push({locale,retainedLabels:labels,afterCompletion:await feed().getByRole('status').textContent()});
 }
 expect(await page.evaluate(()=>window.streamErrors.flat())).toEqual([]);return {snapshots,rendererErrors:[]};
});
}finally{await browser.close();await writeFile(`${evidence}/${process.env.SCENARIO?'stream-results':'live-results'}.json`,JSON.stringify({oracle:'Task 006 acceptance criteria and R1 reset regression. Public React and OpenUI interfaces on localhost with synthetic inputs.',results,pageErrors:errors},null,2));}
process.exitCode=results.some(r=>r.result==='fail')?1:0;
