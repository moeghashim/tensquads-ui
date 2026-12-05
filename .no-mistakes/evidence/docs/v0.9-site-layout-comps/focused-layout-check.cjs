const {chromium}=require(process.cwd()+'/node_modules/@playwright/test');
const {writeFileSync}=require('node:fs');const {pathToFileURL}=require('node:url');const path=require('node:path');
const out="~/.no-mistakes/evidence/01M92SZK1AKK5MK81RMRD88RD6";
(async()=>{const b=await chromium.launch({headless:true});const results=[];try{
for(const [file,width,height,check] of [
['template-page-1440-en-light.html',1440,1000,'fit'],
['template-page-1920-en-light.html',1920,1000,'fit'],
['template-page-390-en-light.html',390,1000,'toolbar'],
['nodes-1440-en-light.html',1440,900,'edges'],
['nodes-1440-en-light.html',1440,1000,'edges']]){
const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'});await p.goto(pathToFileURL(path.resolve('apps/preview/.impeccable/mocks/site-layout',file)).href);await p.evaluate(()=>document.fonts.ready);
const actual=await p.evaluate(check=>{
if(check==='fit'){const e=document.querySelector('[data-scale-target]');return {nativeWidth:e.offsetWidth,visibleWidth:e.getBoundingClientRect().width,hostWidth:document.querySelector('[data-scale-host]').clientWidth};}
if(check==='toolbar'){const names=['Preview','English','Fit','Expand'];return {controls:names.map(n=>{const e=[...document.querySelectorAll('.sl-stage__bar button')].find(x=>x.textContent.trim()===n||x.getAttribute('aria-label')===n);const r=e.getBoundingClientRect();return {name:n,top:r.top,bottom:r.bottom};})};}
const e=document.querySelector('.nb-edge');const point=e.getPointAtLength(0);const screen=new DOMPoint(point.x,point.y).matrixTransform(e.getScreenCTM());const port=document.querySelector('.nb-node .nb-port--out').getBoundingClientRect();return {edgeStart:{x:screen.x,y:screen.y},portCenter:{x:port.x+port.width/2,y:port.y+port.height/2},distance:Math.hypot(screen.x-port.x-port.width/2,screen.y-port.y-port.height/2)};
},check);
let pass=check==='fit'?actual.nativeWidth===1280:check==='toolbar'?Math.max(...actual.controls.map(x=>x.top))<Math.min(...actual.controls.map(x=>x.bottom)):actual.distance<3;
const r={file,width,height,check,oracle:check==='fit'?'D50: Fit renders at 1280px':check==='toolbar'?'D50: stage toolbar is one row':'Graph edge starts at the visible output port; reject detached connectors',pass,actual};results.push(r);console.log(JSON.stringify(r));
if(!pass)await p.screenshot({path:path.join(out,check+'-'+width+'x'+height+'.png'),fullPage:check!=='toolbar'});
await p.close();
}
writeFileSync(path.join(out,'focused-layout-results.json'),JSON.stringify(results,null,2));
}finally{await b.close();}process.exitCode=results.some(r=>!r.pass)?1:0;})().catch(e=>{console.error(e);process.exitCode=1;});
