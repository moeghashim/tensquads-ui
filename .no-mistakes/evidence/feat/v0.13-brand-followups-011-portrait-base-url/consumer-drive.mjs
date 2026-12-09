import {chromium,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M9CXBQ021SQ1HP6QTFEZKNQA';
const browser=await chromium.launch();const results=[];
const agents=['petra','pisa','kyoto','rio','zurich','giza','machu','angkor','delphi','sydney','greenwich','alexandria','venice'];
try{
const page=await browser.newPage({viewport:{width:1440,height:1000}});let errors=[];
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('pageerror',e=>errors.push(String(e)));
for(const base of ['/crops','/crops/','/crops///','http://127.0.0.1:5198/crops/']){
 errors=[];const response=await page.goto('http://127.0.0.1:5198/?base='+encodeURIComponent(base));const html=await response.text();expect(response.status()).toBe(200);
 await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
 const gallery=page.getByRole('region',{name:'All portrait crops'});
 await expect(gallery.locator('img')).toHaveCount(26);
 for(let i=0;i<agents.length;i++)for(let j=0;j<2;j++){
  const img=gallery.locator('img').nth(i*2+j);const root=base.replace(/\/+$/,'');const first=j?'full-160':'bust-64',second=j?'full-320':'bust-128';
  const src=`${root}/${agents[i]}-${first}.webp`,set=`${src} 1x, ${root}/${agents[i]}-${second}.webp 2x`;
  await expect(img).toHaveAttribute('src',src);await expect(img).toHaveAttribute('srcset',set);expect(html).toContain(`src="${src}"`);expect(html).toContain(`srcSet="${set}"`);
 }
 await expect(page.getByRole('region',{name:'Nested Avatar'}).locator('img')).toHaveAttribute('src',base.replace(/\/+$/,'')+'/pisa-bust-64.webp');
 await expect(page.getByRole('region',{name:'OpenUI',exact:true}).locator('img')).toHaveAttribute('src',base.replace(/\/+$/,'')+'/kyoto-full-160.webp');
 await expect(page.getByRole('region',{name:'Nested override'}).locator('img')).toHaveAttribute('src','/inner/rio-full-160.webp');
 await expect(page.getByRole('region',{name:'Sibling',exact:true}).locator('img')).toHaveAttribute('src','/sibling/giza-bust-64.webp');
 await expect.poll(()=>page.locator('img').evaluateAll(xs=>xs.every(x=>x.complete&&x.naturalWidth>0))).toBe(true);
 expect(await page.evaluate(()=>window.recoverable)).toEqual([]);expect(errors).toEqual([]);
 results.push({base,serverAndBrowserAgree:true,loadedImages:await page.locator('img').count(),nestedAvatar:true,openUI:true,nestedAndSiblingIsolation:true,errors});
}
await page.screenshot({path:evidence+'/consumer-ssr.png',fullPage:true,animations:'disabled'});
errors=[];await page.goto('http://127.0.0.1:5198/?client');await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
await expect(page.locator('img')).toHaveCount(26);await expect.poll(()=>page.locator('img').evaluateAll(xs=>xs.every(x=>x.complete&&x.naturalWidth>0))).toBe(true);expect(errors).toEqual([]);
results.push({clientOnly:true,images:await page.locator('img').evaluateAll(xs=>xs.map(x=>({src:x.src,loaded:x.complete&&x.naturalWidth>0}))),errors});
await page.screenshot({path:evidence+'/consumer-defaults.png',fullPage:true});
await writeFile(evidence+'/consumer-runtime.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results.map(({images,...r})=>r),null,2));
}finally{await browser.close()}
