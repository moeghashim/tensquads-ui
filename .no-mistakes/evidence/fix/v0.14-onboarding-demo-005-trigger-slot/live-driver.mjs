import { chromium, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M9BEN3Q25GEN94D2G6CYMB3E';
const browser=await chromium.launch();
const log=[];
try {
 const page=await browser.newPage({viewport:{width:1500,height:1050}, reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:5195/gate-test.html');
 await expect(page.locator('[data-version="target"] [data-slot="website-build-frame"]')).toBeVisible();
 await page.evaluate(()=>document.fonts.ready);
 const target=page.locator('[data-version="target"]');
 const triggers=target.locator('[data-slot="accordion-trigger"]');
 await expect(triggers).toHaveCount(2);
 for(let i=0;i<2;i++){
  const t=triggers.nth(i); await t.click(); await expect(t).toHaveAttribute('aria-expanded','true');
  const panelId=await t.getAttribute('aria-controls');
  await expect(page.locator(`[id="${panelId}"][data-slot="accordion-panel"]`)).toBeVisible();
  await expect(target.locator('[data-slot="website-build-frame-why"]')).toHaveCount(1);
  await t.press('Escape'); await expect(t).toBeFocused(); await expect(t).toHaveAttribute('aria-expanded','false');
 }
 log.push('Every target section exposes accordion-trigger; pointer activation opens its aria-controls panel; Escape closes and restores focus.');
 const hero=target.locator('[data-section-id="hero"]');
 await hero.getByRole('button',{name:'Order menu',exact:true}).click();
 await expect(triggers.nth(0)).toHaveAttribute('aria-expanded','false');
 await hero.getByRole('checkbox',{name:'Extra cheese'}).check();
 await expect(hero.getByRole('checkbox')).toBeChecked();
 await expect(triggers.nth(0)).toHaveAttribute('aria-expanded','false');
 await hero.getByRole('button',{name:'Order menu',exact:true}).press('Enter');
 await expect(triggers.nth(0)).toHaveAttribute('aria-expanded','false');
 await triggers.nth(0).press('Enter'); await expect(triggers.nth(0)).toHaveAttribute('aria-expanded','true');
 await hero.getByRole('button',{name:'Order menu',exact:true}).click(); await expect(triggers.nth(0)).toHaveAttribute('aria-expanded','true');
 await triggers.nth(0).press('Escape');
 log.push('Adversarial nested button click/Enter and labeled checkbox activation do not open or close the parent why note.');
 await hero.getByRole('checkbox').uncheck();
 await page.getByRole('heading',{level:1}).click();
 await page.mouse.move(0,0);
 await page.screenshot({path:`${evidence}/base-target-closed.png`,fullPage:true,animations:'disabled'});
 for(const version of ['base','target']){
  const frame=page.locator(`[data-version="${version}"]`);
  await frame.locator('.ts-wbf__section-body').nth(1).click();
  await expect(frame.locator('[data-slot="website-build-frame-why"]')).toContainText('119 sample reviews');
 }
 await page.screenshot({path:`${evidence}/base-target-open.png`,fullPage:true,animations:'disabled'});
 log.push('Captured authentic base and target components side by side, closed and with story why note open, under identical tokens and CSS.');
 await writeFile(`${evidence}/live-contract.txt`,log.join('\n')+'\n');
 console.log(log.join('\n'));
} finally { await browser.close(); }
