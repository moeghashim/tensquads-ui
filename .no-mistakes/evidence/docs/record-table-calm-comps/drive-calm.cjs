const {createRequire}=require('node:module');
const {chromium}=createRequire(process.cwd()+'/package.json')('@playwright/test');
const fs=require('node:fs'); const http=require('node:http'); const path=require('node:path'); const assert=require('node:assert/strict');
const root=path.join(process.cwd(),'apps/preview/.impeccable/mocks/record-table-calm');
const evidence=__dirname; const results=[];
const server=http.createServer((req,res)=>{const name=path.basename(decodeURIComponent(req.url.split('?')[0]))||'index.html';if(!name.endsWith('.html')){res.writeHead(404).end();return;} fs.readFile(path.join(root,name),(err,data)=>{if(err)res.writeHead(404).end();else res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(data);});});
(async()=>{let browser; try {
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve)); const base='http://127.0.0.1:'+server.address().port;
browser=await chromium.launch(); const context=await browser.newContext({viewport:{width:1440,height:1100}}); const page=await context.newPage(); const errors=[];page.on('pageerror',e=>errors.push(e.message));
async function visit(name,width=1440){await page.setViewportSize({width,height:1100});const response=await page.goto(base+'/'+name);assert.equal(response.status(),200);await page.evaluate(()=>document.fonts.ready);await page.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));}
async function shot(name){await page.screenshot({path:path.join(evidence,name+'.png'),fullPage:true});}
await visit('index.html');assert.equal(await page.locator('a').count(),9);await shot('index');
for(const name of ['compare-en-light.html','calm-en-light.html','calm-en-dark.html','calm-ar-light.html','calm-ar-dark.html']){
await page.goto(base+'/index.html');await page.getByRole('link',{name,exact:true}).click(); await page.evaluate(()=>document.fonts.ready);await page.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
assert.equal(await page.locator('.calm-table tbody tr').count(),name.startsWith('compare')?8:12);
const dir=await page.locator('html').getAttribute('dir'); assert.equal(dir,name.includes('-ar-')?'rtl':'ltr');
assert.equal(await page.locator('.calm-table [data-active]').count(),0);assert.equal(await page.locator('.calm-table [data-editing]').count(),0);
const bounds=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));assert(bounds.scroll<=bounds.width);
await shot(name.replace('.html',''));results.push({page:name,direction:dir,rows:await page.locator('.calm-table tbody tr').count(),...bounds});
}
results.push({scenario:'Desktop index, comparison, English/Arabic light/dark comps',result:'pass'});
await visit('calm-compact-en-light.html');await page.getByRole('dialog').waitFor({state:'visible'});assert.equal(await page.getByRole('button',{name:'Compact',exact:true}).getAttribute('aria-pressed'),'true');await shot('calm-compact-en-light');
await visit('calm-states-en-light.html');assert(await page.locator('[data-active]').count()>0);assert(await page.locator('[data-editing] [role=textbox]').count()>0);assert.equal(await page.locator('tr[aria-selected=true]').count(),2);assert(await page.getByRole('button',{name:'Retry',exact:true}).count()>0);await shot('calm-states-en-light');results.push({scenario:'Compact menu and precomposed hover, active, editing, selection and retry states',result:'pass'});
for(const locale of ['en','ar']){
await visit('calm-390-'+locale+'-light.html',390);
const before=await page.evaluate(()=>{const s=document.querySelector('.calm-scroll'),p=document.querySelector('tbody .calm-pin-first');return {page:document.documentElement.scrollWidth,viewport:innerWidth,body:s.scrollWidth,client:s.clientWidth,pin:p.getBoundingClientRect().x,offset:s.scrollLeft};});
assert(before.page<=before.viewport);assert(before.body>before.client);
await page.locator('.calm-scroll').evaluate((s,locale)=>s.scrollLeft=locale==='ar'?-500:500,locale);
const after=await page.evaluate(()=>({pin:document.querySelector('tbody .calm-pin-first').getBoundingClientRect().x,offset:document.querySelector('.calm-scroll').scrollLeft,page:document.documentElement.scrollWidth}));
assert(Math.abs(after.offset)>100);assert(Math.abs(after.pin-before.pin)<1);assert(after.page<=390);await shot('calm-390-'+locale+'-scrolled');results.push({page:'mobile-'+locale,before,after});
}
results.push({scenario:'390px LTR and RTL scroll with pinned first column and no page overflow',result:'pass'});assert.deepEqual(errors,[]);
fs.writeFileSync(path.join(evidence,'live-results.json'),JSON.stringify({base,results,pageErrors:errors},null,2));console.log(JSON.stringify(results,null,2));
} catch(e){fs.writeFileSync(path.join(evidence,'failure.txt'),e.stack);console.error(e);process.exitCode=1;}finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}})();
