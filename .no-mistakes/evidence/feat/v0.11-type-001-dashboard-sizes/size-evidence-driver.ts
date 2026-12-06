import { writeFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from '@playwright/test';
import { StatTile } from '../packages/ui/src/react/StatTile/StatTile';
import { openPreview, waitForAnimationsToSettle } from './helpers/preview';
const out = '~/.no-mistakes/evidence/01M96952WDFRG00B7DBQT6PXNF';
test('D52 rendered measurements and visual evidence', async ({page}) => {
  const measurements = [];
  for (const theme of ['light', 'dark'] as const) {
    for (const width of [1280, 1440, 1600]) {
      await page.setViewportSize({width,height:900});
      await openPreview(page,{locale:'en',direction:'ltr',theme},'/dashboards/home');
      await waitForAnimationsToSettle(page);
      const tiles = await page.locator('.ts-stat-tile').evaluateAll(els => els.map(el => {
        const label=el.querySelector('.ts-stat-tile__label')!;
        const value=el.querySelector('.ts-stat-tile__value')!;
        const footer=el.querySelector('.ts-stat-tile__footer')!;
        return {label:label.textContent,height:el.getBoundingClientRect().height,labelHeight:label.getBoundingClientRect().height,labelLineHeight:parseFloat(getComputedStyle(label).lineHeight),valueTop:value.getBoundingClientRect().top,footerTop:footer.getBoundingClientRect().top};
      }));
      measurements.push({route:'/dashboards/home',theme,width,tiles});
      expect(tiles.length).toBe(6);
      if(width===1440) for(const tile of tiles) expect(tile.height).toBeLessThanOrEqual(150);
      for(const tile of tiles) expect(tile.labelHeight).toBeCloseTo(tile.labelLineHeight,0);
      for(const tile of tiles) {expect(tile.valueTop).toBeCloseTo(tiles[0].valueTop,0);expect(tile.footerTop).toBeCloseTo(tiles[0].footerTop,0);}
      await page.screenshot({path:`${out}/dashboard-en-${theme}-${width}.png`,fullPage:true,animations:'disabled'});
    }
  }
  for(const route of ['/dashboards/home','/chat','/templates/chat','/components/ApprovalCard']) {
    await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},route);
    const surface=route.startsWith('/templates/')?page.frameLocator('.stage-frame'):page;
    if(route==='/chat'||route==='/templates/chat'){measurements.push({route,approvalCards:await surface.locator('.ts-approval-card').count(),note:'This route uses a plan form, not ApprovalCard.'});continue;}
    await expect(surface.locator('.ts-approval-card').first()).toBeVisible();
    const sizes=await surface.locator('.ts-approval-card').evaluateAll(els=>els.map(el=>Object.fromEntries(['.ts-card__title','.ts-approval-card__content','.ts-approval-card__meta','.ts-approval-card__limit','.ts-approval-card__amount','.ts-approval-card__outcome'].map(selector=>{const part=el.querySelector(selector);return [selector,part?{size:getComputedStyle(part).fontSize,weight:getComputedStyle(part).fontWeight}:null];}))));
    measurements.push({route,sizes});
    for(const size of sizes) {for(const selector of ['.ts-card__title','.ts-approval-card__content']) if(size[selector]) expect(size[selector].size).toBe('14px');for(const selector of ['.ts-approval-card__meta','.ts-approval-card__limit']) if(size[selector]) expect(size[selector].size).toBe('12px');if(size['.ts-card__title'])expect(size['.ts-card__title'].weight).toBe('600');if(size['.ts-approval-card__amount'])expect(size['.ts-approval-card__amount'].weight).toBe('600');}
  }
  await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},'/components/StatTile');
  const cases=[{value:'123456789012',width:'17rem',stacked:true},{value:'123456789012',unit:'SAR',width:'17rem',stacked:true},{value:'42',width:'12rem',stacked:true},{value:'42',width:'17rem',stacked:false},{value:'123456789012',unit:'SAR',width:'30rem',stacked:false}];
  const markup=cases.map(({value,unit,width})=>renderToStaticMarkup(createElement(StatTile,{label:'Revenue',value,unit,series:[3,7,4,9],style:{inlineSize:width,boxSizing:'content-box'}}))).join('');
  for(const dir of ['ltr','rtl']) {
    await page.evaluate(({markup,dir})=>{document.documentElement.dir=dir;document.body.innerHTML=`<main style="padding:24px;display:grid;gap:16px"><h1>Real StatTile: long metrics, unit, narrow and wide containers</h1>${markup}</main>`;},{markup,dir});
    for(const [i,c] of cases.entries()) {
      const tile=page.getByRole('article').nth(i);
      const main=(await tile.locator('.ts-stat-tile__main').boundingBox())!;
      const measure=(await tile.locator('.ts-stat-tile__measure').boundingBox())!;
      const trend=(await tile.getByRole('img').boundingBox())!;
      if(c.stacked){expect(trend.y).toBeGreaterThanOrEqual(measure.y+measure.height);expect(trend.width).toBeCloseTo(main.width,1);}else{expect(trend.y).toBeLessThan(measure.y+measure.height);}
      measurements.push({dir,case:c,main,measure,trend});
    }
    await page.screenshot({path:`${out}/sparkline-boundaries-${dir}.png`,fullPage:true,animations:'disabled'});
  }
  writeFileSync(`${out}/rendered-measurements.json`,JSON.stringify(measurements,null,2));
});
