import { chromium, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const evidence = '~/.no-mistakes/evidence/01M92ZPK2YAV8AE49E4H9WFJYK';
const browser = await chromium.launch();
const page = await browser.newPage({baseURL:'http://127.0.0.1:5195',viewport:{width:1440,height:900},permissions:['clipboard-read','clipboard-write']});
const records=[];
async function open(path) {
 await page.goto(path+'?locale=en&dir=ltr&theme=light');
 await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
 await page.evaluate(()=>document.fonts.ready);
}
try {
 // D50 and task 004: every migrated article has area navigation and a working right-hand TOC.
 await open('/foundations');
 const foundations=await page.locator('.sl-sidebar a').evaluateAll(as=>as.map(a=>new URL(a.href).pathname));
 const references=['/reference/screens','/reference/pages','/reference/mascot-states'];
 await open('/reference/screens');
 references.push(...await page.locator('.sl-sidebar a').evaluateAll(as=>as.map(a=>new URL(a.href).pathname)));
 await open('/reference/pages');
 references.push(...await page.locator('.sl-sidebar a').evaluateAll(as=>as.map(a=>new URL(a.href).pathname)));
 const indices=new Set(['/foundations','/workflows','/reference/screens','/reference/pages']);
 for(const path of new Set([...foundations,...references,'/get-started','/workflows'])) {
  await open(path);
  await expect(page.locator('[data-layout="docs"]')).toHaveCount(1);
  const active=page.locator('.sl-sidebar a[aria-current="page"]');
  await expect(active).toHaveCount(1);
  expect(new URL(await active.getAttribute('href'),page.url()).pathname).toBe(path);
  if(indices.has(path)) await expect(page.locator('.sl-rail')).toHaveCount(0);
  else {
   await expect(page.locator('.sl-rail')).toBeVisible();
   const anchors=await page.locator('.sl-rail nav a').evaluateAll(as=>as.map(a=>({label:a.textContent,hash:a.hash})));
   expect(anchors.length).toBeGreaterThan(0);
   for(const anchor of anchors) {
    const target=page.locator(`[id=${JSON.stringify(decodeURIComponent(anchor.hash.slice(1)))}]`);
    await expect(target,`${path} TOC ${anchor.label}`).toHaveCount(1);
   }
   const last=page.locator('.sl-rail nav a').last();
   await last.focus(); await page.keyboard.press('Enter');
   expect(new URL(page.url()).hash).toBe(anchors.at(-1).hash);
   const id=decodeURIComponent(anchors.at(-1).hash.slice(1));
   await expect.poll(()=>page.locator(`[id=${JSON.stringify(id)}]`).evaluate(el=>{const r=el.getBoundingClientRect(); return r.bottom>64 && r.top<innerHeight;})).toBe(true);
  }
  records.push({path,result:'pass',activeNavigation:true,rail:!indices.has(path),tocTargets:!indices.has(path)});
 }
 await open('/foundations/colour');
 await page.screenshot({path:evidence+'/colour-desktop.png'});
 await page.setViewportSize({width:1024,height:900});
 const summary=page.locator('.sl-toc-inline summary');
 await summary.focus(); await page.keyboard.press('Enter');
 await expect(page.locator('.sl-toc-inline')).toHaveAttribute('open','');
 const inline=page.locator('.sl-toc-inline nav a').last();
 await page.screenshot({path:evidence+'/colour-tablet-toc.png',animations:'disabled'});
 await inline.focus(); await page.keyboard.press('Enter');
 await page.setViewportSize({width:390,height:844});
 await open('/foundations/colour');
 const menu=page.locator('.site-header').getByRole('button',{name:'Menu',exact:true});
 await menu.focus(); await page.keyboard.press('Enter');
 const drawer=page.getByRole('dialog');
 await expect(drawer).toBeVisible();
 await expect(drawer.getByRole('link',{name:'Typography',exact:true})).toBeVisible();
 await page.screenshot({path:evidence+'/foundations-mobile-drawer.png',animations:'disabled'});
 await page.keyboard.press('Escape');
 await expect(drawer).toHaveCount(0); await expect(menu).toBeFocused();
 await page.keyboard.press('Enter');
 await drawer.getByRole('link',{name:'Typography',exact:true}).focus(); await page.keyboard.press('Enter');
 await expect(page).toHaveURL(/\/foundations\/typography\?locale=en&dir=ltr&theme=light/);
 await expect(drawer).toHaveCount(0);
 await expect(page.locator('h1')).toHaveText('Typography');
 await page.screenshot({path:evidence+'/typography-mobile.png'});
 records.push({path:'mobile drawer and tablet TOC',result:'pass',keyboardOpen:true,escapeRestoresFocus:true,navigateClosesDrawer:true});
 await page.setViewportSize({width:1440,height:900});
 await open('/get-started');
 const copy=page.locator('.sl-rail').getByRole('button',{name:'Copy prompt',exact:true});
 await copy.focus(); await page.keyboard.press('Enter');
 await expect(page.locator('.sl-rail').getByRole('status')).toHaveText('Copied');
 const copied = await page.evaluate(()=>navigator.clipboard.readText());
 expect(copied).toContain('Set up @tensquads/ui following /get-started');
 records.push({path:'get-started ask-agent prompt',result:'pass',keyboardCopy:true,clipboard:copied});
 await page.screenshot({path:evidence+'/get-started-desktop.png'});
} catch(error) {
 records.push({result:'fail',error:String(error),stack:error.stack,url:page.url()});
 await page.screenshot({path:evidence+'/live-check-failure.png'});
 process.exitCode=1;
} finally {
 await writeFile(evidence+'/live-navigation.json',JSON.stringify(records,null,2));
 await browser.close();
}
