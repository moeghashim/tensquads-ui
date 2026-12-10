import { chromium, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M9EYJFS74NPKP3JYSEMX54GV';
const browser=await chromium.launch();
const results=[];
const shot=async(page,name,locator)=>{await (locator??page).screenshot({path:`${evidence}/${name}.png`,animations:'disabled'});};
async function start(page,path='burgers',locale='en',theme='light') {
 await page.goto(`http://127.0.0.1:5198/templates/onboarding?locale=${locale}&dir=${locale==='ar'?'rtl':'ltr'}&theme=${theme}&frame=true`);
 await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
 const choices=locale==='en'?{burgers:['Late-night smash burgers','Olaya District · open till 3 am','Mid-range (SAR 32–36)'],cafe:['Specialty coffee & matcha café','Cedar Quarter · open from 6 am','Mid-range (SAR 20–24)'],cantina:['Modern Mexican cantina','Palm Promenade · clear Halal & allergen labels','Mid-range (SAR 44–50)']}:{burgers:['برجر سماش لآخر الليل','حي العليا · مفتوح حتى ٣ فجراً','متوسط (٣٢–٣٦ ر.س)']};
 for(const name of choices[path])await page.getByRole('button',{name,exact:true}).click();
 await page.getByRole('button',{name:locale==='en'?'Start market research':'ابدأ دراسة السوق',exact:true}).click();
}
async function run(name,fn){try{await fn();results.push({name,result:'pass'});console.log('PASS',name);}catch(error){results.push({name,result:'fail',error:String(error)});console.error('FAIL',name,error);}}
try{
 await run('normal-motion live feed advances counts, finishes, and alone announces research progress',async()=>{
  const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'no-preference'});const page=await context.newPage();
  try{await page.clock.install();await start(page);const research=page.locator('[data-research-phase="live"]');await expect(research).toBeVisible();
  await expect(research.locator('[aria-live], [role="status"]')).toHaveCount(1);
  await expect(research.locator('.ob-research-stats [aria-live],.ob-research-stats [role="status"]')).toHaveCount(0);
  const initial=await research.locator('[data-slot="activity-feed"]').innerText();await shot(page,'live-feed');
  await page.clock.runFor(900);const later=await research.locator('[data-slot="activity-feed"]').innerText();expect(later).not.toBe(initial);
  await page.clock.runFor(800);await expect(research.locator('[data-slot="activity-feed"]')).toHaveAttribute('data-state','done');
  const finished=await research.locator('[data-slot="activity-feed"]').innerText();expect(finished).toContain('1,240');expect(finished).toContain('54');
  await shot(page,'feed-completed');await page.clock.runFor(600);await expect(page.locator('[data-research-phase="result"]')).toBeVisible();
  results.push({feedInitial:initial,feedLater:later,feedFinished:finished});
  }finally{await context.close();}
 });
 await run('research scatter selection synchronizes table/map; filters exclude selection and recover from zero results',async()=>{
  const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});const page=await context.newPage();
  try{await start(page);await expect(page.locator('[data-research-phase="live"]')).toHaveCount(0);
  const plot=page.locator('[data-slot="scatter-plot"]');await expect(plot).toBeVisible();await expect(plot.getByText('Classic burger price (SAR)',{exact:true})).toBeVisible();await expect(plot.getByText('Rating',{exact:true})).toBeVisible();
  await expect(plot.locator('[data-slot="scatter-plot-highlight"]')).toContainText('Your spot');
  const copper=plot.getByRole('button',{name:/^Copper Grill,/});await copper.focus();await copper.press('Enter');await expect(copper).toHaveAttribute('aria-pressed','true');
  await expect(page.getByRole('table',{name:'District burger competitors'}).getByRole('row',{name:/Copper Grill/})).toHaveAttribute('aria-selected','true');await expect(page.getByRole('button',{name:'4, Copper Grill',exact:true})).toHaveAttribute('aria-pressed','true');
  await shot(page,'research-charts',plot.locator('..').locator('..'));
  const prices=page.locator('section').filter({has:page.getByRole('heading',{name:'Comparable classic burger price',exact:true})});await expect(prices.locator('ol > li')).toHaveCount(7);await expect(prices.locator('[data-slot="bars-highlight-label"]')).toHaveText('You');await expect(prices.locator('[data-slot="bars-target"]')).toHaveCount(7);
  await page.getByRole('radio',{name:'Premium',exact:true}).click();await expect(plot.getByRole('button')).toHaveCount(1);await page.getByRole('switch',{name:'Open now',exact:true}).click();await expect(page.getByText('No competitors match the current filters.',{exact:true})).toBeVisible();await expect(plot.getByRole('button')).toHaveCount(0);await expect(prices.locator('ol > li')).toHaveCount(1);await shot(page,'filters-empty',page.locator('.ob-work-content'));
  await page.getByRole('button',{name:'Clear filters',exact:true}).click();await expect(plot.getByRole('button')).toHaveCount(6);await expect(page.getByRole('table',{name:'District burger competitors'}).getByRole('row')).toHaveCount(7);await expect(plot.getByRole('button',{pressed:true})).toHaveCount(1);
  }finally{await context.close();}
 });
 await run('all three samples carry default and toggled InsightCards to website highlights, tags and why notes; removal persists',async()=>{
 for(const [path,first,third] of [['burgers','gap-late','gap-speed'],['cafe','gap-early','gap-custom'],['cantina','gap-midday','gap-dietary']]){
  const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});const page=await context.newPage();
  try{await start(page,path);let toggles=page.getByRole('button',{name:'Use this',exact:true});await expect(toggles).toHaveCount(3);expect(await toggles.evaluateAll(els=>els.map(e=>e.getAttribute('aria-pressed')))).toEqual(['true','true','false']);await toggles.nth(0).click();await toggles.nth(2).click();
  await page.getByRole('button',{name:'Build website with these insights',exact:true}).click();await expect(page.locator(`[data-applied-gap="${first}"]`)).toHaveCount(0);await expect(page.locator('[data-applied-gap="gap-price"]')).toBeVisible();const highlight=page.locator(`[data-applied-gap="${third}"]`);await expect(highlight).toBeVisible();
  const section=page.locator('[data-slot="website-build-frame-section"][data-section-id="story"]'); await section.getByRole('button').click(); await expect(section.locator('[data-slot="website-build-frame-why"]')).toBeVisible();
  console.log(path,'website highlights',await page.locator('[data-applied-gap]').allTextContents());
  if(path==='burgers'){await expect(section.getByText('18-minute prep & vented packaging',{exact:true})).toBeVisible();await expect(section.locator('[data-slot="website-build-frame-why"]')).toContainText('148 reviews flagged');}
  await shot(page,`website-${path}`,page.locator('[data-slot="website-build-frame"]'));
  await page.getByRole('button',{name:'Back to research',exact:true}).click();toggles=page.getByRole('button',{name:'Use this',exact:true});expect(await toggles.evaluateAll(els=>els.map(e=>e.getAttribute('aria-pressed')))).toEqual(['false','true','true']);await toggles.nth(2).click();await page.getByRole('button',{name:'Build website with these insights',exact:true}).click();await expect(page.locator(`[data-applied-gap="${third}"]`)).toHaveCount(0);
  }finally{await context.close();}
 }
 });
 await run('390px research renders English/Arabic and both themes without document overflow, with localized neutral facts and mirrored plot',async()=>{
 for(const locale of ['en','ar'])for(const theme of ['light','dark']){
  const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});const page=await context.newPage();
  try{await start(page,'burgers',locale,theme);await expect(page.locator('[data-research-phase="result"]')).toBeVisible();await expect(page.locator('.ob-research-stats [aria-live],.ob-research-stats [role="status"]')).toHaveCount(0);
  const plot=page.locator('[data-slot="scatter-plot"]');await plot.scrollIntoViewIfNeeded();const points=plot.getByRole('button');const first=await points.first().boundingBox(),last=await points.last().boundingBox();expect(locale==='ar'?first.x>last.x:first.x<last.x).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  await shot(page,`mobile-charts-${locale}-${theme}`,plot.locator('..'));
  await page.locator('.ob-work-content').evaluate(e=>e.scrollTop=0);await shot(page,`mobile-stats-${locale}-${theme}`);
  const stats=await page.locator('.ob-research-stats').innerText();if(locale==='ar'){expect(stats).toContain(new Intl.NumberFormat('ar-EG-u-nu-arab').format(1240));expect(stats).toContain(new Intl.NumberFormat('ar-EG-u-nu-arab',{style:'currency',currency:'SAR',maximumFractionDigits:0}).format(38));}else expect(stats).toContain('Your target SAR');results.push({locale,theme,stats});
  }finally{await context.close();}
 }
 });
}finally{await browser.close();await writeFile(`${evidence}/live-results.json`,JSON.stringify(results,null,2));}
if(results.some(r=>r.result==='fail'))process.exitCode=1;
