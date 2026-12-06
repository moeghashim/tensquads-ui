import {chromium,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const out='~/.no-mistakes/evidence/01M96DE6DN9CZPX04EQJ52K76M';
const browser=await chromium.launch();const page=await browser.newPage({viewport:{width:1440,height:1000}});const report=[];
async function open(port,route,locale='en'){
await page.goto(`http://127.0.0.1:${port}${route}?locale=${locale}&theme=light&dir=${locale==='ar'?'rtl':'ltr'}${route.startsWith('/templates')?'&frame=true':''}`);
await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');await page.evaluate(()=>document.fonts.ready);
await page.evaluate(async()=>{const a=document.getAnimations().filter(a=>a.playState==='running'&&Number.isFinite(a.effect?.getTiming().iterations));await Promise.allSettled(a.map(a=>a.finished));});
}
async function type(selector){return page.locator(selector).first().evaluate(e=>{const s=getComputedStyle(e);return {text:e.textContent.slice(0,180),size:s.fontSize,line:s.lineHeight,weight:s.fontWeight,family:s.fontFamily}});}
try{
for(const [port,state] of [[5198,'before'],[5173,'after']]){
 for(const route of ['/dashboards/home','/templates/settings'])for(const locale of ['en','ar']){
 await open(port,route,locale);const title=await type('.ts-page-header__title');report.push({state,route,locale,title});
 await page.screenshot({path:`${out}/${state}-${route.split('/').pop()}-${locale}-light.png`,fullPage:true});
 if(state==='after')for(const width of [1440,390]){await page.setViewportSize({width,height:1000});const values=await page.locator('.ts-stat-tile__value').evaluateAll(es=>es.map(e=>({text:e.textContent,width:e.clientWidth,scroll:e.scrollWidth})));expect(values.filter(x=>x.scroll>x.width)).toEqual([]);report.push({state,route,locale,width,statValues:values});}await page.setViewportSize({width:1440,height:1000});
 }
 for(const [route,selector] of [['/','.home-hero h1'],['/foundations/guide','.reference-prose p'],['/nodes','.builder-bar h1']]){
 await open(port,route);report.push({state,route,type:await type(selector)});
 if(state==='after')await page.screenshot({path:`${out}/preserved-${route==='/'?'hero':route.split('/').pop()}.png`,fullPage:route!=='/foundations/guide'});
 }
}
for(const route of ['/','/foundations/guide','/nodes']){
 const before=report.find(x=>x.state==='before'&&x.route===route).type;
 const after=report.find(x=>x.state==='after'&&x.route===route).type;
 expect(after).toEqual(before);
}
const response=await page.request.get('http://127.0.0.1:5173/components/PageHeader.md');expect(response.ok()).toBeTruthy();
await writeFile(`${out}/page-header-public.md`,await response.text());
}catch(e){report.push({error:String(e)});throw e;}finally{await writeFile(`${out}/before-after-boundaries.json`,JSON.stringify(report,null,2));await browser.close();}
console.log(JSON.stringify(report,null,2));
