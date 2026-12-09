import {chromium,expect} from '@playwright/test';
import {writeFile,readFile,mkdir} from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M9CXBQ021SQ1HP6QTFEZKNQA';
const browser=await chromium.launch();
const results=[];
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 let errors=[];page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('pageerror',e=>errors.push(String(e)));
 for(const route of ['/components/Squadmate','/components/Avatar','/components/Sidebar','/components/TaskQueue','/foundations/mascots']){
 errors=[];const url='http://127.0.0.1:5197'+route+'?locale=en&dir=ltr&theme=light';
 const response=await page.goto(url);await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
 const ssr=await response.text();
 await expect.poll(()=>page.locator('img.ts-squadmate__portrait, .ts-squadmate img').evaluateAll(xs=>xs.length>0&&xs.every(x=>x.complete&&x.naturalWidth>0))).toBe(true);
 const imgs=await page.locator('.ts-squadmate img').evaluateAll(xs=>xs.map(x=>({src:x.getAttribute('src'),srcset:x.getAttribute('srcset'),loaded:x.complete&&x.naturalWidth>0})));
 for(const img of imgs){expect(img.src).toMatch(/^\/squadmates\/portraits\//);expect(ssr).toContain(img.src);}
 expect(errors).toEqual([]);
 await page.screenshot({path:evidence+'/'+route.split('/').at(-1)+'.png',fullPage:route.includes('mascots'),animations:'disabled'});
 results.push({route,images:imgs,consoleErrors:errors,status:response.status()});
 }
 await writeFile(evidence+'/preview-runtime.json',JSON.stringify(results,null,2));
 console.log('Preview provider and nested/OpenUI portraits loaded with no hydration/console errors');
}finally{await browser.close()}
