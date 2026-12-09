import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { writeFile } from 'node:fs/promises';
import { chromium, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const require = createRequire(new URL('../apps/preview/package.json', import.meta.url));
const {createServer} = await import(pathToFileURL(require.resolve('vite')).href);
const evidence = '~/.no-mistakes/evidence/01M9CFSXC830K8YPAFMFQ0QHRK';
const results=[];
let browser, server;
async function scenario(name, fn) {
 try { await fn(); results.push({name,result:'pass'}); console.log('PASS '+name); }
 catch(e) { results.push({name,result:'fail',error:e.stack}); console.error('FAIL '+name+'\n'+e.stack); }
 await writeFile(evidence+'/live-results.json', JSON.stringify(results,null,2));
}
try {
 browser = await chromium.launch();
 const context = await browser.newContext({viewport:{width:1440,height:1000}});
 const page = await context.newPage();
 const errors=[]; page.on('pageerror',e=>errors.push(e.message));
 const base='http://127.0.0.1:5187/components/CompetitorMap';
 await scenario('Controlled map and table synchronize details with disclosed demo data',async()=>{
  await page.goto(base+'?locale=en&dir=ltr&theme=light');
  await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
  const map=page.getByRole('region',{name:'Olaya district competitor map',exact:true});
  await expect(map.getByRole('button')).toHaveCount(6);
  await expect(map.getByText('Your spot')).toBeVisible();
  await expect(map.getByText('Olaya District · 2 km')).toBeVisible();
  await expect(map.locator('svg circle')).toHaveCount(1);
  await expect(page.getByText('Demo data',{exact:true})).toHaveCount(2);
  const table=page.getByRole('table',{name:'Olaya district competitors'});
  await map.getByRole('button',{name:'3, Stack & Bun',exact:true}).click();
  await expect(table.getByRole('row',{name:/Stack & Bun/})).toHaveAttribute('aria-selected','true');
  await expect(map.locator('[data-slot="competitor-map-details"]')).toContainText('House Single Burger · SAR 32');
  await table.getByRole('row',{name:/Copper Grill/}).click();
  await expect(map.getByRole('button',{name:'4, Copper Grill',exact:true})).toHaveAttribute('aria-pressed','true');
  await expect(map.locator('[data-slot="competitor-map-details"]')).toContainText('Wagyu Brioche Melt · SAR 48');
  await page.screenshot({path:evidence+'/map-table-en-light.png',fullPage:true,animations:'disabled'});
 });
 await scenario('Keyboard moves focus in number order without selection until Enter or Space, including wrapping',async()=>{
  const map=page.getByRole('region',{name:'Olaya district competitor map',exact:true});
  const pins=map.getByRole('button');
  await pins.nth(0).focus();
  await page.keyboard.press('ArrowRight'); await expect(pins.nth(1)).toBeFocused();
  await expect(pins.nth(3)).toHaveAttribute('aria-pressed','true');
  await page.keyboard.press('Enter'); await expect(pins.nth(1)).toHaveAttribute('aria-pressed','true');
  await page.keyboard.press('End'); await expect(pins.nth(5)).toBeFocused();
  await page.keyboard.press('ArrowDown'); await expect(pins.nth(0)).toBeFocused();
  await page.keyboard.press('Space'); await expect(pins.nth(0)).toHaveAttribute('aria-pressed','true');
  await page.keyboard.press('Home'); await expect(pins.nth(0)).toBeFocused();
  await page.keyboard.press('ArrowUp'); await expect(pins.nth(5)).toBeFocused();
  expect(await pins.evaluateAll(els=>els.filter(e=>e.tabIndex===0).length)).toBe(1);
 });
 await scenario('English and Arabic OpenUI fixtures stay interactive; all locale/theme pages fit 390px and pass accessibility',async()=>{
  for (const locale of ['en','ar']) for (const theme of ['light','dark']) {
   await page.setViewportSize({width:1440,height:1000});
   await page.goto(`${base}?locale=${locale}&dir=${locale==='ar'?'rtl':'ltr'}&theme=${theme}`);
   await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
   const fixture=page.getByRole('region',{name:locale==='en'?'OpenUI fixture':'عينة OpenUI',exact:true});
   await expect(fixture.getByRole('button')).toHaveCount(3);
   await fixture.getByRole('button').nth(2).click();
   await expect(fixture.getByRole('button').nth(2)).toHaveAttribute('aria-pressed','true');
   await expect(fixture.locator('[data-slot="competitor-map-details"]')).toContainText(locale==='en'?'Stack & Bun':'ستاك آند بن');
   await expect(page.getByText(locale==='en'?'Demo data':'بيانات تجريبية',{exact:true})).toHaveCount(2);
   if(locale==='ar'&&theme==='light'){
    const map=page.getByRole('region',{name:'خريطة منافسي حي العليا',exact:true});
    await expect(map.getByRole('button').nth(0)).toHaveAccessibleName('١، غريدل آند كو');
    await map.getByRole('button').nth(0).focus(); await page.keyboard.press('ArrowLeft');
    await expect(map.getByRole('button').nth(1)).toBeFocused();
    await page.keyboard.press('ArrowRight'); await expect(map.getByRole('button').nth(0)).toBeFocused();
    await expect(map).toHaveCSS('direction','rtl');
    const canvas=await map.locator('[data-slot="competitor-map-canvas"]').boundingBox();
    const pin=await map.getByRole('button').nth(0).boundingBox();
    expect(pin.x+pin.width/2).toBeGreaterThan(canvas.x+canvas.width/2);
   }
   const axe=await new AxeBuilder({page}).analyze(); expect(axe.violations).toEqual([]);
   await page.screenshot({path:`${evidence}/page-${locale}-${theme}-1440.png`,fullPage:true,animations:'disabled'});
   await page.setViewportSize({width:390,height:844});
   await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
   await page.screenshot({path:`${evidence}/page-${locale}-${theme}-390.png`,fullPage:true,animations:'disabled'});
  }
  expect(errors).toEqual([]);
 });
 server=await createServer({configFile:false,root:process.cwd()+'/.local-competitor-test',cacheDir:process.cwd()+'/.local-competitor-test/cache',server:{host:'127.0.0.1',port:0,fs:{allow:[process.cwd()]}}});
 await server.listen();
 const url=server.resolvedUrls.local[0];
 await scenario('Real OpenUI renderer applies late null and non-first selection, hides null radius, and preserves subsequent reader interaction',async()=>{
  for(const late of ['null','third']) {
   await page.goto(url);
   const map=page.getByRole('region',{name:'Streamed map'});
   await expect(map.getByRole('button',{name:'1, Synthetic First',exact:true})).toHaveAttribute('aria-pressed','true');
   await page.getByRole('button',{name:late==='null'?'Late null selection':'Late third selection',exact:true}).click();
   await expect(map.locator('svg circle')).toHaveCount(0);
   if(late==='null') { await expect(map.getByRole('button',{pressed:true})).toHaveCount(0); await expect(map.locator('[data-slot="competitor-map-details"]')).toHaveCount(0); }
   else {await expect(map.getByRole('button',{name:'3, Synthetic Third',exact:true})).toHaveAttribute('aria-pressed','true'); await expect(map.getByText('Third fact')).toBeVisible();}
   await page.screenshot({path:`${evidence}/stream-late-${late}.png`,fullPage:true});
   await page.getByRole('button',{name:'Finish stream',exact:true}).click();
   await map.getByRole('button',{name:'2, Synthetic Second',exact:true}).click();
   await expect(map.getByText('Second fact')).toBeVisible();
   await page.getByRole('button',{name:'Append caption',exact:true}).click();
   await expect(map.getByRole('button',{name:'2, Synthetic Second',exact:true})).toHaveAttribute('aria-pressed','true');
   await expect(map.getByText('Second fact')).toBeVisible();
  }
 });
 await scenario('React uncontrolled selection supports custom details and explicitly hidden details',async()=>{
  const map=page.getByRole('region',{name:'React API'});
  await expect(map.getByText('First fact')).toBeVisible();
  await expect(map.locator('svg circle')).toHaveCount(0);
  await page.getByRole('button',{name:'Toggle custom details',exact:true}).click();
  await expect(map.getByText('Custom card: Synthetic First')).toBeVisible();
  await map.getByRole('button',{name:'3, Synthetic Third',exact:true}).click();
  await expect(map.getByText('Custom card: Synthetic Third')).toBeVisible();
  await page.getByRole('button',{name:'Toggle hidden details',exact:true}).click();
  await expect(map.locator('[data-slot="competitor-map-details"]')).toHaveCount(0);
  await map.getByRole('button',{name:'2, Synthetic Second',exact:true}).click();
  await expect(map.getByRole('button',{name:'2, Synthetic Second',exact:true})).toHaveAttribute('aria-pressed','true');
  await expect(map.locator('[data-slot="competitor-map-details"]')).toHaveCount(0);
 });
} finally {await browser?.close(); await server?.close();}
if(results.some(r=>r.result==='fail')) process.exitCode=1;
