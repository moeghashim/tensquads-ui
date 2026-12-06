import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
const root=process.cwd(), out='~/.no-mistakes/evidence/01M96BR0GY60BTPDCW9ERRS9SF';
const require=createRequire(path.join(root,'package.json'));
const {chromium,expect}=require('@playwright/test');
const results=[];
const tmp=path.join(root,'.test-disposable');
await fs.mkdir(tmp,{recursive:true});
const files=['petra/petra-options.html','type/type-spec.html','type/current.css','type/t1-k1.css','type/t2-k1.css','type/t3-k1.css'];
const mockRoot=path.join(root,'apps/preview/.impeccable/mocks');
const originals=new Map(await Promise.all(files.map(async f=>[f,await fs.readFile(path.join(mockRoot,f))])));
let browser,server;
try {
 for(const kind of ['petra','type']){
  const r=spawnSync(process.execPath,[path.join(mockRoot,kind,kind+'.mjs')],{cwd:root,env:{...process.env,TMPDIR:tmp},encoding:'utf8'});
  if(r.status!==0)throw new Error(`${kind} generator: ${r.stderr}`);
  results.push({generator:kind,exit:r.status,output:r.stdout.trim()});
 }
 for(const f of ['petra/petra-options.html','type/type-spec.html']) await fs.copyFile(path.join(mockRoot,f),path.join(out,'regenerated-'+path.basename(f)));
 server=http.createServer(async(req,res)=>{try{const f=path.join(out,decodeURIComponent(req.url).replace(/^\//,''));if(!f.startsWith(out+'/'))throw Error();res.setHeader('Content-Type',f.endsWith('.html')?'text/html':'text/plain');res.end(await fs.readFile(f));}catch{res.statusCode=404;res.end();}});
 await new Promise(r=>server.listen(5199,'127.0.0.1',r));
 browser=await chromium.launch({headless:true});
 const context=await browser.newContext({viewport:{width:1440,height:1000}});
 const page=await context.newPage();
 const fontRequests=[];const external=[];
 await page.route('**/*',route=>{const u=new URL(route.request().url());if(!['127.0.0.1','localhost'].includes(u.hostname)){external.push(u.href);return route.abort();}return route.continue();});
 page.on('response',r=>{if(/woff2/.test(r.url()))fontRequests.push({url:r.url(),status:r.status()});});
 await page.goto('http://127.0.0.1:5198/foundations/typography?locale=en&dir=ltr&theme=light');
 await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
 await page.evaluate(async()=>{
  for(const w of [400,500,600]) await document.fonts.load(`${w} 24px "IBM Plex Sans"`,'Aa0123456789');
  for(const w of [400,500,600]) await document.fonts.load(`${w} 24px "IBM Plex Sans Arabic"`,'مرحبا');
  await document.fonts.load('400 24px "JetBrains Mono"','code');
  const box=document.createElement('section');box.id='font-evidence';box.style='background:white;color:black;padding:24px';
  box.innerHTML='<h2>Self-hosted font specimens (external network blocked)</h2>'+[400,500,600].map(w=>`<p id="latin-${w}" style="font: ${w} 24px \'IBM Plex Sans\'">IBM Plex Sans ${w} — sandstone Petra 0123456789</p>`).join('')+'<p id="arabic-probe" lang="ar" dir="rtl" style="font:400 24px \'IBM Plex Sans Arabic\'">مرحبا بكم في فريق العمل</p><p id="mono-probe" style="font:400 24px \'JetBrains Mono\'">const Petra = 12345;</p>'+[400,500,600].map(w=>`<div><span id="ones-${w}" style="display:inline-block;font:${w} 32px \'IBM Plex Sans\';font-variant-numeric:tabular-nums">111111</span> / <span id="zeroes-${w}" style="display:inline-block;font:${w} 32px \'IBM Plex Sans\';font-variant-numeric:tabular-nums">000000</span></div>`).join('');document.body.prepend(box);
 });
 const cdp=await context.newCDPSession(page);await cdp.send('DOM.enable');await cdp.send('CSS.enable');
 const {root:dom}=await cdp.send('DOM.getDocument');
 async function fonts(selector){const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:dom.nodeId,selector});return (await cdp.send('CSS.getPlatformFontsForNode',{nodeId})).fonts;}
 const uiFonts=await fonts('h1');expect(uiFonts.some(f=>f.familyName.startsWith('IBM Plex Sans')&&f.isCustomFont)).toBe(true);results.push({actualPageHeadingFonts:uiFonts});
 for(const w of [400,500,600]){
  const actual=await fonts('#latin-'+w);console.log('ACTUAL FONT',w,actual);expect(actual.some(f=>f.familyName.startsWith('IBM Plex Sans')&&!f.familyName.includes('Arabic')&&f.isCustomFont)).toBe(true);
  const widths=await page.evaluate(w=>['ones','zeroes'].map(n=>document.querySelector(`#${n}-${w}`).getBoundingClientRect().width),w);
  expect(widths[0]).toBe(widths[1]);results.push({weight:w,renderedFonts:actual,tabularDigitWidths:widths});
 }
 for(const [id,family] of [['arabic-probe','IBM Plex Sans Arabic'],['mono-probe','JetBrains Mono']]){const actual=await fonts('#'+id);expect(actual.some(f=>f.familyName===family&&f.isCustomFont)).toBe(true);results.push({specimen:id,renderedFonts:actual});}
 expect(fontRequests.filter(r=>r.url.includes('IBMPlexSans-'))).toHaveLength(3);
 expect(fontRequests.every(r=>r.status===200)).toBe(true);
 expect(fontRequests.some(r=>/Inter/.test(r.url))).toBe(false);
 await page.locator('#font-evidence').screenshot({path:path.join(out,'self-hosted-fonts.png')});
 results.push({fontRequests,externalRequestsBlocked:external});
 await page.goto('http://127.0.0.1:5198/foundations/mascots?locale=en&dir=ltr&theme=light');
 await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
 const petra=page.locator('.foundation-mascot').filter({has:page.getByRole('heading',{name:'Petra',exact:true})});
 await petra.locator('summary').click();await expect(petra.locator('.squadmate-state-grid img')).toHaveCount(10);
 await expect.poll(()=>petra.locator('img').evaluateAll(es=>es.every(e=>e.complete&&e.naturalWidth>0))).toBe(true);
 await petra.screenshot({path:path.join(out,'petra-states.png')});
 await page.goto('http://127.0.0.1:5198/foundations/mascots/motion?locale=en&dir=ltr&theme=light');
 await expect(page.locator('.mascot-motion__states [data-animated]')).toHaveCount(10);
 await page.locator('.mascot-motion__states').screenshot({path:path.join(out,'petra-motion-states.png'),animations:'disabled'});
 await page.unroute('**/*');
 for(const file of ['regenerated-petra-options.html','regenerated-type-spec.html']){
  await page.goto('http://127.0.0.1:5199/'+file);await page.evaluate(()=>document.fonts.ready);
  await expect(page.locator('h1')).toBeVisible();
  const svgResult=await page.evaluate(async()=>{const source=await (await fetch(location.href)).text();const svgs=source.match(/<svg\b[\s\S]*?<\/svg>/g)||[];return {count:svgs.length,invalid:svgs.filter(s=>new DOMParser().parseFromString(s,'image/svg+xml').querySelector('parsererror')).length};});
  expect(svgResult.invalid).toBe(0);
  await page.screenshot({path:path.join(out,file.replace('.html','.png')),fullPage:true,animations:'disabled'});
  results.push({comp:file,svgResult,heading:await page.locator('h1').innerText()});
 }
 await fs.writeFile(path.join(out,'live-results.json'),JSON.stringify(results,null,2));
 console.log(JSON.stringify(results,null,2));
} finally {
 if(browser)await browser.close();if(server)await new Promise(r=>server.close(r));
 for(const [f,b] of originals)await fs.writeFile(path.join(mockRoot,f),b);
 await fs.rm(tmp,{recursive:true,force:true});
}
