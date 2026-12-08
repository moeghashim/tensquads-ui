import {chromium, expect} from '@playwright/test';
import {createServer} from 'node:http';
import {readFile, readdir, writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const out='~/.no-mistakes/evidence/01M9AE16HDXCMNT3J99FFCMTM2';
const names=(await readdir('design/mascots/avatars')).filter(n=>n.endsWith('-dropped.svg')).sort();
assert.equal(names.length,13);
const rows=[];
for(const name of names){
 const avatar=await readFile('design/mascots/avatars/'+name,'utf8');
 const state=await readFile('design/mascots/states/'+name,'utf8');
 rows.push(`<section><h2>${name.replace('-dropped.svg','')}</h2><div>${avatar.replace(/<\?xml[^>]*>/,'')}${state.replace(/<\?xml[^>]*>/,'')}</div></section>`);
}
const html=`<!doctype html><html><head><meta charset="utf-8"><style>@font-face{font-family:'IBM Plex Sans';src:url('/font.woff2');font-weight:600}body{font-family:'IBM Plex Sans',sans-serif;margin:24px;color:#282828}h1{font-size:24px}main{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}section{border:1px solid #ddd;padding:12px}section h2{font-size:16px;margin:0 0 6px}section div{display:flex;align-items:center;gap:12px}section svg{width:96px;height:112px}</style></head><body><h1>Synced dropped-state artwork — 13 avatars and 13 state drawings</h1><p>Actual exported SVGs in an isolated font-enabled consumer. Oracle: D56, IBM Plex Sans sleep badges.</p><main>${rows.join('')}</main></body></html>`;
const server=createServer(async(req,res)=>{if(req.url==='/font.woff2'){res.setHeader('Content-Type','font/woff2');res.end(await readFile('packages/ui/src/fonts/ibm-plex-sans/IBMPlexSans-SemiBold.woff2'));}else{res.setHeader('Content-Type','text/html');res.end(html);}});
await new Promise(r=>server.listen(5188,'127.0.0.1',r));
let browser;
const log=[];
const platformFonts=[];
try{
 browser=await chromium.launch();
 const context=await browser.newContext({viewport:{width:1280,height:1000}});
 const page=await context.newPage();
 await page.goto('http://127.0.0.1:5188');
 await page.evaluate(()=>document.fonts.ready);
 await expect(page.locator('svg')).toHaveCount(26);
 await expect(page.locator('svg text')).toHaveCount(52);
 const texts=await page.locator('svg text').evaluateAll(nodes=>nodes.map(n=>({text:n.textContent,family:getComputedStyle(n).fontFamily,bounds:{width:n.getBBox().width,height:n.getBBox().height}})));
 for(const text of texts){assert.equal(text.text,'z');assert.match(text.family,/^"?IBM Plex Sans"?,/);assert(text.bounds.width>0 && text.bounds.height>0);}
 const cdp=await context.newCDPSession(page);
 await cdp.send('DOM.enable');
 await cdp.send('CSS.enable');
 const {root}=await cdp.send('DOM.getDocument');
 const {nodeIds}=await cdp.send('DOM.querySelectorAll',{nodeId:root.nodeId,selector:'svg text'});
 for(const nodeId of nodeIds){const {fonts}=await cdp.send('CSS.getPlatformFontsForNode',{nodeId});platformFonts.push(fonts);assert(fonts.some(f=>f.familyName.startsWith('IBM Plex Sans') && f.glyphCount>0));}
 await page.screenshot({path:out+'/round2-sleep-badges.png',fullPage:true});
 log.push('All 26 exported SVGs rendered; all 52 sleep glyphs requested and actually used IBM Plex Sans (Chromium platform-font report).');
 await page.goto('http://127.0.0.1:5187/reference/pages/squadmates-sidebar?locale=en&dir=ltr&theme=light');
 const frame=page.locator('iframe');
 await expect(frame).toHaveAttribute('src','/design/pages/squadmates-sidebar/sidebar.html');
 await expect(frame.contentFrame().getByText('Today',{exact:false}).first()).toBeVisible();
 const badge=frame.contentFrame().locator('svg text');
 await expect(badge).toHaveCount(2);
 const sidebarFonts=await badge.evaluateAll(nodes=>nodes.map(n=>({text:n.textContent,font:getComputedStyle(n).fontFamily,width:n.getBBox().width})));
 for(const t of sidebarFonts){assert.equal(t.text,'z');assert.match(t.font,/^"?IBM Plex Sans"?,/);assert(t.width>0);}
 await page.screenshot({path:out+'/round2-sidebar-preview.png',fullPage:true});
 await frame.contentFrame().locator('html').screenshot({path:out+'/round2-sidebar-artwork.png'});
 log.push('Production-built sidebar reference route loaded its unchanged iframe; both sleep glyphs are visible and request IBM Plex Sans. The reference HTML retains its existing system fallback (no embedded webfont).');
 await context.close();
 await writeFile(out+'/round2-browser-results.json',JSON.stringify({oracle:'Task 001 and PLAN.md D56 Fonts; expected IBM Plex Sans, rejecting Inter or missing sleep glyphs',results:log,platformFonts,artworkTexts:texts,sidebarFonts},null,2));
 console.log(log.join('\n'));
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
