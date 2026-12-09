import {createServer} from '../apps/preview/node_modules/vite/dist/node/index.js';
import {chromium} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const evidence='~/.no-mistakes/evidence/01M9E5GAPNDN9AB9MDJZY1FYEQ';
const server=await createServer({configFile:false,root:process.cwd()+'/.rolling-qa',server:{host:'127.0.0.1',port:5192,strictPort:true,fs:{allow:[process.cwd()]}}});
let browser; const results=[];
try{
 await server.listen(); browser=await chromium.launch();
 for(const locale of ['ar','en']) for(const reduced of [false,true]){
  const page=await browser.newPage({viewport:{width:1280,height:1100},reducedMotion:reduced?'reduce':'no-preference'});
  await page.goto(`http://127.0.0.1:5192/?locale=${locale}`);
  await page.getByRole('button',{name:'Update values'}).waitFor(); await page.evaluate(()=>document.fonts.ready);
  async function check(phase){
   const rows=await page.locator('[data-case]').evaluateAll((sections,{reduced,phase})=>{
    function order(root,targets=false){
     const items=[]; const range=document.createRange();
     function walk(node){
      if(node.nodeType===3){for(let i=0;i<node.length;i++){const ch=node.nodeValue[i];if(/[\p{Cf}\s]/u.test(ch))continue;range.setStart(node,i);range.setEnd(node,i+1);const r=range.getBoundingClientRect();items.push({ch,x:r.x});}return;}
      if(!(node instanceof HTMLElement))return;
      if(node.classList.contains('ts-motion-wheel')){
       const glyphs=[...node.firstElementChild.children];
       const box=node.getBoundingClientRect();
       const glyph=targets?glyphs[Number(node.firstElementChild.style.getPropertyValue('--motion-digit'))]:glyphs.find(g=>{const r=g.getBoundingClientRect();return r.top<=box.top+box.height/2&&r.bottom>box.top+box.height/2;});
       items.push({ch:glyph?.textContent??'?',x:box.x});return;
      }
      [...node.childNodes].forEach(walk);
     }
     walk(root); return items.sort((a,b)=>a.x-b.x).map(i=>i.ch).join('');
    }
    return sections.map(s=>{
     const ref=s.querySelector('.reference');const wheels=s.querySelector('.ts-motion-wheels');const text=s.querySelector('.ts-motion-rolling-text');
     return {kind:s.dataset.case,expected:order(ref),actual:order(reduced?text:wheels,phase==='during'),spoken:text.textContent,reference:ref.textContent,regions:s.querySelectorAll('[aria-live="polite"]').length,hidden:wheels.getAttribute('aria-hidden'),wheelsVisible:wheels.getBoundingClientRect().height>0};
    });
   },{reduced,phase});
   for(const row of rows){assert.equal(row.actual,row.expected,`${locale} ${reduced} ${phase} ${row.kind}`);assert.equal(row.spoken,row.reference);assert.equal(row.regions,1);assert.equal(row.hidden,'true');assert.equal(row.wheelsVisible,!reduced);}
   results.push({locale,reduced,phase,rows});
  }
  await check('initial');
  await page.getByRole('button',{name:'Update values'}).click();
  await page.waitForFunction(()=>document.querySelector('[data-case="grouped"] .reference').textContent.includes(document.documentElement.lang==='ar'?'٢٥':'25'));
  const animations=await page.evaluate(()=>{const a=document.getAnimations();a.forEach(a=>{a.pause();a.currentTime=(Number(a.effect.getTiming().duration)||0)/2});return a.length;});
  if(!reduced)assert.ok(animations>0,'update must animate');
  await check('during');
  if(locale==='ar')await page.screenshot({path:`${evidence}/arabic-${reduced?'reduced':'rolling'}-during.png`,fullPage:true});
  await page.evaluate(()=>Promise.all(document.getAnimations().map(a=>{a.finish();return a.finished;})));
  await check('settled');
  if(locale==='ar')await page.screenshot({path:`${evidence}/arabic-${reduced?'reduced':'rolling'}-settled.png`,fullPage:true});
  console.log(`${locale} reduced=${reduced}: initial, updating (${animations} animations), settled; static Intl order and single full live region match`);
  await page.close();
 }
 await writeFile(`${evidence}/rolling-browser-results.json`,JSON.stringify(results,null,2));
}finally{await browser?.close();await server.close();}
