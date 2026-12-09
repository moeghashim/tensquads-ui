import { chromium, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M9EBP3460MWA0BA5DEDMBVKH';
const browser=await chromium.launch();
const context=await browser.newContext({viewport:{width:1440,height:800}});
const page=await context.newPage();
const results=[]; const errors=[];
page.on('pageerror',e=>errors.push(String(e)));
const cases=[...['tiny','large','negative','cross','equal','zero'].map(name=>({name,dir:'ltr',explicit:false})),...['ltr','rtl'].flatMap(dir=>[false,true].map(explicit=>({name:'narrow',dir,explicit})))];
try {
 for(const item of cases){
  const id=`${item.name}-${item.dir}-${item.explicit?'explicit':'auto'}`;
  await page.goto(`http://127.0.0.1:5197/?case=${item.name}&dir=${item.dir}&explicit=${Number(item.explicit)}`);
  const plot=page.getByRole('region',{name:'Scale validation'});
  await expect(plot).toBeVisible();
  await page.evaluate(()=>document.fonts.ready);
  const points=plot.getByRole('button');await expect(points).toHaveCount(2);
  const state=await plot.evaluate(root=>{
   const box=el=>{const r=el.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,width:r.width,height:r.height}};
   return {ticksX:[...root.querySelectorAll('.ts-scatter-plot__x-tick')].map(el=>({value:Number(el.textContent),...box(el)})),ticksY:[...root.querySelectorAll('.ts-scatter-plot__y-tick')].map(el=>({value:Number(el.textContent),...box(el)})),points:[...root.querySelectorAll('button')].map(box), highlight:box(root.querySelector('[data-slot="scatter-plot-highlight"]')), invalid:[...root.querySelectorAll('*')].flatMap(el=>[...el.attributes].filter(a=>/NaN|Infinity/.test(a.value)).map(a=>a.value))};
  });
  expect(state.invalid).toEqual([]);
  for(const ticks of [state.ticksX,state.ticksY]){
   expect(ticks.length).toBeGreaterThanOrEqual(2);
   ticks.forEach((t,i)=>{expect(Number.isFinite(t.value)).toBe(true);if(i)expect(t.value).toBeGreaterThan(ticks[i-1].value);if(item.explicit){expect(t.value).toBeGreaterThanOrEqual(1e12);expect(t.value).toBeLessThanOrEqual(1e12+1);}});
  }
  const [low,high]=state.points;
  if(!['equal','zero'].includes(item.name)){
   expect(item.dir==='rtl'?low.x-high.x:high.x-low.x).toBeGreaterThan(24);
   expect(low.y-high.y).toBeGreaterThan(24);
   expect(state.highlight.x).toBeGreaterThan(Math.min(low.x,high.x));
   expect(state.highlight.x).toBeLessThan(Math.max(low.x,high.x));
   expect(state.highlight.y).toBeGreaterThan(high.y);expect(state.highlight.y).toBeLessThan(low.y);
  } else {expect(low.x).toEqual(high.x);expect(low.y).toEqual(high.y);}
  await points.first().focus();await page.keyboard.press(item.dir==='rtl'?'ArrowLeft':'ArrowRight');await expect(points.nth(1)).toBeFocused();await page.keyboard.press('Enter');await expect(points.nth(1)).toHaveAttribute('aria-pressed','true');await expect(plot.locator('[data-slot="scatter-plot-detail"]')).toContainText('High');
  await page.screenshot({path:`${evidence}/${id}.png`,fullPage:true,animations:'disabled'});
  results.push({id,result:'pass',state});
 }
 expect(errors).toEqual([]);
 await writeFile(`${evidence}/scale-results.json`,JSON.stringify({surface:'real ScatterPlot React component in a disposable Vite consumer at localhost:5197',oracle:'Finite increasing axis values; distinct ordered input coordinates must produce distinct ordered point positions, midpoint inside endpoints; explicit ticks stay within supplied endpoints; equal data still gives multiple ticks; keyboard selection remains usable.',results,errors},null,2));
 console.log(JSON.stringify(results.map(({id,result,state})=>({id,result,ticksX:state.ticksX.map(t=>t.value),ticksY:state.ticksY.map(t=>t.value),points:state.points,highlight:state.highlight})),null,2));
} catch(e){await page.screenshot({path:`${evidence}/failure.png`,fullPage:true}).catch(()=>{});await writeFile(`${evidence}/failure.txt`,String(e));console.error(e);process.exitCode=1;} finally {await context.close();await browser.close();}
