import {chromium,expect} from '@playwright/test';
import fs from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M9ECFDBCDFDAVZ1ZGH5GCCXS';
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:390,height:844}});
const records=[];
const log=(scenario,observations)=>records.push({scenario,observations});
try {
 for (const [locale,dir,theme] of [['en','ltr','light'],['ar','rtl','dark']]) {
  await page.goto(`http://127.0.0.1:5187/components/HoursGrid?frame=true&locale=${locale}&dir=${dir}&theme=${theme}`);
  await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
  await page.evaluate(()=>document.fonts.ready);
  const grid=page.locator('[data-slot="hours-grid"]').first();
  const scroll=grid.locator('[data-slot="hours-grid-scroll"]');
  const gap=grid.locator('th[data-gap="true"]').first();
  await expect(gap).toBeInViewport();
  const rect=await scroll.boundingBox(), gapRect=await gap.boundingBox();
  expect(gapRect.x).toBeGreaterThanOrEqual(rect.x-1); expect(gapRect.x+gapRect.width).toBeLessThanOrEqual(rect.x+rect.width+1);
  await page.screenshot({path:`${evidence}/hours-phone-${locale}.png`});
  log(`Preview phone ${locale}`,{scrollLeft:await scroll.evaluate(el=>el.scrollLeft),gapRect,scrollRect:rect,pageY:await page.evaluate(()=>scrollY)});
 }
 for(const dir of ['ltr','rtl']) {
  for(const flag of ['','&optout','&nogap']) {
   await page.goto(`http://127.0.0.1:5189/?dir=${dir}&scrolled${flag}`);
   await page.locator('#mount').focus();
   await page.evaluate(()=>window.scrollTo(0,600));
   await page.keyboard.press('Enter');
   const scroll=page.locator('[data-slot="hours-grid-scroll"]');
   await expect(scroll).toBeVisible();
   if(flag) expect(await scroll.evaluate(el=>el.scrollLeft)).toBe(0);
   else await expect.poll(()=>scroll.evaluate(el=>Math.abs(el.scrollLeft))).toBeGreaterThan(0);
   await expect(page.locator('#mount')).toBeFocused();
   expect(await page.evaluate(()=>scrollY)).toBe(600);
   const initial=await scroll.evaluate(el=>el.scrollLeft);
   await scroll.evaluate(el=>el.scrollLeft=0);
   await page.locator('#update').evaluate(el=>el.click());
   await expect(page.locator('#update')).toHaveText('Update host 1');
   expect(await scroll.evaluate(el=>el.scrollLeft)).toBe(0);
   log(`Mount guards ${dir}${flag}`,{initialScroll:initial,afterUserScrollAndHostUpdate:0,pageY:600,focus:'mount'});
  }
 }
 for(const mode of ['midnight','openui']) {
  for(const end of [0,24]) {
   await page.goto(`http://127.0.0.1:5189/?mode=${mode}&end=${end}`);
   await page.locator('#mount').click();
   const grid=page.locator('[data-slot="hours-grid"]');
   await expect(grid).toBeVisible();
   const rows=grid.locator('[data-slot="hours-grid-row"]');
   const states=await rows.evaluateAll(els=>els.map(row=>Array.from(row.querySelectorAll('[data-slot="hours-grid-cell"]')).map(cell=>({hour:Number(cell.dataset.hour),state:cell.dataset.state}))));
   const hours=[16,17,18,19,20,21,22,23,0,1];
   const expected=hours.map(hour=>({hour,state:hour>=18?'open':'closed'}));
   expect(states[0]).toEqual(expected);expect(states[1]).toEqual(expected);
   const gaps=await grid.locator('th[data-gap="true"]').evaluateAll(els=>els.map(el=>Number(el.dataset.hour)));
   expect(gaps).toEqual([22,23]);
   if(mode==='midnight') {
    expect(states[2]).toEqual(hours.map(hour=>({hour,state:[22,23].includes(hour)?'gap':'closed'})));
    expect(states[3]).toEqual(hours.map(hour=>({hour,state:'open'})));
   }
   await page.setViewportSize({width:1100,height:850});
   await page.screenshot({path:`${evidence}/${mode}-end-${end}.png`});
   log(`${mode} end ${end}`,{rows:states,gapHours:gaps});
  }
 }
 await page.goto('http://127.0.0.1:5189/?mode=labels');
 await page.setViewportSize({width:1440,height:1000});
 await page.locator('#mount').click();
 const steps=page.locator('[data-slot="website-build-frame-step"]');
 await expect(steps).toHaveCount(5);
 const labels=await steps.allTextContents();
 for(const [i,text] of [[0,'Late-night service'],[1,'Location & hours'],[2,'Menu preview']]) {
  expect(labels[i].split(text).length-1).toBe(1);
  expect(await steps.nth(i).locator('.ts-wbf__step-tag').count()).toBe(0);
 }
 await expect(steps.nth(3)).toContainText('Build menu');
 await expect(steps.nth(3).locator('.ts-wbf__step-tag')).toHaveText('Below area average');
 expect(await steps.nth(4).locator('.ts-wbf__step-tag').count()).toBe(0);
 await steps.nth(0).click();
 await expect(steps.nth(0)).toHaveAttribute('aria-expanded','true');
 await expect(page.locator('[data-slot="website-build-frame-why"]')).toContainText('Synthetic research one');
 await steps.nth(0).click();
 await expect(steps.nth(0)).toHaveAttribute('aria-expanded','false');
 await page.screenshot({path:`${evidence}/step-labels.png`,fullPage:true});
 log('Step labels and rail interaction',{labels,duplicateTags:0,distinctTag:'Below area average',whyNote:'opened and dismissed'});
 console.log(JSON.stringify(records,null,2));
} finally {
 await fs.writeFile(`${evidence}/live-observations.json`,JSON.stringify(records,null,2));
 await browser.close();
}
