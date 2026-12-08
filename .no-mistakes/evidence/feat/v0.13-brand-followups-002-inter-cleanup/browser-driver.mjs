import {chromium,expect} from '@playwright/test';
import {writeFileSync,readFileSync} from 'node:fs';
const E='~/.no-mistakes/evidence/01M9AZ7AENAVX1PJ3YFQTV4DDW';
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
const page=await context.newPage();
const results=[];
try {
 await page.goto('http://127.0.0.1:5198/components/Squadmate?locale=en&dir=ltr&theme=light');
 await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
 await expect(page.getByRole('region',{name:'Squadmates and states'}).getByRole('img')).toHaveCount(130);
 await expect(page.getByRole('img',{name:'Petra, Dropped',exact:true})).toBeVisible();
 await page.evaluate(()=>document.fonts.ready);
 await page.screenshot({path:`${E}/squadmate-gallery.png`,fullPage:true});
 results.push({surface:'real preview gallery',images:130,dropped:'Petra, Dropped visible'});
 await page.goto('http://127.0.0.1:5199/.local-font-test/sleep.html');
 await page.evaluate(()=>document.fonts.ready);
 await expect(page.locator('svg text')).toHaveCount(78);
 const textStyles=await page.locator('svg text').evaluateAll(els=>els.map(e=>({text:e.textContent,font:getComputedStyle(e).fontFamily,box:e.getBBox().width})));
 for(const t of textStyles){expect(t.text).toBe('z');expect(t.font).toBe('"IBM Plex Sans", ui-sans-serif, system-ui, sans-serif');expect(t.box).toBeGreaterThan(0);}
 for (const image of await page.locator('img').all()) expect(await image.evaluate(e=>e.complete&&e.naturalWidth>0)).toBe(true);
 const cdp=await context.newCDPSession(page);await cdp.send('DOM.enable');await cdp.send('CSS.enable');
 let doc=await cdp.send('DOM.getDocument');
 let node=await cdp.send('DOM.querySelector',{nodeId:doc.root.nodeId,selector:'svg text'});
 const rendered=await cdp.send('CSS.getPlatformFontsForNode',{nodeId:node.nodeId});
 console.log('sleep actual fonts',rendered);expect(rendered.fonts.some(f=>f.familyName.startsWith('IBM Plex Sans')&&f.isCustomFont&&f.glyphCount>0)).toBe(true);
 await page.screenshot({path:`${E}/sleep-badges.png`,fullPage:true});
 results.push({surface:'built package React Squadmate',agents:13,sizes:[24,64,128],modes:['still','animated'],textStyles,rendered});
 for (const [name,file] of [
 ['date-range','date-range/date-range-en-light.html'],
 ['date-range-ar','date-range/date-range-ar-light.html'],
 ['mascot-hero','mascot-hero/mascot-hero-light.html'],
 ['mascot-motion','mascot-motion/mascot-motion.html'],
 ['petra','petra/petra-options.html'],
 ['stream','stream/stream-en-light.html']]) {
  await page.goto(`file://${process.cwd()}/.local-font-test/apps/preview/.impeccable/mocks/${file}`);
  await page.evaluate(async()=>{await document.fonts.load('400 14px "IBM Plex Sans"');await document.fonts.load('600 14px "IBM Plex Sans"');await document.fonts.ready;});
  const fonts=await page.evaluate(()=>[...document.fonts].map(f=>({family:f.family,weight:f.weight,status:f.status})));
  expect(fonts.some(f=>f.family.includes('IBM Plex Sans')&&f.status==='loaded')).toBe(true);
  expect(fonts.some(f=>f.family==='Inter')).toBe(false);
  const body=await page.locator('body').evaluate(e=>({family:getComputedStyle(e).fontFamily,text:e.innerText.length}));
  expect(body.family.startsWith('"IBM Plex Sans"')).toBe(true); expect(body.text).toBeGreaterThan(30);
  doc=await cdp.send('DOM.getDocument'); node=await cdp.send('DOM.querySelector',{nodeId:doc.root.nodeId,selector:'h1,h2'});
  const actual=await cdp.send('CSS.getPlatformFontsForNode',{nodeId:node.nodeId});
  expect(actual.fonts.some(f=>f.familyName.startsWith('IBM Plex Sans')&&f.isCustomFont&&f.glyphCount>0)).toBe(true);
  await page.screenshot({path:`${E}/${name}.png`,fullPage:true});
  results.push({surface:`executed archive generator: ${name}`,fonts,body,actual});
 }
 writeFileSync(`${E}/browser-results.json`,JSON.stringify(results,null,2));
 console.log(JSON.stringify(results.map(({surface,...r})=>({surface,rendered:r.rendered??r.actual??r.dropped})),null,2));
} finally {await context.close();await browser.close();}
