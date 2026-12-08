import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const E='~/.no-mistakes/evidence/01M9AS15P7SVGB9PXT41NND1XX';
const base='http://127.0.0.1:5193/apps/preview/.impeccable/mocks/portrait-avatars/';
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1440,height:1000}});
const results=[]; const errors=[];
page.on('pageerror', e=>errors.push(e.message));
async function go(file,q=''){await page.goto(base+file+'.html'+q); await page.evaluate(()=>document.fonts.ready); await page.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));}
async function shot(name){await page.screenshot({path:`${E}/${name}.png`,fullPage:true});}
async function run(name,fn){if(process.env.QA_MOTION_ONLY&&!name.startsWith('Play each'))return;try{await fn();results.push({name,result:'pass'});}catch(e){results.push({name,result:'fail',error:e.stack});}writeFileSync(`${E}/${process.env.QA_MOTION_ONLY ? "motion-results" : "results"}.json`,JSON.stringify({results,errors},null,2));}
const states=['idle','waiting','planning','running','checking','done','sentback','blocked','escalated','dropped'];
const slugs=['petra','pisa','kyoto','rio','zurich','giza','machu','angkor','delphi','sydney','greenwich','alexandria','venice'];
try {
await run('Navigate the overview and all five comp pages with loaded portraits and locale/theme switches',async()=>{
 await go('index'); await shot('overview');
 for(const file of ['crops','small-sizes','badges','motion','in-context']){
  await page.getByRole('navigation').getByRole('link',{name:new RegExp(file==='small-sizes'?'Small sizes':file==='in-context'?'In context':file,'i')}).click();
  await page.evaluate(()=>document.fonts.ready); await page.locator('img').evaluateAll(is=>Promise.all(is.map(i=>i.decode())));
  assert.equal(await page.locator('h1').count(),1);
  await shot(file);
  await page.locator('#pa-locale').click(); assert.equal(await page.locator('html').getAttribute('dir'),'rtl');
  await page.locator('#pa-theme').click(); assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  await page.locator('#pa-locale').click(); await page.locator('#pa-theme').click();
 }
 assert.deepEqual(errors,[]);
});
await run('Inspect all 13 head/bust/full crops and both small-size options at specified sizes',async()=>{
 await go('crops');
 const specimens=await page.locator('.pa-av').evaluateAll(es=>es.map(e=>({...e.dataset,loaded:!!e.querySelector('img')?.naturalWidth})));
 for(const slug of slugs) for(const size of [20,24,32,40,48,64,96,160]){
  assert(specimens.some(s=>s.slug===slug&&+s.size===size&&s.loaded),`${slug} ${size} missing`);
  for(const crop of size<64?['head','bust']:['full'])assert(specimens.some(s=>s.slug===slug&&+s.size===size&&s.crop===crop),`${slug} ${size} ${crop} missing`);
 }
 await go('small-sizes');
 for(const opt of ['a','b']) for(const size of [64,96,160]) assert(await page.locator(`.pa-av[data-option="${opt}"][data-size="${size}"]`).count());
 await shot('small-sizes');
 await go('crops','?locale=ar&theme=dark'); await shot('crops-ar-dark');
});
await run('Review all ten state badges at 20–160 px, including minimum-size specimens',async()=>{
 await go('badges');
 for(const state of states)for(const size of [20,24,32,40,48,64,96,160]){
  const av=page.locator(`.pa-av[data-state="${state}"][data-size="${size}"]`).first();
  assert.equal(await av.count(),1,`${state} ${size}`);
  assert(await av.getAttribute('aria-label'));
  if(['planning','done','blocked','escalated','dropped'].includes(state)) assert.equal(await av.locator('.pa-av__badge').count(),1);
 }
 await shot('badges'); await go('badges','?locale=ar&theme=dark'); await shot('badges-ar-dark');
});
await run('Play each state, replay Done, pause, and enforce badge-only and reduced-motion guards',async()=>{
 await go('motion');
 const animations=await page.locator('.pa-av[data-animated]').evaluateAll(es=>es.map(e=>({state:e.dataset.state,size:+e.dataset.size,animations:e.getAnimations({subtree:true}).map(a=>({target:a.effect.target.classList.value,timing:a.effect.getTiming(),state:a.playState}))})));
 for(const state of states)assert(animations.some(a=>a.state===state&&a.size>24&&a.animations.length),state+' animation missing');
 for(const a of animations.filter(a=>a.size<=24))assert(a.animations.every(x=>!x.target.includes('pa-av__motion')),'small portrait moves');
 for(const state of ['idle','waiting','dropped'])for(const a of animations.filter(a=>a.state===state&&a.size>24)){
  const motion=a.animations.find(x=>x.target.includes('pa-av__motion')); assert(motion.timing.duration>=3000&&motion.timing.duration<=7000);
 }
 for(const state of ['running','checking'])for(const a of animations.filter(a=>a.state===state&&a.size>24)){
  const motion=a.animations.find(x=>x.target.includes('pa-av__motion')); assert(motion.timing.duration>=500&&motion.timing.duration<=1600);
 }
 await page.locator('#pa-replay').click();
 const done=await page.locator('.pa-av[data-state="done"] .pa-av__motion').first().evaluate(e=>Promise.all(e.getAnimations().map(async a=>{await a.finished;return {playState:a.playState,iterations:a.effect.getTiming().iterations};})));
 assert(done.length&&done.every(a=>a.playState==='finished'&&a.iterations===1));
 await page.locator('#pa-pause').click(); assert.equal(await page.locator('#pa-pause').getAttribute('aria-pressed'),'true');
 await page.waitForFunction(()=>document.getAnimations().every(a=>a.playState==='paused'||a.playState==='finished')); 
 await shot('motion-paused');
 await page.locator('#pa-pause').click();
 await page.locator('#pa-reduce').click(); assert.equal(await page.locator('#pa-reduce').getAttribute('aria-pressed'),'true'); await page.waitForFunction(()=>document.getAnimations().length===0); await shot('motion-reduced');
 await page.locator('#pa-reduce').click(); await page.waitForFunction(()=>document.getAnimations().length>0);
 await page.emulateMedia({reducedMotion:'reduce'}); await page.waitForFunction(()=>document.getAnimations().length===0);
 await page.emulateMedia({reducedMotion:'no-preference'});
 writeFileSync(`${E}/motion-runtime.json`,JSON.stringify({animations,done},null,2));
});
await run('View six contexts at 1440/390 px in en/ar and light/dark; compare Head/Bust and A/B; one waterfall performer',async()=>{
 for(const width of [1440,390])for(const locale of ['en','ar'])for(const theme of ['light','dark']){
  await page.setViewportSize({width,height:1000}); await go('in-context',`?locale=${locale}&theme=${theme}`);
  assert.equal(await page.locator('html').getAttribute('dir'),locale==='ar'?'rtl':'ltr');
  assert.equal(await page.locator('h2').count(),6);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'page overflow');
  const active=await page.locator('.pa-mock-wf:visible').evaluateAll(es=>es.map(e=>[...e.querySelectorAll('.pa-av')].filter(a=>a.getAnimations({subtree:true}).some(x=>x.playState==='running')).map(a=>a.dataset.state)));
  assert(active.length&&active.every(a=>a.length===1&&a[0]==='running'));
  await shot(`context-${width}-${locale}-${theme}`);
 }
 await page.locator('#pa-crop-head').click(); assert.equal(await page.locator('#pa-crop-head').getAttribute('aria-pressed'),'true'); assert.equal(await page.locator('.pa-av[data-crop="bust"]').count(),0);
 await page.locator('#pa-crop-bust').click(); assert.equal(await page.locator('.pa-av[data-crop="head"]').count(),0);
 await page.locator('#pa-opt-b').click(); assert.equal(await page.locator('.pa-ctx-col--a:visible').count(),0); assert.equal(await page.locator('.pa-ctx-col--b:visible').count(),6);
 await page.locator('#pa-opt-both').click(); assert.equal(await page.locator('.pa-ctx-col--a:visible').count(),6);
 await shot('context-390-ar-dark-both');
});
} finally {await browser.close();}
console.log(JSON.stringify({results,errors},null,2));
process.exitCode=results.some(r=>r.result==='fail')?1:0;
