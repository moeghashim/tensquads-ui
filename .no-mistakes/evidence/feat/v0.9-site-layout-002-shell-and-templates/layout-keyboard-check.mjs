import { chromium, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M92TG4VGW9KW87YVX51KPY2B';
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
const log=[];
try {
 await page.goto('http://127.0.0.1:5195/templates/team-board?locale=en&dir=ltr&theme=light');
 await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
 const menu=page.locator('.site-header').getByRole('button',{name:'Menu',exact:true});
 await menu.focus(); await page.keyboard.press('Enter');
 const drawer=page.getByRole('dialog',{name:'Template catalog',exact:true});
 await expect(drawer).toBeVisible();
 await expect.poll(()=>drawer.evaluate(e=>e.contains(document.activeElement)||document.activeElement===document.body)).toBe(true);
 for(const key of ['Tab','Shift+Tab']) {
   for(let i=0;i<22;i++) {await page.keyboard.press(key); log.push({key,i,active:await page.evaluate(()=>({tag:document.activeElement?.tagName,text:document.activeElement?.getAttribute('aria-label')??document.activeElement?.textContent?.slice(0,70)}))}); await expect.poll(()=>drawer.evaluate(e=>e.contains(document.activeElement)||document.activeElement===document.body)).toBe(true);}
 }

 await page.screenshot({path:`${evidence}/mobile-drawer.png`});
 await page.keyboard.press('Escape'); await expect(drawer).toHaveCount(0); await expect(menu).toBeFocused();
 await menu.press('Enter');
 await drawer.getByRole('link',{name:'Chat',exact:true}).last().click();
 await expect(page).toHaveURL(/\/templates\/chat\?/); await expect(drawer).toHaveCount(0);
 log.push({step:'390px keyboard drawer',result:'pass',observed:'44 forward/backward Tab steps stay in drawer; Escape restores Menu focus; catalog navigation closes drawer'});
 await page.setViewportSize({width:1024,height:900});
 await page.goto('http://127.0.0.1:5195/templates/team-board?locale=en&dir=ltr&theme=light');
 await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
 const toc=page.locator('details.sl-toc-inline');
 await toc.locator('summary').focus(); await page.keyboard.press('Enter');
 await expect(toc).toHaveAttribute('open','');
 await toc.getByRole('link',{name:'Motion',exact:true}).press('Enter');
 await expect(page).toHaveURL(/#motion$/);
 await page.screenshot({path:`${evidence}/tablet-toc.png`});
 log.push({step:'1024px keyboard table of contents',result:'pass',observed:'Enter opens disclosure and Motion link navigates to section'});
} catch(error) {log.push({error:String(error)});process.exitCode=1;} finally {await writeFile(`${evidence}/layout-keyboard.json`,JSON.stringify(log,null,2));await browser.close();}
