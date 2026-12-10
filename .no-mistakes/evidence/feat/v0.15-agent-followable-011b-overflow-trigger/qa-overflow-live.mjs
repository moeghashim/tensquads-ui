import { chromium, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const evidence = '~/.no-mistakes/evidence/01M9F06FNXV5KXDG7C9ADTJH04';
const browser = await chromium.launch();
const log = [];
try {
 const page = await browser.newPage({viewport:{width:1000,height:900}});
 for (const locale of ['en','ar']) {
  await page.setViewportSize({width:1000,height:900});
  await page.goto(`http://127.0.0.1:5197/nodes/support?locale=${locale}&dir=${locale==='ar'?'rtl':'ltr'}&theme=${locale==='ar'?'dark':'light'}`);
  await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
  await page.evaluate(()=>document.fonts.ready);
  const trigger = page.locator('.builder-bar__overflow button');
  await expect(trigger).toBeVisible();
  await expect(trigger.locator('svg')).toBeVisible();
  await page.screenshot({path:`${evidence}/builder-${locale}-1000.png`,animations:'disabled'});
  const geometry = await trigger.evaluate(el=>({button:el.getBoundingClientRect().toJSON(),icon:el.querySelector('svg').getBoundingClientRect().toJSON()}));
  log.push({locale,width:1000,geometry});
  await page.setViewportSize({width:390,height:900});
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded','true');
  await page.screenshot({path:`${evidence}/builder-${locale}-phone-menu.png`,animations:'disabled'});
  await page.keyboard.press('Escape');
  await expect(trigger).toHaveAttribute('aria-expanded','false');
  await expect(trigger).toBeFocused();
  log.push({locale,phoneMenu:'opens; Escape closes and restores focus',overflow:await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)});
 }
 await page.setViewportSize({width:1440,height:900});
 await page.goto('http://127.0.0.1:5197/nodes/support?locale=en&dir=ltr&theme=light');
 await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
 const connect=page.getByRole('combobox',{name:'+ Connect to a step',exact:true});
 await connect.focus();
 await page.keyboard.press('Enter');
 await expect(page.locator('[data-slot="select-content"]')).toBeVisible();
 await expect(page.locator('[data-starting-style], [data-ending-style]')).toHaveCount(0);
 await page.screenshot({path:`${evidence}/builder-connection-select.png`,animations:'disabled'});
 await page.keyboard.press('Escape');
 await expect(connect).toBeFocused();
 log.push({connection:'keyboard opens select; Escape restores focus'});
 await writeFile(`${evidence}/live-visual-results.json`,JSON.stringify(log,null,2));
 console.log(JSON.stringify({result:'pass',checks:log.map(({snapshot,...rest})=>({...rest,controls:snapshot?.length}))},null,2));
} finally { await browser.close(); }
