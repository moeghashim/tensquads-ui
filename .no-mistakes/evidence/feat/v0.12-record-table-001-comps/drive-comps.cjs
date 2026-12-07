const {createRequire}=require('node:module');
const {readdirSync,readFileSync,writeFileSync}=require('node:fs');
const {createHash}=require('node:crypto');
const {spawnSync}=require('node:child_process');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const root=process.cwd();
const evidence='~/.no-mistakes/evidence/01M97QC82W7B32DX9K41KD9B5B';
const dir=path.join(root,'apps/preview/.impeccable/mocks/record-table');
const {chromium}=createRequire(path.join(root,'package.json'))('@playwright/test');
const hash=f=>createHash('sha256').update(readFileSync(path.join(dir,f))).digest('hex');
(async()=>{
const files=readdirSync(dir).filter(f=>f.endsWith('.html')).sort();
const before=Object.fromEntries(files.map(f=>[f,hash(f)]));
const gen=spawnSync(process.execPath,[path.join(dir,'record-table.mjs')],{cwd:root,encoding:'utf8'});
const generator={exit:gen.status,stdout:gen.stdout,stderr:gen.stderr,files:files.length,changed:files.filter(f=>before[f]!==hash(f))};
writeFileSync(path.join(evidence,'generator.json'),JSON.stringify(generator,null,2));
const browser=await chromium.launch({headless:true});
const results=[];
try {
const page=await browser.newPage();
for(const file of files){
const phone=file.includes('390');
await page.setViewportSize({width:phone?390:1440,height:900});
const errors=[];const errorListener=e=>errors.push(e.message);page.on('pageerror',errorListener);
await page.goto(pathToFileURL(path.join(dir,file)).href);
await page.evaluate(()=>document.fonts.ready);
const data=await page.evaluate(()=>{
 const rect=e=>e?{x:e.getBoundingClientRect().x,width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height}:null;
 const probe=document.createElement('span');probe.style.fontSize='var(--ts-text-xs-font-size)';document.body.append(probe);const minFont=parseFloat(getComputedStyle(probe).fontSize);probe.remove();
 const textEls=[...document.body.querySelectorAll('*')].filter(e=>![...e.children].length && e.textContent.trim() && !e.closest('svg,style,script') && e.checkVisibility() && e.getBoundingClientRect().width>0);
 const undersize=textEls.filter(e=>parseFloat(getComputedStyle(e).fontSize)<minFont).map(e=>({tag:e.tagName,cls:e.className,text:e.textContent.trim(),size:getComputedStyle(e).fontSize}));
 const th=[...document.querySelectorAll('thead th')].map(e=>({text:e.innerText,...rect(e)}));
 return {title:document.title,lang:document.documentElement.lang,dir:document.documentElement.dir,theme:document.documentElement.dataset.theme,viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,headers:th,product:rect(document.querySelector('th.ts-rt-pin-product')),minFont,rows:document.querySelectorAll('tbody .ts-rt-tr').length,undersize,fonts:[...document.fonts].map(f=>({family:f.family,status:f.status})),owner:document.querySelector('.ts-sidebar-user-copy strong')?.innerText,editor:[...document.querySelectorAll('.ts-rt-editor')].map(e=>({text:e.innerText,inputmode:e.querySelector('input')?.inputMode,value:e.querySelector('input')?.value})),selection:document.querySelectorAll('tr[aria-selected="true"]').length,popup:!!document.querySelector('.ts-rt-picker-pop,.ts-rt-col-menu,.ts-rt-columns-pop'),bodyText:document.body.innerText};
});
const failures=[];
if(data.documentWidth>data.viewport || data.bodyWidth>data.viewport)failures.push('Page horizontal overflow');
if(data.undersize.length)failures.push('Visible text below text-xs');
if(data.product && (phone?Math.abs(data.product.width-164)>1:data.product.width<240))failures.push('Product column width violates task 001');
if(data.headers.some(h=>h.text.includes('28')||h.text.includes('٢٨')) && data.headers.at(-1).width<220)failures.push('Description column narrower than 220');
if(data.lang==='ar'&&!phone&&data.owner!=='مهند غشيم')failures.push('Wrong Arabic owner');
if(file.startsWith('editing')&&(data.editor.length!==1||data.editor[0].inputmode!=='decimal'||data.editor[0].text.includes('123')))failures.push('Price editor contract');
if(file.startsWith('selection')&&data.selection!==3)failures.push('Selection specimen missing selected rows');
if(errors.length)failures.push(...errors);
await page.screenshot({path:path.join(evidence,file.replace('.html','.png')),fullPage:true,animations:'disabled'});
results.push({file,...data,errors,failures});
page.off('pageerror',errorListener);
console.log(file,failures.length?JSON.stringify(failures):'rendered');
}
} finally {await browser.close();}
writeFileSync(path.join(evidence,'render-results.json'),JSON.stringify({oracle:'Task v0.12-record-table 001 and PLAN D52/D54; actual static comps in Chromium',generator,results},null,2));
process.exitCode=generator.exit!==0||generator.changed.length||results.some(r=>r.failures.length)?1:0;
})().catch(e=>{console.error(e);process.exitCode=1});
