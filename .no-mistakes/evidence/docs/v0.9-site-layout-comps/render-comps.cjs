const { chromium } = require(process.cwd() + '/node_modules/@playwright/test');
const {readFileSync,readdirSync,writeFileSync} = require('node:fs');
const http=require('node:http');
const path=require('node:path');
const root=path.resolve('apps/preview/.impeccable/mocks/site-layout');
const out="~/.no-mistakes/evidence/01M92SZK1AKK5MK81RMRD88RD6";
(async()=>{
const server=http.createServer((req,res)=>{try {const name=path.basename(decodeURIComponent(req.url.split('?')[0]));if(!name.endsWith('.html')){res.writeHead(404);res.end();return;}res.setHeader('Content-Type','text/html; charset=utf-8');res.end(readFileSync(path.join(root,name)));}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
const results=[];
try{
browser=await chromium.launch({headless:true});
for(const file of readdirSync(root).filter(f=>f.endsWith('.html'))){
const width=Number(file.match(/-(1920|1440|1024|390)-/)?.[1]||1440);
const page=await browser.newPage({viewport:{width,height:1000},deviceScaleFactor:1,reducedMotion:'reduce'});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto('http://127.0.0.1:'+server.address().port+'/'+file,{waitUntil:'load'});
await page.evaluate(()=>document.fonts.ready);
await page.screenshot({path:path.join(out,file.replace('.html','.png')),fullPage:true});
const metrics=await page.evaluate(()=>{
const rect=(s)=>{const e=document.querySelector(s);if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom};};
return {width:innerWidth,scrollWidth:document.documentElement.scrollWidth,direction:getComputedStyle(document.documentElement).direction,theme:document.documentElement.dataset.theme,header:rect('.sl-header'),sidebar:rect('.sl-sidebar'),main:rect('.sl-main'),rail:rect('.sl-rail'),inlineToc:rect('.sl-toc-inline'),menu:rect('.sl-menu-btn'),stage:rect('.sl-stage'),stageBar:rect('.sl-stage__bar'),stageTabs:rect('.stage-tabs'),stageControls:rect('.sl-stage__controls'),scaleHost:rect('[data-scale-host]'),scaleTarget:rect('[data-scale-target]'),bar:rect('.nb-bar'),palette:rect('.nb-palette'),inspector:rect('.nb-inspector'),builder:rect('.nb-stage'),indexFilters:[...document.querySelectorAll('.sl-main input')].map(e=>e.outerHTML),sidebarInputs:[...document.querySelectorAll('.sl-sidebar input')].map(e=>e.getAttribute('placeholder')),brokenImages:[...document.images].filter(i=>!i.complete||i.naturalWidth===0).length};
});
results.push({file,...metrics,errors});
console.log(JSON.stringify(results.at(-1)));
await page.close();
}
writeFileSync(path.join(out,'render-results.json'),JSON.stringify(results,null,2));
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
