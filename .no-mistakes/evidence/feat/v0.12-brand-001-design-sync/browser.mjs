import { chromium, expect } from '@playwright/test';
import { readFile, writeFile, readdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const evidence='~/.no-mistakes/evidence/01M985CSNHJXTJG5WY9WPQG6VT';
const results=[];
const browser=await chromium.launch({headless:true});
try {
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 for(const theme of ['light','dark']) {
  const response=await page.goto(`http://127.0.0.1:5197/foundations/logo?locale=en&dir=ltr&theme=${theme}`);
  assert.equal(response.status(),200);
  await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
  await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
  await page.evaluate(()=>document.fonts.ready);
  const imgs=await page.locator('main img').evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>i.decode()));return imgs.map(i=>({src:i.currentSrc,width:i.naturalWidth,height:i.naturalHeight}));});
  assert(imgs.length>0); assert(imgs.every(i=>i.width>0&&i.height>0));
  await page.screenshot({path:`${evidence}/preview-logo-${theme}.png`,fullPage:true,animations:'disabled'});
  results.push({surface:'built preview /foundations/logo',theme,status:response.status(),decoded:imgs});
 }
 const logoNames=(await readdir('design/logo')).sort();
 let cards=[];
 for(const name of logoNames) {
  const response=await page.request.get(`http://127.0.0.1:5197/design/logo/${name}`);
  assert.equal(response.status(),200,name);
  assert.deepEqual(await response.body(),await readFile(`design/logo/${name}`),name);
  cards.push(`<figure style="background:${name.includes('dark')||name.includes('reversed')?'#151515':'#fff8f1'};color:${name.includes('dark')||name.includes('reversed')?'white':'black'}"><img src="http://127.0.0.1:5197/design/logo/${name}"><figcaption>${name}</figcaption></figure>`);
 }
 const style='<style>body{font:16px system-ui;margin:24px;background:#eee}section{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}figure{margin:0;padding:16px;display:flex;flex-direction:column;align-items:center;gap:16px}img{width:100%;height:180px;object-fit:contain}figcaption{font-size:13px}</style>';
 await page.setContent(`${style}<h1>Signal public assets — actual preview URLs</h1><section>${cards.join('')}</section>`);
 await page.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
 await page.screenshot({path:`${evidence}/signal-assets.png`,fullPage:true});
 results.push({surface:'built preview public downloads',files:logoNames,status:'all 16 HTTP 200, source-byte-identical, browser decoded'});
 cards=[];
 for(const name of (await readdir('design/mascots/portraits/web')).sort()) {
  const bytes=await readFile(`design/mascots/portraits/web/${name}`);
  cards.push(`<figure><img data-file="${name}" src="data:image/webp;base64,${bytes.toString('base64')}"><figcaption>${name}</figcaption></figure>`);
 }
 const html=`<!doctype html><meta charset="utf-8">${style}<h1>Synced v2 portrait WebP copies — browser decode</h1><section>${cards.join('')}</section>`;
 await writeFile(`${evidence}/portrait-assets.html`,html);
 await page.setContent(html);
 const portraits=await page.locator('img').evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>i.decode()));return imgs.map(i=>({file:i.dataset.file,width:i.naturalWidth,height:i.naturalHeight}));});
 assert.equal(portraits.length,26);
 for(const p of portraits) {assert.equal(p.width,Number(p.file.match(/-(320|640)\.webp$/)[1]));assert(p.height>p.width);}
 await page.screenshot({path:`${evidence}/portrait-assets.png`,fullPage:true});
 results.push({surface:'Chromium decoder on actual synced WebP bytes (site integration deferred to task 002)',portraits});
} finally {
 await browser.close();
 await writeFile(`${evidence}/browser-results.json`,JSON.stringify(results,null,2));
}
console.log(JSON.stringify(results.map(r=>({surface:r.surface,theme:r.theme,status:r.status,decoded:r.decoded?.length,portraits:r.portraits?.length})),null,2));
