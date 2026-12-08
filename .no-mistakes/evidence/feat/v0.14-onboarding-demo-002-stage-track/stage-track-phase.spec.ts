import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { writeFile } from 'node:fs/promises';
import { openPreview, waitForAnimationsToSettle, expectNoHorizontalScroll } from './helpers/preview';
const evidence = '~/.no-mistakes/evidence/01M9B3KR42MR0AC87CR8BNGY05';
test('StageTrack controlled stage navigation preserves ordered states and owner details', async ({ page }) => {
 await openPreview(page, {locale:'en', direction:'ltr', theme:'light'}, '/components/StageTrack');
 const track = page.getByRole('region', {name:'Interactive stage track', exact:true});
 const controls = page.getByRole('radiogroup', {name:'Stage', exact:true});
 const labels = ['Idea','Market','Website','Menu','Launch'];
 const owners = ['Petra · Lead','Machu · Market researcher','Angkor · Website builder','Alexandria · Catalog','Rio · Marketing'];
 const titles = ['Getting to know your idea','Researching your market','Building your website','Interactive menu','Ready to launch'];
 const observed = [];
 for (let i=0;i<labels.length;i++) {
  await controls.getByRole('radio', {name:labels[i], exact:true}).click();
  await expect(track.getByRole('listitem', {name:`${labels[i]}, current`,exact:true})).toHaveAttribute('aria-current','step');
  await expect(track.getByRole('heading',{name:titles[i],exact:true})).toBeVisible();
  await expect(track.getByText(owners[i],{exact:true})).toBeVisible();
  const items=track.getByRole('listitem');
  await expect(items).toHaveCount(5);
  for(let j=0;j<5;j++) {
   const status=j<i?'done':j===i?'current':'upcoming';
   await expect(items.nth(j)).toHaveAccessibleName(`${labels[j]}, ${status}`);
   await expect(items.nth(j)).toHaveAttribute('data-state',status);
   await expect(items.nth(j).getByRole('img')).toHaveCount(1);
  }
  await expect(track.locator('[role="img"][data-animated]')).toHaveCount(1);
  observed.push({stage:labels[i],items:await items.evaluateAll(es=>es.map(e=>({name:e.getAttribute('aria-label'),state:e.getAttribute('data-state')})))});
 }
 await controls.getByRole('radio',{name:'Launch',exact:true}).focus();
 await page.keyboard.press('ArrowLeft');
 await expect(controls.getByRole('radio',{name:'Menu',exact:true})).toBeFocused();
 await expect(track.getByRole('listitem',{name:'Menu, current',exact:true})).toHaveAttribute('aria-current','step');
 await waitForAnimationsToSettle(page);
 await track.screenshot({path:`${evidence}/stage-track-menu.png`,animations:'disabled'});
 await writeFile(`${evidence}/navigation.json`,JSON.stringify({observed,keyboard:'ArrowLeft from Launch selects Menu and retains focus'},null,2));
});
test('StageTrack local preview and OpenUI fixture mirror in Arabic and fit mobile in both themes',async({page})=>{
 const observations=[];
 for(const locale of ['en','ar'] as const) for(const theme of ['light','dark'] as const){
  const ar=locale==='ar';
  await page.setViewportSize({width:1440,height:900});
  await openPreview(page,{locale,direction:ar?'rtl':'ltr',theme},'/components/StageTrack');
  await waitForAnimationsToSettle(page);
  const track=page.getByRole('region',{name:ar?'معاينة تفاعلية لمراحل التقدم':'Interactive stage track',exact:true});
  await expect(track.getByRole('listitem',{name:ar?'الموقع، حاليًا':'Website, current',exact:true})).toHaveAttribute('aria-current','step');
  const fixture=page.getByRole('region',{name:ar?'عينة OpenUI':'OpenUI fixture',exact:true});
  await expect(fixture.getByRole('listitem',{name:ar?'السوق، حاليًا':'Market, current',exact:true})).toHaveAttribute('aria-current','step');
  const boxes=await track.getByRole('listitem').evaluateAll(es=>es.map(e=>e.getBoundingClientRect().x));
  for(let i=1;i<boxes.length;i++) expect(ar?boxes[i]<boxes[i-1]:boxes[i]>boxes[i-1]).toBe(true);
  expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);
  await page.screenshot({path:`${evidence}/stage-track-${locale}-${theme}-1440.png`,fullPage:true,animations:'disabled'});
  await expectNoHorizontalScroll(page);
  await expect(track).toBeVisible();
  const bounds=await track.boundingBox();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.x+bounds!.width).toBeLessThanOrEqual(390);
  await page.screenshot({path:`${evidence}/stage-track-${locale}-${theme}-390.png`,fullPage:true,animations:'disabled'});
  observations.push({locale,theme,order:ar?'right to left':'left to right',mobile:'390px, no horizontal page overflow',axe:'no violations',openuiCurrent:ar?'السوق، حاليًا':'Market, current'});
 }
 await writeFile(`${evidence}/layout.json`,JSON.stringify(observations,null,2));
});
