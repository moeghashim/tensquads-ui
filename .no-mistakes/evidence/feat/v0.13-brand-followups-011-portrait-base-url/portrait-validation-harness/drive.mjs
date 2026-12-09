import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {writeFile,readFile,stat} from 'node:fs/promises';
import {agents} from './app.mjs';
const evidence='~/.no-mistakes/evidence/01M9CXBQ021SQ1HP6QTFEZKNQA';
const report={oracle:'PLAN.md D59 and task 011: 13 named agents, bust below 64px (64/128), full at 64px and above (160/320); one slash; SSR and browser URLs identical; defaults without provider.',exports:[],ssr:[],defaults:[],preview:[]};
const browser=await chromium.launch({headless:true});
const attrs=page=>page.locator('.ts-squadmate__img').evaluateAll(els=>els.map(e=>({alt:e.alt,src:e.getAttribute('src'),srcset:e.getAttribute('srcset'),width:e.width})));
async function decoded(page){await page.locator('.ts-squadmate__img').evaluateAll(async els=>{await Promise.all(els.map(e=>e.decode()));if(els.some(e=>!e.complete||e.naturalWidth===0))throw Error('Broken portrait')});}
try{
 for(const agent of agents)for(const suffix of ['bust-64','bust-128','full-160','full-320']){
 const spec=`@tensquads/ui/squadmates/portraits/${agent}-${suffix}.webp`;
 const file=new URL(import.meta.resolve(spec));assert(file.pathname.includes('/.portrait-validation/package/'));
 const bytes=await readFile(file);assert(bytes.length>0);assert.equal(bytes.subarray(0,4).toString(),'RIFF');
 const res=await fetch(`http://127.0.0.1:5198/crops/${agent}-${suffix}.webp`);assert.equal(res.status,200);assert.equal(res.headers.get('content-type'),'image/webp');assert.deepEqual(Buffer.from(await res.arrayBuffer()),bytes);
 report.exports.push({spec,bytes:bytes.length,http:res.status});
 }
 for(const base of ['/crops','/crops/','/crops///','http://127.0.0.1:5198/crops/','']){
 const url='http://127.0.0.1:5198/ssr?base='+encodeURIComponent(base);
 const ssrContext=await browser.newContext({javaScriptEnabled:false});const ssrPage=await ssrContext.newPage();await ssrPage.goto(url);const before=await attrs(ssrPage);assert(before.length>=55);await ssrContext.close();
 const context=await browser.newContext({deviceScaleFactor:2,viewport:{width:1440,height:1000}});const page=await context.newPage();const errors=[];page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errors.push(m.text())});page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(url);await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');await expect(page.getByRole('region',{name:'OpenUI',exact:true}).locator('img')).toHaveCount(1);await decoded(page);
 const after=await attrs(page);assert.deepEqual(after,before);assert.deepEqual(await page.evaluate(()=>window.hydrationErrors),[]);assert.deepEqual(errors,[]);
 const roster=await page.getByRole('region',{name:'Roster',exact:true}).locator('img').evaluateAll(els=>els.map(e=>({src:e.getAttribute('src'),srcset:e.getAttribute('srcset'),width:e.width,currentSrc:e.currentSrc})));
 for(let a=0;a<agents.length;a++)for(let s=0;s<4;s++){
 const size=[24,63,64,96][s],crop=size<64?'bust':'full',one=size<64?64:160,two=size<64?128:320,prefix=base.replace(/\/+$/,'');
 const item=roster[a*4+s];assert.equal(item.src,`${prefix}/${agents[a]}-${crop}-${one}.webp`);assert.equal(item.srcset,`${prefix}/${agents[a]}-${crop}-${one}.webp 1x, ${prefix}/${agents[a]}-${crop}-${two}.webp 2x`);assert(item.currentSrc.endsWith(`-${two}.webp`));
 }
 for(const [region,src] of [['Nested Avatar',base.replace(/\/+$/,'')+'/pisa-bust-64.webp'],['OpenUI',base.replace(/\/+$/,'')+'/kyoto-full-160.webp'],['Inner provider','/inner/rio-bust-64.webp'],['Sibling provider','/sibling/giza-full-160.webp']])assert.equal(await page.getByRole('region',{name:region,exact:true}).locator('img').getAttribute('src'),src);
 if(base==='/crops///')await page.screenshot({path:evidence+'/packed-ssr-provider.png',fullPage:true});
 await page.getByRole('button',{name:'Change portrait base'}).click();await expect(page.getByRole('region',{name:'Nested Avatar'}).locator('img')).toHaveAttribute('src','/changed/pisa-bust-64.webp');await expect(page.getByRole('region',{name:'OpenUI',exact:true}).locator('img')).toHaveAttribute('src','/changed/kyoto-full-160.webp');await decoded(page);assert.equal(await page.getByRole('region',{name:'Inner provider'}).locator('img').getAttribute('src'),'/inner/rio-bust-64.webp');assert.equal(await page.getByRole('region',{name:'Sibling provider'}).locator('img').getAttribute('src'),'/sibling/giza-full-160.webp');
 report.ssr.push({base,serverImages:before.length,browserImages:after.length,identical:true,hydrationErrors:errors,allRosterUrlsAnd2x:true,nestedAvatarAndOpenUI:true,providerIsolationAndUpdate:true});await context.close();
 }
 for(const bundler of ['vite','webpack']){const page=await browser.newPage({viewport:{width:1200,height:900}});const errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.goto('http://127.0.0.1:5198/'+bundler);await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');await expect(page.locator('.ts-squadmate__img')).toHaveCount(26);await decoded(page);const images=await attrs(page);for(const img of images){assert(!img.src.startsWith('file:'));assert(!img.src.startsWith('/crops'));}assert.equal(new Set(images.map(i=>i.src)).size,26);assert.deepEqual(errors,[]);await page.screenshot({path:evidence+`/client-default-${bundler}.png`,fullPage:true});report.defaults.push({bundler,decodedImages:images.length,errors,sample:images[0]});await page.close()}
 for(const route of ['/components/Squadmate','/components/Avatar','/components/Sidebar','/foundations/mascots']){
 const page=await browser.newPage({viewport:{width:1440,height:1000}});const errors=[];page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errors.push(m.text())});page.on('pageerror',e=>errors.push(String(e)));await page.goto('http://127.0.0.1:5197'+route+'?locale=en&dir=ltr&theme=light');await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');assert(await page.locator('.ts-squadmate__img').count()>0);await decoded(page);const images=await attrs(page);for(const img of images){assert(img.src.startsWith('/squadmates/portraits/'));assert(!img.src.includes('//'));}assert.deepEqual(errors,[]);const name=route.split('/').at(-1).toLowerCase();await page.screenshot({path:evidence+`/preview-${name}.png`,fullPage:true});report.preview.push({route,decodedImages:images.length,errors,sample:images[0]});await page.close();
 }
 console.log(JSON.stringify(report,null,2));await writeFile(evidence+'/portrait-live-results.json',JSON.stringify(report,null,2));
}catch(e){await writeFile(evidence+'/portrait-partial-results.json',JSON.stringify(report,null,2));throw e}finally{await browser.close()}
